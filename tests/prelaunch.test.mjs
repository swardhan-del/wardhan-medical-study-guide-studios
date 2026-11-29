import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import registry from "../src/content/learning-registry.json" with {type:"json"};
import { questionLessons as decodedQuestionLessons } from "../src/lib/progress-registry.ts";
import {learningLessonIds,learningQuestionIds,learningDraftIds,practiceItems} from "../src/content/practice-registry.ts";
import {parseProgress,emptyProgress,gradeAttempt} from "../src/lib/learning-core.ts";

test("the compact progress registry preserves every existing lesson, question and draft identifier",()=>{
  const questionLessons = Object.fromEntries(practiceItems.filter(item => item.href.startsWith("/library/") || item.href.startsWith("/learn/renal/") || item.href.startsWith("/study/adaptive?")).map(item => [item.id, item.topic]));
  assert.deepEqual(registry.learningLessonIds,learningLessonIds);
  assert.deepEqual(registry.learningQuestionIds,learningQuestionIds);
  assert.deepEqual(registry.learningDraftIds,learningDraftIds);
  assert.equal(registry.questionLessonIndexes.length,learningQuestionIds.length);
  assert(registry.questionLessonIndexes.every(index=>Number.isInteger(index) && index>=-1 && index<learningLessonIds.length));
  assert.deepEqual(decodedQuestionLessons,questionLessons);
  for(const values of [registry.learningLessonIds, registry.learningQuestionIds, registry.learningDraftIds, Object.values(decodedQuestionLessons)])assert(values.every(id=>typeof id==="string"));
  for(const values of [registry.learningLessonIds, registry.learningQuestionIds, registry.learningDraftIds, Object.values(decodedQuestionLessons)])assert(values.every(id=>! /\s/.test(id)&&id.length<150));
});
test("existing saved answers, oral notes and checklist records survive the compact-registry boundary",()=>{
  const lesson=learningLessonIds[0],question="concept-anatomy-foundations",draft="oral-anatomy-foundations";
  const stored={...emptyProgress(),lessons:[lesson],answers:{[question]:gradeAttempt(undefined,true,Date.now(),0)},drafts:{[draft]:"My private explanation","anatomy-foundations-summary-1":"yes"}};
  const parsed=parseProgress(JSON.stringify(stored),registry.learningLessonIds,registry.learningQuestionIds,registry.learningDraftIds);
  assert(parsed.lessons.includes(lesson));assert(parsed.answers[question]);assert.equal(parsed.drafts[draft],"My private explanation");assert.equal(parsed.drafts["anatomy-foundations-summary-1"],"yes");
});
test("progress storage does not import teaching content and pre-launch analytics cannot auto-activate in production",()=>{
  const store=readFileSync(new URL("../src/components/learning-store.ts",import.meta.url),"utf8");
  assert(!store.includes("practice-registry"));assert(store.includes("learning-registry.json"));
  const config=readFileSync(new URL("../next.config.ts",import.meta.url),"utf8");
  assert(!config.includes("NEXT_PUBLIC_LEARNING_ANALYTICS"));
  const pkg=JSON.parse(readFileSync(new URL("../package.json",import.meta.url),"utf8"));
  assert(!pkg.dependencies["@vercel/analytics"]);
});
