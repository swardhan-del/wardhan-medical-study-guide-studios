import type {
  CheckpointDefinition,
  CheckpointOutcome,
} from "./conceptual-checkpoint.ts";
import type { LearningProgress } from "./learning-core.ts";

export type SessionChoice = { question: CheckpointDefinition; reason: string };
/** Recompute after each response; explicitly linked variants take priority after an error. */
export function nextSessionQuestion(
  questions: readonly CheckpointDefinition[],
  progress: LearningProgress,
  completed: Record<string, CheckpointOutcome>,
  now: number,
  previous?: string,
): SessionChoice | undefined {
  const available = questions.filter(
    (q) => !completed[q.id] && q.type !== "self-review",
  );
  const last = questions.find((q) => q.id === previous);
  if (last && completed[last.id] === "incorrect") {
    const variant = available.find((q) => last.variants?.includes(q.id));
    if (variant)
      return {
        question: variant,
        reason:
          "Your previous answer needs review. After the explanation, apply the relationship to this explicitly linked different example.",
      };
    const foundation = available.find(
      (q) => q.metadata.difficulty === "introductory",
    );
    if (foundation)
      return {
        question: foundation,
        reason: "Return to an introductory check after the previous mistake.",
      };
  }
  const ranked = available
    .map((question, order) => {
      const answer = progress.answers[question.id],
        checkpoint = progress.checkpoints[question.id];
      const missed =
        checkpoint && (!answer || checkpoint.at >= answer.lastAt)
          ? checkpoint.outcome === "incorrect"
          : answer?.lastCorrect === false;
      const due = !!answer && answer.dueAt <= now;
      return {
        question,
        order,
        rank: missed ? 0 : due ? 1 : !answer && !checkpoint ? 2 : 3,
        reason: missed
          ? "This checkpoint is a saved gap: try it before reading its answer."
          : due
            ? "This saved question is due for spaced review."
            : !answer && !checkpoint
              ? "Try a question you have not checked yet."
              : "Optional extra practice; this question is not yet due.",
      };
    })
    .sort((a, b) => a.rank - b.rank || a.order - b.order);
  return ranked[0];
}
