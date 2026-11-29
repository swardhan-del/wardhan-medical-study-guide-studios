import { parseProgress, type LearningProgress } from "./learning-core.ts";

export function readTransfer(raw: string, lessons: string[], questions: string[], drafts: string[], resources: string[]) {
  if (raw.length > 5000000) throw new Error("Choose a progress file smaller than 5 MB.");
  let value;
  try { value = JSON.parse(raw); } catch { throw new Error("This file is not valid JSON. Choose a Wardhan progress export."); }
  const wrapped = value?.format === "wardhan-study-export";
  if (wrapped && value.version !== 1) throw new Error("This export version is not supported.");
  const progress = wrapped ? value.progress : value;
  if (!progress || ![1, 2].includes(progress.version) || !Array.isArray(progress.lessons) || !progress.answers || typeof progress.answers !== "object" || Array.isArray(progress.answers)) throw new Error("This is not a recognised Wardhan progress record.");
  const saved: string[] = wrapped && Array.isArray(value.saved) ? [...new Set<string>(value.saved.filter((id: unknown) => typeof id === "string" && resources.includes(id)))].slice(0, 500) : [];
  return { progress: parseProgress(JSON.stringify(progress), lessons, questions, drafts), saved };
}

// Do not add counters from overlapping exports or turn a retry into a new first attempt.
export function mergeProgress(current: LearningProgress, incoming: LearningProgress): LearningProgress {
  const answers = { ...current.answers };
  const journey = { ...current.journey };
  const checkpoints = { ...current.checkpoints };
  const practicals = { ...current.practicals };
  const recall = { ...current.recall };
  for (const [id, entry] of Object.entries(incoming.recall ?? {})) {
    if (!recall[id] || entry.at > recall[id].at) recall[id] = entry;
  }
  for (const [id, entry] of Object.entries(incoming.practicals)) {
    if (!practicals[id] || entry.at > practicals[id].at) practicals[id] = entry;
  }
  for (const [id, record] of Object.entries(incoming.checkpoints)) {
    if (!checkpoints[id] || record.at > checkpoints[id].at) checkpoints[id] = record;
  }
  for (const [id, entry] of Object.entries(incoming.journey)) {
    if (!journey[id] || entry.at > journey[id].at) journey[id] = entry;
  }
  for (const [id, attempt] of Object.entries(incoming.answers)) {
    if (!answers[id] || attempt.lastAt > answers[id].lastAt) answers[id] = attempt;
  }
  return {
    version: 2,
    ...(Object.keys(recall).length ? { recall } : {}),
    ...((current.examAttempts || incoming.examAttempts) ? { examAttempts: [...new Map([...(incoming.examAttempts ?? []), ...(current.examAttempts ?? [])].map(a=>[a.id,a])).values()].sort((a,b)=>a.at-b.at).slice(-2000) } : {}),
    ...((current.activeExam||incoming.activeExam)?{activeExam:!current.activeExam||incoming.activeExam&&incoming.activeExam.started>current.activeExam.started?incoming.activeExam:current.activeExam}:{}),
    lessons: [...new Set([...current.lessons, ...incoming.lessons])],
    oral: [...new Set([...current.oral, ...incoming.oral])],
    visits: [...new Set([...current.visits, ...incoming.visits])].sort().slice(-366),
    answers,
    checkpoints,
    practicals,
    drafts: { ...incoming.drafts, ...current.drafts },
    plan: current.plan ?? incoming.plan,
    quizzes: Math.max(current.quizzes, incoming.quizzes),
    shares: Math.max(current.shares, incoming.shares),
    journey,
    resume: !current.resume || (incoming.resume && incoming.resume.at > current.resume.at) ? incoming.resume : current.resume,
  };
}
