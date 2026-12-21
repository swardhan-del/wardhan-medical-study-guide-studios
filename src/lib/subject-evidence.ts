import type { LearningProgress } from "./learning-core.ts";
import type { ExamAttempt } from "./universal-learning-types.ts";
import { performanceRange } from "./universal-exam.ts";

export type SubjectEvidenceScope = {
  id: string;
  title: string;
  questions: { id: string; module: string; concept: string; format: ExamAttempt["format"] }[];
  topics: { id: string; title: string; href: string; questionIds: string[] }[];
  authoredCoverage: { assessed: number; total: number } | null;
};

/** A read-only view over the existing store. Never infer aliases or replace records. */
export function summarizeSubjectEvidence(
  scopes: readonly SubjectEvidenceScope[],
  progress: LearningProgress,
) {
  return scopes.map(scope => {
    const available = new Set(scope.questions.map(q => q.id));
    const definitions = new Map(scope.questions.map(q => [q.module + ":" + q.id, q]));
    const seen = new Set<string>();
    const attempts = (progress.examAttempts ?? []).filter(a => {
      const q = definitions.get(a.module + ":" + a.question);
      if (a.subject !== scope.id || !q || a.concept !== q.concept ||
          a.format !== q.format || seen.has(a.id)) return false;
      seen.add(a.id);
      return true;
    }).sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
    const attempted = new Set(attempts.map(a => a.question));
    for (const id of available)
      if (progress.answers[id] || progress.checkpoints[id]) attempted.add(id);
    const topics = scope.topics.map(topic => ({
      ...topic,
      range: performanceRange(attempts.filter(a => topic.questionIds.includes(a.question))),
    }));
    const sufficient = topics.filter(t => t.range.label !== "Insufficient evidence");
    return {
      id: scope.id,
      title: scope.title,
      available: available.size,
      attempted: attempted.size,
      range: performanceRange(attempts),
      assisted: attempts.filter(a => a.assisted && a.correct !== null).length,
      unscored: attempts.filter(a => a.correct === null).length,
      topics,
      strengths: sufficient.filter(t => t.range.accuracy! >= 80)
        .sort((a, b) => b.range.accuracy! - a.range.accuracy! || a.id.localeCompare(b.id)),
      weaknesses: sufficient.filter(t => t.range.accuracy! < 65)
        .sort((a, b) => a.range.accuracy! - b.range.accuracy! || a.id.localeCompare(b.id)),
      authoredCoverage: scope.authoredCoverage,
    };
  });
}
