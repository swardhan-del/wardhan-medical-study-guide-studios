import type { LearningProgress } from "./learning-core.ts";

export type AdaptiveActivity = {
  id: string;
  title: string;
  href: string;
  questionIds: string[];
  prerequisites: string[];
  start: boolean;
};
export type AdaptiveRecommendation = {
  activity: AdaptiveActivity;
  reason: "mistake" | "prerequisite" | "due" | "new";
  explanation: string;
  attempted: number;
  total: number;
};
type Evidence = { attempted: number; mistakes: number; due: number; latest: number };

function evidence(activity: AdaptiveActivity, progress: LearningProgress, now: number): Evidence {
  let attempted = 0, mistakes = 0, due = 0, latest = 0;
  for (const id of activity.questionIds) {
    const answer = progress.answers[id], checkpoint = progress.checkpoints[id];
    if (!answer && !checkpoint) continue;
    attempted++;
    const checkpointIsLatest = !!checkpoint && (!answer || checkpoint.at >= answer.lastAt);
    const outcome = checkpointIsLatest ? checkpoint.outcome : answer?.lastCorrect ? "correct" : "incorrect";
    const needsWrittenReview = checkpointIsLatest && checkpoint.selfAssessment === "review";
    const missed = outcome === "incorrect" || needsWrittenReview ||
      ((outcome === "self-review" || outcome === "unassessed") && answer?.lastCorrect === false);
    mistakes += Number(missed);
    // A same-day correction remains due according to the existing attempt policy.
    // Unassessed written work never becomes an objectively correct answer.
    due += Number(!missed && !!answer && answer.dueAt <= now && (!checkpointIsLatest || outcome === "correct"));
    latest = Math.max(latest, answer?.lastAt ?? 0, checkpoint?.at ?? 0);
  }
  return { attempted, mistakes, due, latest };
}

/** Navigation over released activities, derived from the existing progress store.
 * Reading, completion and repeated variants never confer mastery. No data is mutated.
 */
export function adaptiveRecommendations(
  activities: readonly AdaptiveActivity[], progress: LearningProgress, now: number, limit = 6,
): AdaptiveRecommendation[] {
  const unique = [...new Map(activities.map(activity => [activity.id, activity])).values()]
    .filter(activity => activity.questionIds.length > 0);
  const stats = new Map(unique.map(activity => [activity.id, evidence(activity, progress, now)]));
  const prerequisites = new Set(unique.filter(activity => stats.get(activity.id)!.mistakes > 0)
    .flatMap(activity => activity.prerequisites).filter(id => {
      const state = stats.get(id);
      return state && (state.attempted === 0 || state.mistakes > 0);
    }));
  const rows = unique.flatMap((activity, order) => {
    const state = stats.get(activity.id)!;
    let reason: AdaptiveRecommendation["reason"], rank: number, explanation: string;
    if (prerequisites.has(activity.id)) {
      reason = "prerequisite"; rank = 0;
      explanation = "Revisit this linked prerequisite before the related activity that needs review.";
    } else if (state.mistakes > 0) {
      reason = "mistake"; rank = 1;
      explanation = "Your latest saved answer or written self-assessment needs review. Read the explanation, then try a different example where available.";
    } else if (state.due > 0) {
      reason = "due"; rank = 2;
      explanation = "The existing review schedule marks a saved question due. Same-day corrections and hints do not advance that schedule.";
    } else if (state.attempted < activity.questionIds.length) {
      reason = "new"; rank = activity.start && state.attempted === 0 ? 3 : 4;
      explanation = state.attempted ? "Continue the questions you have not yet checked in this activity." : activity.start ? "Start with this subject’s existing introductory lesson." : "Try an available activity you have not checked yet.";
    } else return [];
    return [{ activity, reason, explanation, attempted: state.attempted, total: activity.questionIds.length, rank, order, latest: state.latest }];
  }).sort((a, b) => a.rank - b.rank || a.latest - b.latest || a.order - b.order);
  const count = Math.min(10, Math.max(1, Math.trunc(limit) || 6));
  const selected = rows.slice(0, count);
  // Keep a route into new material even when the review backlog is long.
  const fresh = rows.find(row => row.reason === "new");
  if (count > 1 && fresh && !selected.some(row => row.reason === "new")) selected[selected.length - 1] = fresh;
  return selected.map(({ activity, reason, explanation, attempted, total }) => ({ activity, reason, explanation, attempted, total }));
}
