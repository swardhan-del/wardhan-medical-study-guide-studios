import type {
  CheckpointDefinition,
  CheckpointEvaluation,
  CheckpointResponse,
} from "./conceptual-checkpoint.ts";
import type {
  ExamAttempt,
  UniversalLearningModule,
} from "./universal-learning-types.ts";
import type { LearningProgress } from "./learning-core.ts";

export const performanceBands = [
  { min: 90, label: "Advanced mastery range" },
  { min: 80, label: "Mastered range" },
  { min: 65, label: "Competent" },
  { min: 50, label: "Reinforcement required" },
  { min: 40, label: "Developing" },
  { min: 0, label: "Critical weakness" },
];
export function performanceRange(
  attempts: readonly ExamAttempt[],
  bands = performanceBands,
  evidencePolicy = { minChecks: 5, minSpan: 86400000, minDistinctQuestions: 2 },
) {
  const eligible = attempts.filter((a) => a.correct !== null && !a.assisted);
  const independent = eligible.filter(
    (a, i) =>
      !eligible
        .slice(0, i)
        .some(
          (b) => b.question === a.question && Math.abs(a.at - b.at) < 86400000,
        ),
  );
  const days = new Set(independent.map((a) => Math.floor(a.at / 86400000)))
    .size;
  const accuracy = independent.length
    ? (independent.filter((a) => a.correct).length / independent.length) * 100
    : null;
  return {
    count: independent.length,
    days,
    accuracy,
    label:
      independent.length < evidencePolicy.minChecks ||
      Math.max(...independent.map((a) => a.at)) -
        Math.min(...independent.map((a) => a.at)) <
        evidencePolicy.minSpan ||
      new Set(independent.map((a) => a.question)).size <
        evidencePolicy.minDistinctQuestions
        ? "Insufficient evidence"
        : ([...bands]
            .sort((a, b) => b.min - a.min)
            .find((b) => accuracy! >= b.min)?.label ?? "Unclassified"),
    confirmedMastery: false as const,
  };
}
export function statementDiagnostic(
  q: CheckpointDefinition,
  response: CheckpointResponse,
) {
  if (q.type !== "multiple" || !Array.isArray(response)) return undefined;
  return {
    selectedCorrect: q.answers.filter((i) => response.includes(i)).length,
    omittedCorrect: q.answers.filter((i) => !response.includes(i)).length,
    selectedIncorrect: response.filter((i) => !q.answers.includes(i)).length,
    rejectedIncorrect: q.options.filter(
      (_, i) => !q.answers.includes(i) && !response.includes(i),
    ).length,
  };
}
export function examAttempt(
  id: string,
  module: UniversalLearningModule,
  q: CheckpointDefinition,
  response: CheckpointResponse,
  evaluation: CheckpointEvaluation,
  now: number,
  assisted: boolean,
): ExamAttempt {
  return {
    id,
    at: now,
    subject: module.subject,
    module: module.id,
    question: q.id,
    concept: q.metadata.concept,
    format: q.type,
    correct:
      evaluation.outcome === "correct"
        ? true
        : evaluation.outcome === "incorrect"
          ? false
          : null,
    assisted,
    response: typeof response === "string" ? null : response,
    statements: statementDiagnostic(q, response),
  };
}
export function parseExamAttempts(
  value: unknown,
  questionIds: readonly string[],
): ExamAttempt[] {
  if (!Array.isArray(value)) return [];
  const allowed = new Set(questionIds),
    seen = new Set<string>();
  return value
    .slice(-2000)
    .filter((a): a is ExamAttempt => {
      if (
        !a ||
        typeof a !== "object" ||
        typeof a.id !== "string" ||
        !/^[a-zA-Z0-9-]{1,80}$/.test(a.id) ||
        seen.has(a.id) ||
        !allowed.has(a.question) ||
        !Number.isSafeInteger(a.at) ||
        a.at < 0 ||
        a.at > 8640000000000000 ||
        ![true, false, null].includes(a.correct) ||
        typeof a.assisted !== "boolean" ||
        ![a.subject, a.module, a.concept].every(
          (v) => typeof v === "string" && /^[a-z0-9-]{1,160}$/.test(v),
        ) ||
        ![
          "single",
          "boolean",
          "multiple",
          "numeric",
          "short",
          "self-review",
        ].includes(a.format)
      )
        return false;
      seen.add(a.id);
      return true;
    })
    .map((a) => ({
      id: a.id,
      at: a.at,
      subject: a.subject,
      module: a.module,
      question: a.question,
      concept: a.concept,
      format: a.format,
      correct: a.correct,
      assisted: a.assisted,
      response:
        typeof a.response === "number" &&
        Number.isInteger(a.response) &&
        a.response >= 0 &&
        a.response <= 100
          ? a.response
          : Array.isArray(a.response) &&
              a.response.length <= 100 &&
              a.response.every((n) => Number.isInteger(n) && n >= 0 && n <= 100)
            ? a.response
            : a.response &&
                typeof a.response === "object" &&
                !Array.isArray(a.response) &&
                "value" in a.response &&
                typeof a.response.value === "string" &&
                a.response.value.length <= 40 &&
                /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(
                  a.response.value,
                ) &&
                Number.isFinite(Number(a.response.value)) &&
                typeof a.response.unit === "string" &&
                a.response.unit.length <= 30
              ? { value: a.response.value, unit: a.response.unit }
              : null,
      ...(a.statements &&
      [
        "selectedCorrect",
        "omittedCorrect",
        "selectedIncorrect",
        "rejectedIncorrect",
      ].every(
        (key) =>
          Number.isInteger(
            a.statements![key as keyof NonNullable<typeof a.statements>],
          ) &&
          a.statements![key as keyof NonNullable<typeof a.statements>] >= 0 &&
          a.statements![key as keyof NonNullable<typeof a.statements>] <= 100,
      )
        ? {
            statements: {
              selectedCorrect: a.statements.selectedCorrect,
              omittedCorrect: a.statements.omittedCorrect,
              selectedIncorrect: a.statements.selectedIncorrect,
              rejectedIncorrect: a.statements.rejectedIncorrect,
            },
          }
        : {}),
    }));
}
export type ExamPoolItem = {
  module: UniversalLearningModule;
  question: CheckpointDefinition;
};
export function allocateExam(
  pool: readonly ExamPoolItem[],
  progress: LearningProgress,
  now: number,
  count = 10,
): { items: ExamPoolItem[]; weights: number[] } {
  const onlyWritten =
    pool.length > 0 && pool.every((p) => p.question.type === "self-review");
  const unique = [
    ...new Map(
      pool
        .filter((p) => onlyWritten || p.question.type !== "self-review")
        .map((p) => [p.question.id, p]),
    ).values(),
  ];
  const critical = unique.filter((p) => {
    const misses = (progress.examAttempts ?? [])
      .filter(
        (a) =>
          a.concept === p.question.metadata.concept &&
          a.correct === false &&
          !a.assisted,
      )
      .sort((a, b) => a.at - b.at);
    return misses.some((a, i) =>
      misses.slice(i + 1).some((b) => b.at - a.at >= 86400000),
    );
  }).length;
  const weights =
    critical > unique.length / 3 ? [0.6, 0.2, 0.1, 0.1] : [0.4, 0.3, 0.2, 0.1];
  const buckets: ExamPoolItem[][] = [[], [], [], []];
  for (const item of unique) {
    const a = progress.answers[item.question.id],
      c = progress.checkpoints[item.question.id];
    const mistake =
      c && (!a || c.at >= a.lastAt)
        ? c.outcome === "incorrect"
        : a?.lastCorrect === false;
    buckets[
      mistake ||
      (progress.examAttempts ?? [])
        .filter(
          (a) =>
            a.concept === item.question.metadata.concept &&
            a.correct === false &&
            !a.assisted,
        )
        .some((a, _, rows) => rows.some((b) => b.at - a.at >= 86400000))
        ? 0
        : a && a.dueAt <= now
          ? 1
          : item.question.metadata.difficulty === "applied" && !a && !c
            ? 3
            : 2
    ].push(item);
  }
  const target = Math.min(
      unique.length,
      Math.max(1, Math.min(50, Math.trunc(count) || 10)),
    ),
    selected: ExamPoolItem[] = [];
  const quota = weights.map((w) => Math.floor(w * target));
  for (let i = 0; quota.reduce((a, b) => a + b, 0) < target; i++)
    quota[i % 4]++;
  for (let i = 0; i < 4; i++) selected.push(...buckets[i].splice(0, quota[i]));
  const leftovers = buckets.flat();
  while (selected.length < target && leftovers.length)
    selected.push(leftovers.shift()!);
  // Balance single/multiple only when the real pool can supply both halves.
  if (
    target === 10 &&
    unique.filter((p) => p.question.type === "single").length >= 5 &&
    unique.filter((p) => p.question.type === "multiple").length >= 5
  ) {
    for (const format of ["single", "multiple"] as const)
      while (selected.filter((p) => p.question.type === format).length < 5) {
        const extra = unique.find(
          (p) =>
            p.question.type === format &&
            !selected.some((s) => s.question.id === p.question.id),
        );
        const replace = selected.findIndex(
          (p) =>
            p.question.type !== format &&
            (!["single", "multiple"].includes(p.question.type) ||
              selected.filter((s) => s.question.type === p.question.type)
                .length > 5),
        );
        if (!extra || replace < 0) break;
        selected[replace] = extra;
      }
  }
  return { items: selected, weights };
}
