import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { curriculumSubjects, buildCoverage } from '../scripts/report-curriculum.mjs';
import { nearDuplicateQuestions } from '../scripts/question-similarity.mjs';
import { progressReport } from '../scripts/report-platform-progress.mjs';

test('archive changes, privacy, cloud placeholders and locking use synthetic files', () => {
  const result = spawnSync(process.env.PYTHON || 'python3', ['-B', 'tests/source_archive_test.py'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('PR preparation binds approval to exact head/base/files without remote writes', () => {
  const directory = mkdtempSync(join(tmpdir(), 'wardhan-pr-contract-'));
  const approvalPath = directory + '-approval.json';
  const script = resolve('scripts/prepare-content-pr.mjs');
  const git = (...args) => execFileSync('git', args, { cwd: directory, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  const commit = () => git('-c', 'user.name=Synthetic Test', '-c', 'user.email=test@example.invalid', 'commit', '-m', 'Synthetic contract');
  try {
    git('init', '-b', 'main');
    git('remote', 'add', 'origin', 'https://github.com/swardhan-del/wardhan-medical-study-guide-studios.git');
    writeFileSync(join(directory, 'content.md'), 'baseline'); git('add', '.'); commit();
    const base = git('rev-parse', 'HEAD'); git('update-ref', 'refs/remotes/origin/main', base);
    git('switch', '-c', 'test-contract');
    writeFileSync(join(directory, 'content.md'), 'reviewable'); git('add', '.'); commit();
    const head = git('rev-parse', 'HEAD');
    const approval = { version: 1, approvedForDraftPr: true, base, head, title: 'Synthetic review', body: 'Synthetic public-safe review body.',
      files: [{ path: 'content.md', sha256: createHash('sha256').update('reviewable').digest('hex') }] };
    const check = () => { writeFileSync(approvalPath, JSON.stringify(approval)); return spawnSync(process.execPath, [script, '--approval', approvalPath], { cwd: directory, encoding: 'utf8' }); };
    const valid = check(); assert.equal(valid.status, 0, valid.stderr);
    assert.match(valid.stdout, /no-network-writes/);
    assert.equal(git('show-ref', '--heads').split('\n').length, 2);
    approval.head = base; assert.notEqual(check().status, 0); approval.head = head;
    approval.files[0].sha256 = '0'.repeat(64); assert.notEqual(check().status, 0);
    approval.files[0].sha256 = createHash('sha256').update('reviewable').digest('hex');
    approval.body = 'file:///private/record.pdf'; assert.notEqual(check().status, 0);
  } finally { rmSync(directory, { recursive: true, force: true }); rmSync(approvalPath, { force: true }); }
});

test('monthly reports keep unavailable metrics null and compare exact lesson fingerprints', () => {
  const current = { generatedAt: '2026-12-18', subjects: [{ id: 'anatomy', mappedLessons: 1, mappedLessonIds: ['stable'], independentlyReviewedLessons: 0 }], lessons: [{ id: 'stable', contentSha256: 'new' }] };
  const prior = structuredClone(current); prior.generatedAt = '2026-11-18'; prior.lessons[0].contentSha256 = 'old';
  const baseline = progressReport(current);
  assert.equal(baseline.audience.monthlyUniqueVisitors.value, null);
  assert.equal(baseline.subjects[0].addedLessonIds, null);
  const compared = progressReport(current, prior);
  assert.deepEqual(compared.subjects[0].addedLessonIds, []);
  assert.deepEqual(compared.subjects[0].changedLessonIds, ['stable']);
  assert.throws(() => progressReport(current, null, { studentEmail: 'private' }), /aggregate/);
  assert.throws(() => progressReport(current, null, { monthlyUniqueVisitors: { value: 5 } }), /scope/);
});

test('the international reporting overlay reuses IDs and separates immune scope without migrating progress', () => {
  const subjects = curriculumSubjects();
  assert.equal(subjects.length, 16);
  assert.equal(new Set(subjects.map(s => s.id)).size, 16);
  assert(subjects.every(s => !s.unknownLessonIds.length));
  const immune = subjects.find(s => s.id === 'immunology').lessons.map(l => l.id);
  assert(immune.includes('complement'));
  assert(!subjects.find(s => s.id === 'genetics').lessons.some(l => immune.includes(l.id)));
  assert(subjects.find(s => s.id === 'embryology').lessons.some(l => l.id === 'neurulation'));
  for (const id of ['medical-chemistry', 'microbiology', 'pathology', 'pathophysiology', 'pharmacology']) {
    assert.equal(subjects.find(s => s.id === id).lessons.length, 0);
  }
});

test('similarity normalises punctuation, distinguishes numbers, and only flags candidates', () => {
  const result = nearDuplicateQuestions([
    { id: 'a', prompt: 'Which of these mechanisms explains the first change in this model?' },
    { id: 'b', prompt: 'Which of these mechanisms explains the first change in this model!' },
    { id: 'c', prompt: 'Calculate 2 times 5.' }, { id: 'd', prompt: 'Calculate 2 times 6.' },
  ]);
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].ids, ['a', 'b']);
});

test('coverage reports distinguish all registered questions, contextual questions and unestablished completeness', () => {
  const report = buildCoverage();
  const registry = JSON.parse(readFileSync('src/content/learning-registry.json', 'utf8'));
  assert.equal(report.counts.registeredQuestionIds, registry.learningQuestionIds.length);
  assert(report.lessons.every(l => l.completeness === 'not-established'));
  assert(report.subjects.every(s => s.domainCoverage.every(d => d.status.includes('pending'))));
  assert(report.subjects.every(s => s.uniqueQuestionIds >= 0));
  assert(report.lessons.some(l => l.assessmentTypes.multiple));
  assert(report.lessons.some(l => l.assessmentTypes.numeric));
  assert(new Set(report.lessons.flatMap(l => l.questionIds)).size < registry.learningQuestionIds.length,
    'Native lesson mappings must not pretend to cover every registered activity');
});
