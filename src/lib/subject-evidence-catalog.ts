import { adaptiveSubjects } from "./system-study.ts";
import { modulesForStudy } from "./universal-learning-catalog.ts";
import { courseCoverage, courseTopicHref } from "./course-objectives.ts";
import type { SubjectEvidenceScope } from "./subject-evidence.ts";

// Send identity and navigation metadata to the dashboard, without question answers.
export const subjectEvidenceScopes: SubjectEvidenceScope[] = adaptiveSubjects.map(subject => {
  const modules = modulesForStudy(subject.id);
  const coverage = courseCoverage(subject.id, modules);
  return {
    id: subject.id,
    title: subject.title,
    questions: modules.flatMap(m => m.questions.map(q => ({
      id: q.id, module: m.id, concept: q.metadata.concept, format: q.type,
    }))),
    topics: coverage ? coverage.topics.map(topic => ({
      id: topic.id,
      title: topic.title,
      href: courseTopicHref(subject.id, topic.id, "exam"),
      questionIds: [...new Set(topic.objectives.flatMap(o => o.availableQuestionIds))],
    })) : modules.map(m => ({
      id: m.id,
      title: m.title,
      href: "/study/session?" + new URLSearchParams({ scope: subject.id, module: m.id, mode: "flashcards" }),
      questionIds: m.questions.map(q => q.id),
    })),
    authoredCoverage: coverage ? { assessed: coverage.assessedCount, total: coverage.objectiveCount } : null,
  };
});
