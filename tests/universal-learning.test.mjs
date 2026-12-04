import { readFileSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import test from "node:test";
import assert from "node:assert/strict";
import {
  universalLearningModules,
  modulesForStudy,
} from "../src/lib/universal-learning-catalog.ts";
import { adaptiveSubjects } from "../src/lib/system-study.ts";
import { anatomySystems } from "../src/content/anatomy-systems.ts";
import {
  scheduleRecall,
  recallQueue,
  parseRecall,
} from "../src/lib/recall-schedule.ts";
import {
  emptyProgress,
  parseProgress,
  gradeAttempt,
} from "../src/lib/learning-core.ts";
import { mergeProgress } from "../src/lib/progress-transfer.ts";
import {
  allocateExam,
  performanceRange,
  statementDiagnostic,
  parseExamAttempts,
} from "../src/lib/universal-exam.ts";
import { nextSessionQuestion } from "../src/lib/study-session.ts";
import { targetedRecallFor } from "../src/lib/targeted-recall.ts";
const now = 20 * 86400000;
test("every existing subject/body-system pairing adapts canonical cards without invented exam boundaries", () => {
  for (const subject of adaptiveSubjects)
    for (const system of anatomySystems) {
      const modules = modulesForStudy(subject.id, system.id);
      assert(modules.length);
      for (const entry of modules) {
        assert(entry.cards.length);
        assert(entry.illustration, entry.id);
        assert(entry.questions.length);
        assert(entry.sources.length);
        assert(
          Object.values(entry.boundary).filter((v) => v !== null).length === 2,
        );
        assert(
          entry.cards.every((c) => c.answer && c.prompt && c.source.length),
        );
      }
    }
  assert(universalLearningModules.length > 110);
  for (const subject of adaptiveSubjects) {
    const modules = modulesForStudy(subject.id);
    assert.equal(new Set(modules.map((m) => m.id)).size, modules.length);
  }
  assert.deepEqual(modulesForStudy("../../private"), []);
});
test("flashcard ratings create persistent review dates without objective answers; early repetition cannot push reviews back", () => {
  const again = scheduleRecall(undefined, "again", now),
    good = scheduleRecall(undefined, "good", now),
    easy = scheduleRecall(undefined, "easy", now);
  assert.equal(again.dueAt, now + 600000);
  assert.equal(good.dueAt, now + 86400000);
  assert.equal(easy.dueAt, now + 4 * 86400000);
  const early = scheduleRecall(good, "easy", now + 1000);
  assert.equal(early.dueAt, good.dueAt);
  const delayed = scheduleRecall(good, "good", good.dueAt);
  assert.equal(delayed.interval, 2 * 86400000);
  assert.deepEqual(
    recallQueue(["a", "b", "c"], { a: again, b: good }, now + 600001),
    ["a", "c"],
  );
  const p = {
    ...emptyProgress(),
    recall: { "lesson:0": good, "unknown:0": easy },
  };
  const parsed = parseProgress(JSON.stringify(p), ["lesson"], [], []);
  assert.deepEqual(parsed.recall, { "lesson:0": good });
  assert.deepEqual(parsed.answers, {});
  assert.deepEqual(mergeProgress(parsed, parsed), parsed);
  assert.deepEqual(
    parseRecall(
      { "lesson:99": good, "lesson:0": { ...good, dueAt: Infinity } },
      ["lesson"],
    ),
    {},
  );
});
const q = (id, type = "single") => ({
  id,
  type,
  prompt: id,
  mechanism: "A source-based mechanism",
  metadata: {
    concept: id,
    subject: "physiology",
    lesson: "lesson",
    topic: "Topic",
    subtopic: "Subtopic",
    difficulty: "introductory",
    prerequisites: [],
    sources: [],
  },
  ...(type === "multiple"
    ? {
        options: [{ text: "A" }, { text: "B" }, { text: "C" }],
        answers: [0, 2],
      }
    : { options: [{ text: "A" }, { text: "B" }], answer: 0 }),
});
test("remediation selects the matching transfer card instead of the topic's first card", () => {
  const entry = modulesForStudy("biochemistry", "urinary")[0];
  const transfer = entry.questions.find((item) => item.id.endsWith("-transfer"));
  const target = targetedRecallFor(entry, transfer);
  assert.equal(target.cardId, entry.cards[1].id);
  assert.notEqual(target.cardId, entry.cards[0].id);
  assert.equal(target.prompt, transfer.prompt);
  assert.equal(target.answer, transfer.options[transfer.answer].text);
  assert.equal(target.explanation, transfer.mechanism);
});

test("absent, ambiguous or outdated card matches use the exact question model without scheduling an unrelated card", () => {
  const question = q("target");
  const mismatched = { id: "topic:0", prompt: "Other question", answer: "A" };
  const card = { id: "topic:1", prompt: question.prompt, answer: "A" };
  assert.equal(targetedRecallFor({ cards: [mismatched] }, question).cardId, null);
  assert.equal(targetedRecallFor({ cards: [{ ...card, answer: "Outdated answer" }] }, question).cardId, null);
  assert.equal(targetedRecallFor({ cards: [card, { ...card, id: "topic:2" }] }, question).cardId, null);
  assert.equal(targetedRecallFor({ cards: [mismatched, card] }, question).cardId, card.id);
  assert.equal(targetedRecallFor({ cards: [] }, { ...question, answer: 99 }), null);
});

test("question-specific recall preserves multiple-select sets, numeric units and written models", () => {
  const emptyModule = { cards: [] };
  assert.equal(targetedRecallFor(emptyModule, q("m", "multiple")).answer, "A; C");
  assert.equal(targetedRecallFor(emptyModule, { ...q("n"), type: "numeric", answer: 2.4, unit: "mmol/L" }).answer, "2.4 mmol/L");
  for (const type of ["short", "self-review"])
    assert.equal(targetedRecallFor(emptyModule, { ...q(type), type, model: "Compare with this published model" }).answer, "Compare with this published model");
  for (const entry of universalLearningModules)
    for (const question of entry.questions) {
      const target = targetedRecallFor(entry, question);
      assert(target?.answer, question.id);
      assert.equal(target.prompt, question.prompt);
      if (target.cardId)
        assert(entry.cards.some((card) => card.id === target.cardId), question.id);
    }
});

test("allocation never repeats questions, balances real single/multiple banks, and redistributes unavailable categories", () => {
  const pool = Array.from({ length: 18 }, (_, i) => ({
    module: { id: "lesson" },
    question: q("q" + i, i < 7 ? "single" : i < 14 ? "multiple" : "boolean"),
  }));
  const selected = allocateExam(pool, emptyProgress(), now, 10).items;
  assert.equal(selected.length, 10);
  assert.equal(new Set(selected.map((p) => p.question.id)).size, 10);
  assert.equal(selected.filter((p) => p.question.type === "single").length, 5);
  assert.equal(
    selected.filter((p) => p.question.type === "multiple").length,
    5,
  );
  assert.equal(
    allocateExam(pool.slice(0, 2), emptyProgress(), now, 10).items.length,
    2,
  );
  const progress = emptyProgress();
  progress.examAttempts = pool.flatMap((p) =>
    [0, 86400000].map((at) => ({
      question: p.question.id,
      concept: p.question.metadata.concept,
      at,
      correct: false,
      assisted: false,
    })),
  );
  assert.deepEqual(
    allocateExam(pool, progress, now).weights,
    [0.6, 0.2, 0.1, 0.1],
  );
});
test("next question changes to the linked different example after a mistake", () => {
  const questions = [
    { ...q("mechanism"), variants: ["transfer"] },
    q("other"),
    q("transfer"),
  ];
  const result = nextSessionQuestion(
    questions,
    emptyProgress(),
    { mechanism: "incorrect" },
    now,
    "mechanism",
  );
  assert.equal(result.question.id, "transfer");
  assert.equal(
    nextSessionQuestion(
      questions,
      emptyProgress(),
      { mechanism: "correct", other: "correct", transfer: "correct" },
      now,
    ),
    undefined,
  );
  const progress = emptyProgress();
  progress.answers.other = gradeAttempt(undefined, false, now - 1000);
  assert.equal(
    nextSessionQuestion(questions, progress, {}, now).question.id,
    "other",
  );
});
test("exact-set scoring diagnostics distinguish all four statement categories", () => {
  assert.deepEqual(statementDiagnostic(q("m", "multiple"), [0, 1]), {
    selectedCorrect: 1,
    omittedCorrect: 1,
    selectedIncorrect: 1,
    rejectedIncorrect: 0,
  });
  assert.deepEqual(statementDiagnostic(q("m", "multiple"), [0, 2]), {
    selectedCorrect: 2,
    omittedCorrect: 0,
    selectedIncorrect: 0,
    rejectedIncorrect: 1,
  });
});
test("performance requires independent delayed evidence and never certifies mastery; import deduplicates attempt IDs", () => {
  const attempt = {
    id: "attempt-1",
    at: now,
    subject: "physiology",
    module: "lesson",
    question: "q",
    concept: "concept",
    format: "single",
    correct: true,
    assisted: false,
    response: 0,
  };
  assert.equal(performanceRange([attempt]).label, "Insufficient evidence");
  assert.equal(performanceRange([attempt]).confirmedMastery, false);
  assert.equal(
    performanceRange(
      Array.from({ length: 10 }, (_, i) => ({
        ...attempt,
        id: "a" + i,
        at: now + i,
      })),
    ).count,
    1,
  );
  const parsed = parseExamAttempts(
    [attempt, attempt, { ...attempt, id: "x", question: "private" }],
    ["q"],
  );
  assert.deepEqual(parsed, [attempt]);
  const progress = { ...emptyProgress(), examAttempts: parsed };
  assert.deepEqual(mergeProgress(progress, progress).examAttempts, parsed);
});

test("PDF text and math fonts cover every character in the published shared catalog", () => {
  const fonts = ["noto-sans/noto-sans-regular.ttf", "noto-sans-math/noto-sans-math-regular.ttf"].map(p => fontkit.create(readFileSync(new URL("../public/fonts/" + p, import.meta.url))));
  const characters = new Set(Array.from(JSON.stringify(universalLearningModules)).filter(c => c.codePointAt(0) > 31));
  for (const c of characters) assert(fonts.some(f => f.hasGlyphForCodePoint(c.codePointAt(0))), "Missing PDF glyph: U+" + c.codePointAt(0).toString(16));
});
