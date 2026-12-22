import data from '../content/course-objectives.json' with { type: 'json' };
import { performanceRange } from './universal-exam.ts';
import type { ExamAttempt, UniversalLearningModule } from './universal-learning-types.ts';
export const courseSubjects = data.subjects;
export function courseForSubject(subject: string) {
  return courseSubjects.find(course => course.id === subject);
}
export function courseCoverage(subject: string, modules: readonly UniversalLearningModule[]) {
  const course = courseForSubject(subject);
  if (!course) return null;
  const available = new Set(modules.flatMap(m => m.questions.map(q => q.id)));
  const topics = course.topics.map(topic => ({ ...topic,
    objectives: topic.objectives.map(objective => ({ ...objective,
      availableQuestionIds: objective.questionIds.filter(id => available.has(id)),
    })),
    cards: modules.filter(m => topic.lessonIds.includes(m.id)).reduce((n,m) => n + m.cards.length, 0),
    illustratedLessons: modules.filter(m => topic.lessonIds.includes(m.id) && m.illustration).length,
  }));
  return { course, topics, objectiveCount: topics.reduce((n,t) => n+t.objectives.length,0),
    assessedCount: topics.reduce((n,t) => n+t.objectives.filter(o => o.availableQuestionIds.length).length,0),
    officialObjectiveDenominator: course.officialObjectiveDenominator };
}
/** Group only explicitly mapped questions. Duplicate attempt IDs never add evidence. */
export function topicEvidence(questionIds: readonly string[], attempts: readonly ExamAttempt[]) {
  const seen = new Set<string>();
  const rows = attempts.filter(a => {
    if (!questionIds.includes(a.question) || seen.has(a.id)) return false;
    seen.add(a.id); return true;
  });
  return performanceRange(rows);
}
export function courseTopicHref(subject: string, topic: string, mode = 'flashcards') {
  return '/study/session?' + new URLSearchParams({scope:subject,topic,mode});
}
