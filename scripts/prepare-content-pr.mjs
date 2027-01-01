// Publish only an exact owner-approved, committed public diff to a draft PR.
// Approval is for GitHub review. This tool cannot merge, deploy or approve teaching.
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, relative, isAbsolute } from 'node:path';
import { containsPrivateReference } from '../src/lib/content-quality.ts';
const run = (command, args) => execFileSync(command, args, { encoding: 'utf8' }).trim();
const options = new Map();
const flags = process.argv.slice(2);
for (let index = 0; index < flags.length; index++) {
  const flag = flags[index];
  if (!['--approval', '--base', '--open'].includes(flag) || options.has(flag))
    throw new Error('Unknown or repeated PR preparation option');
  if (flag === '--open') options.set(flag, true);
  else {
    const value = flags[++index];
    if (!value || value.startsWith('-')) throw new Error(`Supply a value for ${flag}`);
    options.set(flag, value);
  }
}
if (!options.has('--approval')) throw new Error('Supply an external exact-head PR approval JSON');
const baseBranch = options.get('--base') ?? 'main';
run('git', ['check-ref-format', `refs/heads/${baseBranch}`]);
const checkout = realpathSync(run('git', ['rev-parse', '--show-toplevel']));
const approvalFile = realpathSync(resolve(options.get('--approval')));
const rel = relative(checkout, approvalFile);
if (!isAbsolute(rel) && !rel.startsWith('../')) throw new Error('Keep the owner approval outside the checkout');
const approval = JSON.parse(readFileSync(approvalFile, 'utf8'));
if (approval.version !== 1 || approval.approvedForDraftPr !== true || !Array.isArray(approval.files) || !approval.files.length)
  throw new Error('An explicit PR-only approval and exact file fingerprints are required');
if (run('git', ['status', '--porcelain'])) throw new Error('Commit and review the complete diff first');
const head = run('git', ['rev-parse', 'HEAD']);
const branch = run('git', ['branch', '--show-current']);
if (!branch || ['main', 'master'].includes(branch) || head !== approval.head) throw new Error('Approval does not match the development head');
const origin = run('git', ['remote', 'get-url', 'origin']);
if (!['https://github.com/swardhan-del/wardhan-medical-study-guide-studios.git', 'git@github.com:swardhan-del/wardhan-medical-study-guide-studios.git'].includes(origin))
  throw new Error('Unexpected repository');
const base = run('git', ['rev-parse', '--verify', `refs/remotes/origin/${baseBranch}^{commit}`]);
if (approval.base !== base || (approval.baseBranch ?? 'main') !== baseBranch || branch === baseBranch)
  throw new Error('Reconcile the selected base branch and renew the PR approval');
try { run('git', ['merge-base', '--is-ancestor', base, head]); }
catch { throw new Error('The selected base must be an ancestor of the approved head'); }
const paths = run('git', ['diff', '--name-only', `${base}...${head}`, '--']).split('\n').filter(Boolean).sort();
if (JSON.stringify(paths) !== JSON.stringify(approval.files.map(f => f.path).sort()) || new Set(paths).size !== approval.files.length)
  throw new Error('Approved file set does not match the diff');
for (const file of approval.files) {
  if (!file.path || file.path.startsWith('-') || file.path.includes('..') || /(?:^|\/)(?:\.private|\.env[^/]*|node_modules|output)(?:\/|$)/.test(file.path))
    throw new Error('Private or invalid approved path');
  let bytes;
  try { bytes = execFileSync('git', ['show', `${head}:${file.path}`], { maxBuffer: 64 * 1024 * 1024 }); }
  catch {
    let exists = true;
    try { execFileSync('git', ['cat-file', '-e', `${head}:${file.path}`], { stdio: 'pipe' }); } catch { exists = false; }
    if (file.sha256 === null && !exists) continue;
    throw new Error('Missing or unreadable approved file');
  }
  if (createHash('sha256').update(bytes).digest('hex') !== file.sha256) throw new Error('Approved fingerprint mismatch');
}
if (typeof approval.title !== 'string' || typeof approval.body !== 'string' || !approval.title.trim() || !approval.body.trim() || containsPrivateReference({ title: approval.title, body: approval.body }))
  throw new Error('PR title/body must be public-safe review text');
if (!options.has('--open')) {
  console.log(JSON.stringify({ branch, head, baseBranch, base, files: paths.length, state: 'approval-matches-local-diff-no-network-writes' }));
} else {
  // Remote reconciliation and existing checks precede any push. No new validator grants release.
  const checkRemoteBase = () => {
    if (run('git', ['ls-remote', 'origin', `refs/heads/${baseBranch}`]).split(/\s/)[0] !== base)
      throw new Error('Remote base changed; fetch, reconcile and renew approval');
  };
  checkRemoteBase();
  for (const script of ['content:check', 'test', 'lint', 'build', 'typecheck'])
    execFileSync('npm', ['run', script], { stdio: 'inherit' });
  if (run('git', ['rev-parse', 'HEAD']) !== head || run('git', ['status', '--porcelain']))
    throw new Error('Worktree changed during validation');
  const existing = JSON.parse(run('gh', ['pr', 'list', '--repo', 'swardhan-del/wardhan-medical-study-guide-studios', '--head', branch, '--state', 'open', '--json', 'url,baseRefName,isDraft']));
  if (existing.length > 1 || existing.some(pr => pr.baseRefName !== baseBranch || pr.isDraft !== true))
    throw new Error('Existing PR must be a draft targeting the approved base branch');
  checkRemoteBase();
  execFileSync('git', ['push', '-u', 'origin', branch], { stdio: 'inherit' });
  if (existing.length) console.log(existing[0].url);
  else {
    // Structured stdin preserves literal prose without shell interpolation or private temporary files.
    const url = execFileSync('gh', ['pr', 'create', '--draft', '--repo', 'swardhan-del/wardhan-medical-study-guide-studios', '--base', baseBranch, '--head', branch, '--title', approval.title, '--body-file', '-'], { input: approval.body, encoding: 'utf8' }).trim();
    console.log(url);
  }
}
