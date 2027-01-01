import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const script = resolve('scripts/prepare-content-pr.mjs');
const realGit = execFileSync('which', ['git'], { encoding: 'utf8' }).trim();
const hash = text => createHash('sha256').update(text).digest('hex');

// Real isolated Git history, with network writes and validators replaced by recorded stubs.
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'wardhan-stacked-pr-'));
  const checkout = join(root, 'checkout'), bin = join(root, 'bin');
  mkdirSync(checkout); mkdirSync(bin);
  const git = (...args) => execFileSync(realGit, args, { cwd: checkout, encoding: 'utf8', stdio: 'pipe' }).trim();
  const commit = () => {
    git('add', '.');
    git('-c', 'user.name=Synthetic Test', '-c', 'user.email=test@example.invalid', 'commit', '-m', 'Synthetic contract');
    return git('rev-parse', 'HEAD');
  };
  git('init', '-b', 'main');
  git('remote', 'add', 'origin', 'https://github.com/swardhan-del/wardhan-medical-study-guide-studios.git');
  writeFileSync(join(checkout, 'baseline.md'), 'baseline');
  const main = commit(); git('update-ref', 'refs/remotes/origin/main', main);
  git('switch', '-c', 'codex/dependency');
  writeFileSync(join(checkout, 'dependency.md'), 'held dependency');
  const base = commit(); git('update-ref', 'refs/remotes/origin/codex/dependency', base);
  git('switch', '-c', 'codex/review');
  writeFileSync(join(checkout, 'feature.md'), 'reviewable');
  const head = commit();
  const approvalPath = join(root, 'approval.json'), configPath = join(root, 'config.json'), logPath = join(root, 'calls.jsonl');
  const approval = { version: 1, approvedForDraftPr: true, baseBranch: 'codex/dependency', base, head,
    title: 'Synthetic review', body: 'Review text with literal `code` and $values.\nSecond line.',
    files: [{ path: 'feature.md', sha256: hash('reviewable') }] };
  const config = { remote: base, existing: [] };
  const stub = `#!/usr/bin/env node
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
const tool = basename(process.argv[1]), args = process.argv.slice(2);
const config = JSON.parse(readFileSync(process.env.PR_TEST_CONFIG, 'utf8'));
if (tool === 'git' && !['ls-remote', 'push'].includes(args[0])) {
  process.stdout.write(execFileSync(process.env.PR_TEST_GIT, args));
} else {
  const body = tool === 'gh' && args[1] === 'create' ? readFileSync(0, 'utf8') : null;
  appendFileSync(process.env.PR_TEST_LOG, JSON.stringify({ tool, args, body }) + '\\n');
  if (tool === 'git' && args[0] === 'ls-remote') console.log(config.remote + '\\t' + args[2]);
  if (tool === 'npm' && config.moveDuringValidation) {
    config.remote = '0'.repeat(40); writeFileSync(process.env.PR_TEST_CONFIG, JSON.stringify(config));
  }
  if (tool === 'gh') console.log(args[1] === 'list' ? JSON.stringify(config.existing) : 'https://example.invalid/review');
}
`;
  for (const name of ['git', 'gh', 'npm']) writeFileSync(join(bin, name), stub, { mode: 0o700 });
  const check = (args = ['--base', 'codex/dependency']) => {
    writeFileSync(approvalPath, JSON.stringify(approval)); writeFileSync(configPath, JSON.stringify(config));
    rmSync(logPath, { force: true });
    return spawnSync(process.execPath, [script, '--approval', approvalPath, ...args], { cwd: checkout, encoding: 'utf8',
      env: { ...process.env, PATH: bin + ':' + process.env.PATH, PR_TEST_CONFIG: configPath, PR_TEST_LOG: logPath, PR_TEST_GIT: realGit } });
  };
  const calls = () => { try { return readFileSync(logPath, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); } catch { return []; } };
  return { root, checkout, git, commit, main, base, head, approval, config, check, calls, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

test('stacked dry run isolates the exact child diff and retains main approval compatibility', () => {
  const f = fixture();
  try {
    const result = f.check(); assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), { branch: 'codex/review', head: f.head, baseBranch: 'codex/dependency', base: f.base,
      files: 1, state: 'approval-matches-local-diff-no-network-writes' });
    assert.deepEqual(f.calls(), []);
    assert.notEqual(f.check([]).status, 0, 'A stacked approval must not silently target main');
    f.approval.base = f.main; delete f.approval.baseBranch;
    f.approval.files.push({ path: 'dependency.md', sha256: hash('held dependency') });
    assert.equal(f.check([]).status, 0, 'Legacy main approvals still cover the complete main diff');
  } finally { f.cleanup(); }
});

