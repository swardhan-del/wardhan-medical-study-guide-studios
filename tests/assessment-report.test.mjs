import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { assessmentCategory, summarizeAssessments } from '../scripts/assessment-evidence.mjs';
import { buildCoverage } from '../scripts/report-curriculum.mjs';
import { evaluateCheckpoint } from '../src/lib/conceptual-checkpoint.ts';
import { practiceItems } from '../src/content/practice-registry.ts';

const entry = (id, type) => ({ item: { id }, checkpoint: type ? { type } : null });
const sum = summary => summary.objectiveScored + summary.exactTerm + summary.selfReview + summary.contextual + summary.unclassified;

test('report categories retain the grading limits of exact-term and written answers', () => {
  for (const type of ['single', 'boolean', 'multiple', 'numeric'])
    assert.equal(assessmentCategory({ type }), 'objectiveScored');
  const term = { type: 'short', accepted: ['synthetic term'], model: 'Synthetic model' };
  assert.equal(evaluateCheckpoint(term, 'synthetic term').outcome, 'correct');
  assert.equal(evaluateCheckpoint(term, 'other wording').outcome, 'unassessed');
  assert.equal(assessmentCategory(term), 'exactTerm');
  assert.equal(evaluateCheckpoint({ type: 'self-review', model: 'Synthetic model' }, 'My explanation').outcome, 'self-review');
  assert.equal(assessmentCategory({ type: 'self-review' }), 'selfReview');
  assert.equal(assessmentCategory(null), 'contextual');
  assert.equal(assessmentCategory({ type: 'future-format' }), 'unclassified');
});

test('assessment summaries partition canonical IDs without inflating shared controls', () => {
  const entries = [entry('a', 'single'), entry('a', 'single'), entry('b', 'short'), entry('c', 'self-review'), entry('d'), entry('e', 'future-format')];
  const original = structuredClone(entries);
  const summary = summarizeAssessments(entries);
  assert.deepEqual(summary, { registeredItems: 5, objectiveScored: 1, exactTerm: 1, selfReview: 1, contextual: 1, unclassified: 1 });
  assert.equal(sum(summary), summary.registeredItems);
  assert.deepEqual(entries, original);
  assert.throws(() => summarizeAssessments([entry('a', 'single'), entry('a', 'self-review')]), /Conflicting assessment categories/);
  assert.equal(sum(summarizeAssessments([])), 0);
});

test('coverage and conceptual adapters agree on scored, exact-term and self-review counts', () => {
  const coverage = buildCoverage();
  const conceptual = JSON.parse(execFileSync(process.execPath, ['scripts/audit-conceptual-coverage.mjs'], { encoding: 'utf8' }));
  const registry = JSON.parse(readFileSync('src/content/learning-registry.json', 'utf8'));
  assert.equal(coverage.assessmentEvidence.registeredItems, registry.learningQuestionIds.length);
  assert.equal(sum(coverage.assessmentEvidence), registry.learningQuestionIds.length);
  assert.deepEqual(conceptual.counts.assessmentEvidence, coverage.assessmentEvidence);
  for (const row of [...coverage.lessons, ...coverage.subjects]) {
    assert.equal(sum(row.assessmentEvidence), row.assessmentEvidence.registeredItems);
    assert.equal(row.assessmentEvidence.registeredItems, Array.isArray(row.questionIds) ? row.questionIds.length : row.uniqueQuestionIds);
  }
  const nativeIds = new Set(JSON.parse(readFileSync('src/content/library-lessons.json', 'utf8')).lessons.map(l => l.id));
  for (const [subject, totals] of Object.entries(conceptual.subjects)) {
    const rows = coverage.lessons.filter(l => nativeIds.has(l.id) && l.subject === subject);
    for (const [category, field] of [['objectiveScored', 'objectiveCheckpoints'], ['exactTerm', 'exactTermCheckpoints'], ['selfReview', 'selfReviewCheckpoints'], ['contextual', 'contextualActivities'], ['unclassified', 'unclassifiedCheckpoints']])
      assert.equal(totals[field], rows.reduce((total, row) => total + row.assessmentEvidence[category], 0), `${subject}: ${category}`);
  }
  assert(coverage.assessmentEvidence.selfReview > 0);
  assert(coverage.assessmentEvidence.exactTerm > 0);
  assert(coverage.assessmentEvidence.contextual > 0);
  assert(coverage.subjects.filter(s => !s.mappedLessons).every(s => s.assessmentEvidence.registeredItems === 0));
});

test('native renal-prefixed lessons and dedicated renal-course routes retain their own question mappings', () => {
  const report = buildCoverage();
  for (const [id, topic] of [['renal-histology', 'renal-histology'], ['renal-water-balance', 'renal-water-balance'], ['renal-filtration-and-clearance', 'filtration-and-clearance'], ['renal-renal-acid-base', 'renal-acid-base']]) {
    const expected = practiceItems.filter(item => item.topic === topic).map(item => item.id);
    assert(expected.length > 0);
    assert.deepEqual(report.lessons.find(l => l.id === id).questionIds, expected, id);
  }
});

test('supporting reference counts survive JSON serialization and use the registered reference list', () => {
  const report = JSON.parse(JSON.stringify(buildCoverage()));
  const references = JSON.parse(readFileSync('src/content/lesson-references.json', 'utf8'));
  for (const lesson of report.lessons) {
    assert(Number.isInteger(lesson.supportingReferences));
    assert.equal(lesson.supportingReferences, references[lesson.id]?.supportingReferences?.length ?? 0);
  }
  assert(report.lessons.find(l => l.id === 'microscopy').supportingReferences > 0);
  assert.equal(report.lessons.find(l => l.id === 'renal-kidney-map').supportingReferences, 0);
});
