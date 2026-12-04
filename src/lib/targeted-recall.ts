import type { CheckpointDefinition } from "./conceptual-checkpoint.ts";
import type { UniversalLearningModule } from "./universal-learning-types.ts";

export type TargetedRecall = {
  prompt: string;
  answer: string;
  explanation: string;
  cardId: string | null;
};

function modelAnswer(question: CheckpointDefinition): string | null {
  switch (question.type) {
    case "single":
    case "boolean":
      return question.options[question.answer]?.text ?? null;
    case "multiple":
      return question.answers.length &&
        question.answers.every((index) => question.options[index])
        ? question.answers.map((index) => question.options[index].text).join("; ")
        : null;
    case "numeric":
      return `${question.answer} ${question.unit}`;
    case "short":
    case "self-review":
      return question.model;
  }
}

const normalized = (text: string) => text.trim().replace(/\s+/g, " ");

/** Use an exact prompt/key match, never a topic's first card or a fuzzy guess. */
export function targetedRecallFor(
  module: UniversalLearningModule,
  question: CheckpointDefinition,
): TargetedRecall | null {
  const answer = modelAnswer(question);
  if (!answer) return null;
  const matches = module.cards.filter(
    (card) =>
      normalized(card.prompt) === normalized(question.prompt) &&
      normalized(card.answer) === normalized(answer),
  );
  return {
    prompt: question.prompt,
    answer,
    explanation: question.mechanism,
    // Ambiguous or absent card identities must not write an unrelated review.
    cardId: matches.length === 1 ? matches[0].id : null,
  };
}
