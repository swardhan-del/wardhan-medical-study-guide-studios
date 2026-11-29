import { readFileSync, writeFileSync } from "node:fs";
import { learningLessonIds, learningQuestionIds, learningDraftIds, practiceItems } from "../src/content/practice-registry.ts";
const path = new URL("../src/content/learning-registry.json", import.meta.url);
const questionLessons = Object.fromEntries(practiceItems.filter(item => item.href.startsWith("/library/") || item.href.startsWith("/learn/renal/") || item.href.startsWith("/study/adaptive?")).map(item => [item.id, item.topic]));
// Keep each question/lesson identity once; contexts refer to the unchanged lesson array.
const lessonIndexes = new Map(learningLessonIds.map((id, index) => [id, index]));
const questionLessonIndexes = learningQuestionIds.map(id => {
  const lesson = questionLessons[id];
  if (!lesson) return -1;
  const index = lessonIndexes.get(lesson);
  if (index === undefined) throw new Error("Missing progress context: " + lesson);
  return index;
});
const value = JSON.stringify({learningLessonIds,learningQuestionIds,learningDraftIds,questionLessonIndexes},null,2)+"\n";
if(process.argv.includes("--check")) {
  if(readFileSync(path,"utf8")!==value)throw new Error("Learning registry is stale: run node scripts/build-learning-registry.mjs.");
} else writeFileSync(path,value);
console.log("Progress identifiers verified without shipping lesson text or answer explanations.");
