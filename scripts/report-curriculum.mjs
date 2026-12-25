// Read-only aggregation of existing lesson, assessment and quality adapters.
import { readFileSync, mkdirSync, writeFileSync, realpathSync, existsSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { qualityLessons, lessonQuality, reviewEvidence } from '../src/lib/lesson-quality.ts';
import { explainedQuestions } from '../src/lib/content-quality.ts';
import { practiceItems } from '../src/content/practice-registry.ts';
import { checkpointFor } from '../src/lib/checkpoint-adapter.ts';
import { universalLearningModules } from '../src/lib/universal-learning-catalog.ts';
import { nearDuplicateQuestions } from './question-similarity.mjs';
import { summarizeAssessments } from './assessment-evidence.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const scope = read('scripts/curriculum-scope.json');
const taxonomy = read('src/content/library-taxonomy.json');
const references = read('src/content/lesson-references.json');
const figures = read('src/content/public-figures.json').figures;
const visuals = read('src/content/lesson-visuals.json').visuals;
const library = read('src/content/library-lessons.json').lessons;
const sourceRegistry = read('src/content/library-sources.json');
const registry = read('src/content/learning-registry.json');
const unique = values => [...new Set(values)];
// Only the dedicated renal-course adapter prefixes its lesson ID. Native
// library lessons such as renal-histology already use their canonical topic ID.
const lessonTopics = new Map(qualityLessons.map(l => [l.id, l.href.startsWith('/learn/renal/') ? l.slug : l.id]));
const topicId = id => lessonTopics.get(id) ?? id;

export function curriculumSubjects(lessons = qualityLessons, definition = scope, nodes = taxonomy.nodes) {
  return definition.subjects.map(subject => {
    const mapped = id => unique(nodes.filter(n => n.subject === id).flatMap(n => n.resources));
    const excluded = subject.excludeTaxonomySubject ? mapped(subject.excludeTaxonomySubject) : [];
    const ids = subject.lessonIds ?? (subject.taxonomySubject ? mapped(subject.taxonomySubject) : null);
    const selected = lessons.filter(l => ids ? ids.includes(l.id) : l.subject === subject.nativeSubject && !excluded.includes(l.id));
    return { ...subject, lessons: selected, unknownLessonIds: (ids ?? []).filter(id => !lessons.some(l => l.id === id)) };
  });
}

export function buildCoverage() {
  const adapted = practiceItems.map(item => ({ item, checkpoint: checkpointFor(item) }));
  const rows = qualityLessons.map(lesson => {
    const native = library.find(l => l.id === lesson.id);
    const quality = lessonQuality.find(q => q.lessonId === lesson.id);
    const fingerprint = createHash('sha256').update(JSON.stringify(lesson.content)).digest('hex');
    const currentEvidence = reviewEvidence.filter(e => quality?.reviewEvidenceIds.includes(e.id) && e.lessonId === lesson.id && e.contentSha256 === fingerprint);
    const checkpoints = adapted.filter(({ item }) => item.topic === topicId(lesson.id));
    const modules = universalLearningModules.filter(m => m.href.split('#')[0] === lesson.href);
    const cards = unique(modules.flatMap(m => m.cards.map(c => c.id)));
    const types = Object.fromEntries(unique(checkpoints.flatMap(r => r.checkpoint ? [r.checkpoint.type] : [])).sort()
      .map(type => [type, checkpoints.filter(r => r.checkpoint?.type === type).length]));
    const linkedFigures = figures.filter(f => f.resourceIds.includes(lesson.id)).map(f => f.id);
    const linkedVisuals = visuals.filter(v => v.lessonIds.includes(lesson.id)).map(v => v.id);
    const sourceReferences = references[lesson.id]?.supportingReferences ?? [];
    const gaps = [
      ...(!lesson.objectives.length ? ['learning-objectives-missing'] : []),
      ...(!explainedQuestions(lesson) ? ['explained-practice-incomplete'] : []),
      ...(!quality ? ['explicit-quality-metadata-unrecorded'] : []),
      ...(!cards.length ? ['no-shared-flashcard-mapping'] : []),
      ...(!linkedFigures.length && !linkedVisuals.length ? ['no-registered-figure-or-lesson-visual-inspect-native-model'] : []),
      'scientific-comprehensiveness-needs-academic-review',
      ...(!currentEvidence.some(e => e.scope === 'clinical' && e.independent) ? ['independent-academic-review-unrecorded'] : []),
    ];
    return { id: lesson.id, subject: lesson.subject, title: lesson.title, href: lesson.href,
      objectives: lesson.objectives.length, sections: native?.steps.length ?? null,
      sourceId: native?.source ?? null, sourceIdentityMapped: Boolean(native && sourceRegistry[native.source]),
      supportingReferences: sourceReferences.length, explicitQualitySources: quality?.sources.length ?? 0,
      assessmentTypes: types, contextualActivities: checkpoints.filter(r => !r.checkpoint).length,
      assessmentEvidence: summarizeAssessments(checkpoints),
      questionIds: unique(checkpoints.map(r => r.item.id)), flashcardIds: cards,
      figures: linkedFigures, visuals: linkedVisuals, oralPrompts: lesson.prompts.length,
      hasRevisionChecklist: Boolean(native?.summaryChecklist?.length), hasWorkedExample: Boolean(native?.workedExample),
      currentEvidenceScopes: unique(currentEvidence.map(e => e.scope)),
      independentAcademicReviewRecorded: currentEvidence.some(e => e.scope === 'clinical' && e.independent),
      contentSha256: fingerprint, completeness: 'not-established', gaps };
  });
  const subjects = curriculumSubjects().map(({ lessons, ...subject }) => {
    const ids = lessons.map(l => l.id), selected = rows.filter(r => ids.includes(r.id));
    return { ...subject, mappedLessonIds: ids, mappedLessons: ids.length,
      assessmentEvidence: summarizeAssessments(adapted.filter(({ item }) => ids.some(id => item.topic === topicId(id)))),
      assessmentTypes: unique(selected.flatMap(r => Object.keys(r.assessmentTypes))).sort(),
      uniqueQuestionIds: unique(selected.flatMap(r => r.questionIds)).length,
      uniqueFlashcardIds: unique(selected.flatMap(r => r.flashcardIds)).length,
      lessonsWithRegisteredVisual: selected.filter(r => r.figures.length || r.visuals.length).length,
      independentlyReviewedLessons: selected.filter(r => r.independentAcademicReviewRecorded).length,
      coverage: !ids.length ? 'no-mapped-native-lessons' : 'partial-depth-and-domain-review-needed',
      domainCoverage: subject.domains.map(title => ({ title, status: 'topic-by-topic-mapping-and-depth-review-pending' })) };
  });
  return { version: 1, generatedAt: new Date().toISOString(), scope: scope.scope,
    counts: { nativeLessons: library.length, qualityAdapterLessons: rows.length,
      registeredQuestionIds: registry.learningQuestionIds.length, subjects: subjects.length },
    assessmentEvidence: summarizeAssessments(adapted),
    subjects, lessons: rows,
    // Shared controls already validate keys and types. Similarity is a triage signal, never deletion authority.
    nearDuplicateCandidates: nearDuplicateQuestions(unique(adapted.map(r => r.item.id)).map(id => adapted.find(r => r.item.id === id).item)),
    limitations: ['Counts describe registered resources, not full syllabus or scientific validation.',
      'Objective-scored choice/numeric controls, exact-term checks, written self-review and contextual activities are counted separately by canonical ID. Unknown checkpoint types remain unclassified.',
      'Exact-term checks can accept listed equivalents; other wording remains unassessed. Scoring capability is not independent retention, question originality or academic review.',
      'Subject assessment counts cover mapped native lessons only and may overlap; the global assessment summary includes unmapped activities. Do not sum subject counts to obtain the platform total.',
      'Embedded models, clinical applications and diagram labelling may require their native context; inspect before labelling them missing.',
      'Embryology reuses existing anatomy/histology lessons; immunology uses the current taxonomy. Counts overlap across subjects.',
      'References and explained answer keys are structural evidence. Automated checks cannot establish scientific truth.',
      'No archive, private input, student progress, analytics identifiers or credentials are read.'] };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = buildCoverage(), output = process.argv[process.argv.indexOf('--output') + 1];
  if (process.argv.includes('--output')) {
    if (!output || output.startsWith('--')) throw new Error('Supply an external report filename');
    let parent = resolve(dirname(output)), suffix = '';
    while (!existsSync(parent)) { suffix = '/' + parse(parent).base + suffix; parent = dirname(parent); }
    const destination = resolve(realpathSync(parent) + suffix, parse(output).base);
    const rel = relative(realpathSync(root), destination);
    if (!rel.startsWith('..' + '/') && !isAbsolute(rel)) throw new Error('Reports stay outside the checkout');
    if (existsSync(destination)) throw new Error('Preserve the previous report; select a new filename');
    mkdirSync(dirname(destination), { recursive: true, mode: 0o700 });
    writeFileSync(destination, JSON.stringify(report, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  }
  console.log(JSON.stringify({ counts: report.counts, assessmentEvidence: report.assessmentEvidence, subjects: report.subjects.map(s => ({ id: s.id, lessons: s.mappedLessons, questions: s.uniqueQuestionIds, assessmentEvidence: s.assessmentEvidence, coverage: s.coverage })), nearDuplicateCandidates: report.nearDuplicateCandidates.length }));
}
