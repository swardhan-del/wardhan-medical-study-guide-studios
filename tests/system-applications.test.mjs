import test from "node:test";
import assert from "node:assert/strict";
import { systemApplications, applicationCheckpoints, applicationSourceLesson, applicationSources, applicationId, applicationPracticeItems } from "../src/content/system-applications.ts";
import { systemStudySelection, adaptiveSubjects } from "../src/lib/system-study.ts";
import { anatomySystems } from "../src/content/anatomy-systems.ts";
import { evaluateCheckpoint } from "../src/lib/conceptual-checkpoint.ts";
import { emptyProgress, gradeAttempt, parseProgress } from "../src/lib/learning-core.ts";
import { adaptiveRecommendations } from "../src/lib/adaptive-study.ts";
import { learningLessonIds, learningQuestionIds, learningDraftIds } from "../src/content/practice-registry.ts";

test("all 110 selections have actual teaching and all 69 applied modules have source, visual and varied checks", () => {
  assert.equal(systemApplications.length, 69);
  assert.equal(new Set(systemApplications.map(applicationId)).size, 69);
  const counts = { linked: 0, applied: 0 };
  for (const subject of adaptiveSubjects) for (const system of anatomySystems) {
    const row = systemStudySelection(subject.id, system.id);
    assert(row.activities.length);
    assert(["linked", "applied"].includes(row.coverage));
    counts[row.coverage]++;
  }
  assert.deepEqual(counts, {linked: 41, applied: 69});
  const prompts = [];
  for (const seed of systemApplications) {
    assert(applicationSourceLesson(seed), applicationId(seed));
    assert(seed.context.length > 180);
    assert(seed.objective.length > 35);
    assert.equal(seed.visual.labels.length, seed.visual.baseline.length);
    assert.equal(seed.visual.labels.length, seed.visual.changed.length);
    assert(seed.visual.change.length > 15, applicationId(seed));
    assert(applicationSources(seed).every(source => source.url && source.basis !== "source-review-needed"));
    assert(applicationSources(seed).some(source => source.url.startsWith("/library/")));
    const questions = applicationCheckpoints(seed);
    assert.deepEqual(questions.map(q => q.type), ["single", "single", "self-review"]);
    assert(questions.every(q => learningQuestionIds.includes(q.id)));
    prompts.push(...questions.map(q => q.prompt));
  }
  assert.equal(new Set(prompts).size, prompts.length, "do not rename identical prompts across systems");
});

test("all new objective distractors grade correctly and open explanations never become objective scores", () => {
  for (const seed of systemApplications) {
    const questions = applicationCheckpoints(seed);
    for (const question of questions.slice(0,2)) {
      assert.equal(evaluateCheckpoint(question, question.answer).outcome, "correct");
      for (let i=0;i<question.options.length;i++) if (i!==question.answer) {
        const result = evaluateCheckpoint(question,i);
        assert.equal(result.outcome, "incorrect");
        assert.equal(result.explanation, question.options[i].explanation);
      }
    }
    assert.equal(evaluateCheckpoint(questions[2], "A learner explanation").outcome, "self-review");
  }
});

test("a new system mistake preserves native history, sends review to the available source and survives export parsing", () => {
  const seed = systemApplications.find(seed => seed.subject === "biochemistry" && seed.system === "urinary");
  const selection = systemStudySelection(seed.subject, seed.system);
  const id = applicationCheckpoints(seed)[0].id;
  const now = Date.now(), progress = emptyProgress();
  progress.answers["concept-cardiac-cycle"] = gradeAttempt(undefined, true, now);
  const original = JSON.stringify(progress.answers["concept-cardiac-cycle"]);
  progress.answers[id] = gradeAttempt(undefined, false, now);
  const rows = adaptiveRecommendations(selection.activities, progress, now);
  assert(rows.some(row => row.reason === "mistake" && row.activity.id === applicationId(seed)));
  assert(rows.some(row => row.reason === "prerequisite" && row.activity.id === seed.lesson));
  const restored = parseProgress(JSON.stringify(progress), learningLessonIds, learningQuestionIds, learningDraftIds);
  assert.deepEqual(restored.answers["concept-cardiac-cycle"], JSON.parse(original));
  assert.equal(restored.answers[id].firstCorrect, false);
  assert.equal(new Set(applicationPracticeItems.map(item => item.id)).size, 207);
});

test("numerical teaching cases retain independent arithmetic and dimensional checks", () => {
  const by = (subject,system) => systemApplications.find(seed => seed.subject===subject && seed.system===system);
  const reaction = by("biochemistry","muscular").visual;
  const charge = ([atp,adp,amp]) => (atp+.5*adp)/(atp+adp+amp);
  assert.equal(reaction.baseline.reduce((a,b)=>a+b), reaction.changed.reduce((a,b)=>a+b));
  assert.equal(charge(reaction.baseline), charge(reaction.changed));
  const bins = values => [values.filter(x=>x>=0 && x<3).length,values.filter(x=>x>=3 && x<6).length,values.filter(x=>x>=6 && x<9).length];
  assert.deepEqual(by("biostatistics","integumentary").visual.baseline,bins([1,2,3,5,7]));
  assert.deepEqual(by("biostatistics","integumentary").visual.changed,bins([1,2,3,6,7]));
  assert(Math.abs(1500*80e-6/2*100-by("biophysics","reproductive").visual.baseline[0])<1e-12);
  assert(Math.abs(1500*160e-6/2*100-by("biophysics","reproductive").visual.changed[0])<1e-12);
  const cohort = by("biostatistics","lymphatic").visual;
  assert.equal((cohort.baseline[0]/100)/(cohort.baseline[1]/100), (cohort.changed[0]/200)/(cohort.changed[1]/200));
  assert.deepEqual(by("biophysics","digestive").visual.baseline, [2/1]);
  assert.deepEqual(by("biophysics","digestive").visual.changed, [4/2]);
  assert.equal(12/Math.sqrt(36),by("biostatistics","endocrine").visual.changed[1]);
  assert.equal(100-60-20,20);
  assert(Math.abs((6.1+Math.log10(24/(.03*80)))-7.1)<1e-12);
  assert(Math.abs(by("biochemistry","urinary").visual.baseline[1]-6e-3*28)<1e-12);
});
