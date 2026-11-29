import test from "node:test";
import assert from "node:assert/strict";
import { adaptiveRecommendations } from "../src/lib/adaptive-study.ts";
import { adaptiveScopes, activitiesForScope } from "../src/lib/adaptive-catalog.ts";
import { emptyProgress, gradeAttempt } from "../src/lib/learning-core.ts";
import { learningQuestionIds, practiceItems } from "../src/content/practice-registry.ts";
import { checkpointFor } from "../src/lib/checkpoint-adapter.ts";
import { anatomySystems } from "../src/content/anatomy-systems.ts";
const now = 10 * 86400000;
const activity = (id, prerequisites = [], start = false) => ({ id, title: id, href: "/library/" + id, questionIds: [id + "-question"], prerequisites, start });

test("all ten subject tracks and eleven systems reuse nonempty canonical activities", () => {
  assert.equal(adaptiveScopes.length, 21);
  for (const scope of adaptiveScopes) {
    const rows = activitiesForScope(scope.id);
    assert(rows.length > 0, scope.id);
    assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
    for (const row of rows) {
      assert(row.href.startsWith("/") && !row.href.includes("dropbox"));
      assert(row.questionIds.every(id => learningQuestionIds.includes(id)));
      assert.equal(new Set(row.questionIds).size, row.questionIds.length);
      assert(row.prerequisites.every(id => rows.some(candidate => candidate.id === id) && id !== row.id));
    }
  }
  for (const system of anatomySystems) {
    const rows = activitiesForScope("system-" + system.id);
    assert(rows.some(row => row.id === "anatomy-system-" + system.id && row.start));
    assert(rows.some(row => row.id === system.lesson.id));
    assert(rows.every(row => row.id === "anatomy-system-" + system.id || row.id === system.lesson.id));
  }
  assert.deepEqual(activitiesForScope("../../private"), []);
});

test("new learner gets the published introduction; grouping never duplicates a question", () => {
  const rows = [activity("later"), activity("first", [], true)];
  const result = adaptiveRecommendations(rows, emptyProgress(), now);
  assert.equal(result[0].activity.id, "first");
  assert.equal(result[0].reason, "new");
  const progress = emptyProgress();
  progress.lessons = ["first"];
  assert.equal(adaptiveRecommendations(rows, progress, now)[0].reason, "new", "completion is not knowledge evidence");
  for (const scope of adaptiveScopes) {
    const ids = activitiesForScope(scope.id).flatMap(row => row.questionIds);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("a mistake prioritises its available prerequisite while preserving independent new work", () => {
  const rows = [activity("prerequisite"), activity("problem", ["prerequisite"]), activity("fresh")];
  const progress = emptyProgress();
  progress.answers["problem-question"] = gradeAttempt(undefined, false, now - 1000);
  const before = JSON.stringify(progress);
  const result = adaptiveRecommendations(rows, progress, now);
  assert.equal(result[0].reason, "prerequisite");
  assert.equal(result[0].activity.id, "prerequisite");
  assert.equal(result[1].reason, "mistake");
  assert(result.some(row => row.activity.id === "fresh"));
  assert.equal(JSON.stringify(progress), before);
});

test("hints and same-day corrections remain due; future reviews are not repeated", () => {
  const rows = [activity("due"), activity("scheduled")];
  const progress = emptyProgress();
  progress.answers["due-question"] = gradeAttempt(gradeAttempt(undefined, false, now - 2000), true, now - 1000);
  progress.answers["scheduled-question"] = gradeAttempt(undefined, true, now - 1000);
  const result = adaptiveRecommendations(rows, progress, now);
  assert.deepEqual(result.map(row => row.activity.id), ["due"]);
  assert.equal(result[0].reason, "due");
  assert.equal(progress.answers["due-question"].firstCorrect, false);
  assert.equal(progress.answers["due-question"].streak, 0);
});

test("written self-review cannot erase a known objective mistake or establish correctness", () => {
  const progress = emptyProgress(), rows = [activity("written")];
  progress.checkpoints["written-question"] = { outcome: "self-review", response: null, at: now, submissions: 1, misses: 0, concept: "written", selfAssessment: "review" };
  assert.equal(adaptiveRecommendations(rows, progress, now)[0].reason, "mistake");
  progress.checkpoints["written-question"].selfAssessment = "explained";
  assert.equal(adaptiveRecommendations(rows, progress, now).length, 0);
  progress.answers["written-question"] = gradeAttempt(undefined, false, now - 1000);
  assert.equal(adaptiveRecommendations(rows, progress, now)[0].reason, "mistake");
});

test("a long review backlog leaves space for a new activity and does not loop", () => {
  const progress = emptyProgress();
  const rows = Array.from({ length: 12 }, (_, i) => activity("gap-" + i));
  for (const row of rows) progress.answers[row.questionIds[0]] = gradeAttempt(undefined, false, now - 1000);
  rows.push(activity("fresh"));
  const result = adaptiveRecommendations(rows, progress, now, 6);
  assert.equal(result.length, 6);
  assert(result.some(row => row.activity.id === "fresh"));
  assert.equal(new Set(result.map(row => row.activity.id)).size, result.length);
});

test("recommendations retain the original activity context rather than isolate its answer", () => {
  for (const scope of adaptiveScopes) for (const row of activitiesForScope(scope.id)) {
    for (const id of row.questionIds) {
      const item = practiceItems.find(item => item.id === id);
      assert(checkpointFor(item));
      assert.equal(item.href.split("#")[0], row.href, id);
    }
  }
});
