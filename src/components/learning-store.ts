"use client";
import { useSyncExternalStore } from "react";
import registry from "@/content/learning-registry.json" with { type: "json" };
import { questionLessons } from "@/lib/progress-registry";
import { scheduleRecall, type RecallRating } from "@/lib/recall-schedule";
import type { CheckpointDefinition, CheckpointEvaluation, CheckpointResponse } from "@/lib/conceptual-checkpoint";
const { learningLessonIds, learningQuestionIds, learningDraftIds } = registry;
import {
  emptyProgress,
  gradeAttempt,
  localDate,
  parseProgress,
  type LearningProgress,
} from "@/lib/learning-core";
export const learningKey = "wardhan-learning:v1";
const lessonIds = learningLessonIds;
const questionIds = learningQuestionIds;
type Snapshot = { ready: boolean; persistent: boolean; data: LearningProgress };
const server: Snapshot = {
  ready: false,
  persistent: true,
  data: emptyProgress(),
};
let snapshot = server;
let rawCache: string | null | undefined;
const listeners = new Set<() => void>();
function getSnapshot(): Snapshot {
  if (snapshot.ready && !snapshot.persistent) return snapshot;
  try {
    const raw = window.localStorage.getItem(learningKey);
    if (!snapshot.ready || rawCache !== raw) {
      rawCache = raw;
      snapshot = {
        ready: true,
        persistent: true,
        data: parseProgress(raw, lessonIds, questionIds, learningDraftIds),
      };
    }
  } catch {
    if (!snapshot.ready || snapshot.persistent)
      snapshot = { ...snapshot, ready: true, persistent: false };
  }
  return snapshot;
}
function notify() {
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === learningKey || event.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
export function useLearning() {
  return useSyncExternalStore(subscribe, getSnapshot, () => server);
}
export function updateLearning(
  change: (state: LearningProgress) => LearningProgress,
) {
  const data = change(getSnapshot().data);
  const serialized = JSON.stringify(data);
  let persistent = true;
  try {
    window.localStorage.setItem(learningKey, serialized);
    rawCache = serialized;
  } catch {
    persistent = false;
  }
  snapshot = { ready: true, persistent, data };
  notify();
  return persistent;
}
export function recordAnswer(id: string, correct: boolean, choice: number | null = null, usedHint = false) {
  if (!questionIds.includes(id)) return;
  const lesson = questionLessons[id];
  updateLearning((state) => ({
    ...state,
    resume: lesson ? { lesson, stage: "practice", at: Date.now() } : state.resume,
    answers: {
      ...state.answers,
      [id]: gradeAttempt(state.answers[id], correct, Date.now(), choice, usedHint),
    },
  }));
}
export function recordRecall(deck: string, index: number, rating: RecallRating) {
  if (!lessonIds.includes(deck) || !Number.isInteger(index) || index < 0 || index > 63) return false;
  const id = deck + ":" + index;
  return updateLearning(state => ({ ...state, recall: { ...state.recall, [id]: scheduleRecall(state.recall?.[id], rating, Date.now()) } }));
}
export function recordVisit() {
  const today = localDate();
  if (getSnapshot().data.visits.includes(today)) return;
  updateLearning((s) => ({ ...s, visits: [...s.visits, today].slice(-366) }));
}

export function saveDraft(id: string, value: string) {
  if (!learningDraftIds.includes(id)) return false;
  return updateLearning((s) => ({ ...s, drafts: { ...s.drafts, [id]: value.slice(0, 5000) } }));
}

export function rememberLesson(lesson: string, stage?: "learn" | "practice" | "summary") {
  if (!lessonIds.includes(lesson)) return;
  const previous = getSnapshot().data.resume;
  const nextStage = stage ?? (previous?.lesson === lesson ? previous.stage : "learn");
  updateLearning(state => ({ ...state, resume: { lesson, stage: nextStage, at: Date.now() }, journey: { ...state.journey, [lesson]: state.journey[lesson] ?? { read: false, reviewed: false, saved: false, at: Date.now() } } }));
}
export function updateJourney(lesson: string, patch: Partial<LearningProgress["journey"][string]>) {
  if (!lessonIds.includes(lesson)) return;
  return updateLearning(state => ({ ...state, lessons: patch.read === false || patch.reviewed === false ? state.lessons.filter(id => id !== lesson) : state.lessons, journey: { ...state.journey, [lesson]: {
    ...(state.journey[lesson] ?? { read: false, reviewed: false, saved: false }), ...patch, at: Date.now(),
  } } }));
}

export function recordCheckpoint(q: CheckpointDefinition, response: CheckpointResponse, evaluation: CheckpointEvaluation, usedHint = false) {
  if (!questionIds.includes(q.id)) return false;
  const objective = evaluation.outcome === "correct" || evaluation.outcome === "incorrect";
  return updateLearning(state => {
    const previous = state.checkpoints[q.id];
    return { ...state,
      resume: lessonIds.includes(q.metadata.lesson) ? { lesson: q.metadata.lesson, stage: "practice", at: Date.now() } : state.resume,
      answers: objective ? { ...state.answers, [q.id]: gradeAttempt(state.answers[q.id], evaluation.outcome === "correct", Date.now(), typeof response === "number" ? response : null, usedHint) } : state.answers,
      checkpoints: { ...state.checkpoints, [q.id]: { outcome: evaluation.outcome, response: typeof response === "string" ? null : response, at: Date.now(), submissions: Math.min((previous?.submissions ?? 0) + 1, 1000000), misses: Math.min((previous?.misses ?? 0) + Number(evaluation.outcome === "incorrect"), 1000000), concept: q.metadata.concept } },
    };
  });
}
export function assessCheckpoint(id: string, selfAssessment: "review" | "explained") {
  updateLearning(state => state.checkpoints[id] ? { ...state, checkpoints: { ...state.checkpoints, [id]: { ...state.checkpoints[id], selfAssessment, at: Date.now() } } } : state);
}