test('base identity, ancestry, file set and file bytes are required for a stacked approval', () => {
  const f = fixture();
  try {
    f.approval.baseBranch = 'main'; assert.notEqual(f.check().status, 0); f.approval.baseBranch = 'codex/dependency';
    f.approval.base = f.main; assert.notEqual(f.check().status, 0); f.approval.base = f.base;
    f.approval.files.push({ path: 'dependency.md', sha256: hash('held dependency') });
    assert.match(f.check().stderr, /file set/); f.approval.files.pop();
    f.approval.files[0].sha256 = '0'.repeat(64); assert.match(f.check().stderr, /fingerprint/);
    f.approval.files[0].sha256 = hash('reviewable');
    f.git('switch', 'main'); writeFileSync(join(f.checkout, 'sibling.md'), 'sibling');
    const sibling = f.commit(); f.git('switch', 'codex/review');
    f.git('update-ref', 'refs/remotes/origin/codex/dependency', sibling); f.approval.base = sibling;
    assert.match(f.check().stderr, /must be an ancestor/);
    assert.deepEqual(f.calls(), []);
  } finally { f.cleanup(); }
});

test('base and approval options reject ambiguous or invalid inputs without network writes', () => {
  const f = fixture();
  try {
    for (const args of [['--base'], ['--base', '--open'], ['--base', '../bad'], ['--base', 'HEAD~1'],
      ['--base', 'codex/missing'], ['--base', 'codex/dependency', '--base', 'main'], ['--unknown']]) {
      assert.notEqual(f.check(args).status, 0, JSON.stringify(args)); assert.deepEqual(f.calls(), []);
    }
  } finally { f.cleanup(); }
});

test('open creates only a draft on the approved base and preserves literal multiline prose', () => {
  const f = fixture();
  try {
    const result = f.check(['--base', 'codex/dependency', '--open']); assert.equal(result.status, 0, result.stderr);
    const calls = f.calls(), create = calls.find(c => c.tool === 'gh' && c.args[1] === 'create');
    assert(create.args.includes('--draft'));
    assert.equal(create.args[create.args.indexOf('--base') + 1], 'codex/dependency');
    assert.equal(create.body, f.approval.body);
    assert.deepEqual(calls.filter(c => c.tool === 'npm').map(c => c.args), ['content:check', 'test', 'lint', 'build', 'typecheck'].map(s => ['run', s]));
    assert.equal(calls.filter(c => c.tool === 'git' && c.args[0] === 'push').length, 1);
    assert.equal(calls.filter(c => c.tool === 'git' && c.args[0] === 'ls-remote').length, 2);
  } finally { f.cleanup(); }
});

test('remote base movement before or during validation blocks pushing', () => {
  const f = fixture();
  try {
    for (const during of [false, true]) {
      f.config.remote = during ? f.base : '0'.repeat(40); f.config.moveDuringValidation = during;
      assert.match(f.check(['--base', 'codex/dependency', '--open']).stderr, /Remote base changed/);
      assert(!f.calls().some(c => c.args[0] === 'push' || c.args[1] === 'create'));
      assert.equal(f.calls().filter(c => c.tool === 'npm').length, during ? 5 : 0);
    }
  } finally { f.cleanup(); }
});

test('existing PR reuse requires a matching draft base and avoids creating another PR', () => {
  const f = fixture();
  try {
    for (const existing of [[{ baseRefName: 'main', isDraft: true }], [{ baseRefName: 'codex/dependency', isDraft: false }],
      [{ baseRefName: 'codex/dependency', isDraft: true }, { baseRefName: 'codex/dependency', isDraft: true }]]) {
      f.config.existing = existing;
      assert.match(f.check(['--base', 'codex/dependency', '--open']).stderr, /Existing PR/);
      assert(!f.calls().some(c => c.args[0] === 'push' || c.args[1] === 'create'));
    }
    f.config.existing = [{ url: 'https://example.invalid/existing', baseRefName: 'codex/dependency', isDraft: true }];
    const result = f.check(['--base', 'codex/dependency', '--open']); assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /example.invalid\/existing/);
    assert(!f.calls().some(c => c.tool === 'gh' && c.args[1] === 'create'));
  } finally { f.cleanup(); }
});
