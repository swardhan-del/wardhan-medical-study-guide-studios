import { spinalCordPractical } from "../content/spinal-cord-practical.ts";
import type { CheckpointRecord } from "./conceptual-checkpoint.ts";
import { parseRecall, type RecallReviews } from "./recall-schedule.ts";
import { parseExamAttempts } from "./universal-exam.ts";
import type { ExamAttempt, ActiveExam } from "./universal-learning-types.ts";
export type Attempt = {
  attempts: number;
  correct: number;
  lastCorrect: boolean;
  streak: number;
  dueAt: number;
  firstCorrect: boolean | null;
  lastAt: number;
  lastChoice: number | null;
  assisted: boolean;
};
export type LearningProgress = {
  version: 2;
  recall?: RecallReviews;
  examAttempts?: ExamAttempt[];
  activeExam?: ActiveExam;
  lessons: string[];
  answers: Record<string, Attempt>;
  checkpoints: Record<string, CheckpointRecord>;
  practicals: Record<string, { solved: number[]; at: number }>;
  drafts: Record<string, string>;
  visits: string[];
  quizzes: number;
  shares: number;
  oral: string[];
  plan: { start: string; date: string; minutes: number } | null;
  resume: { lesson: string; stage: "learn" | "practice" | "summary"; at: number } | null;
  journey: Record<string, { read: boolean; reviewed: boolean; saved: boolean; at: number }>;
};
export const emptyProgress = (): LearningProgress => ({
  version: 2,
  lessons: [],
  answers: {},
  checkpoints: {},
  practicals: {},
  drafts: {},
  visits: [],
  quizzes: 0,
  shares: 0,
  oral: [],
  plan: null,
  resume: null,
  journey: {},
});
const finiteInt = (value: unknown, max = 1000000) =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= max;
export function parseProgress(
  raw: string | null,
  lessons: string[],
  questions: string[],
  draftIds: string[] = [],
): LearningProgress {
  const clean = emptyProgress();
  if (!raw || raw.length > 5000000) return clean;
  try {
    const value = JSON.parse(raw);
    if (!value || ![1, 2].includes(value.version)) return clean;
    if (value.recall) clean.recall = parseRecall(value.recall, lessons);
    if (value.examAttempts) clean.examAttempts = parseExamAttempts(value.examAttempts, questions);
    const exam=value.activeExam;
    if(exam&&typeof exam.id==="string"&&/^[a-zA-Z0-9-]{1,50}$/.test(exam.id)&&Array.isArray(exam.ids)&&exam.ids.length>0&&exam.ids.length<=50&&new Set(exam.ids).size===exam.ids.length&&exam.ids.every((id:unknown)=>typeof id==="string"&&questions.includes(id))&&finiteInt(exam.started,8640000000000000)&&(exam.deadline===null||finiteInt(exam.deadline,8640000000000000)&&exam.deadline>=exam.started&&exam.deadline-exam.started<=86400000)&&typeof exam.delayed==="boolean"&&typeof exam.finished==="boolean"&&(exam.current===null||exam.ids.includes(exam.current)))clean.activeExam={id:exam.id,ids:[...exam.ids],started:exam.started,deadline:exam.deadline,delayed:exam.delayed,current:exam.current,finished:exam.finished};
    const practical = value.practicals?.[spinalCordPractical.id];
    if (Array.isArray(practical?.solved) && practical.solved.length <= spinalCordPractical.stationCount &&
        practical.solved.every((station: unknown) => finiteInt(station, spinalCordPractical.stationCount - 1)) &&
        finiteInt(practical.at, 8640000000000000)) {
      clean.practicals[spinalCordPractical.id] = { solved: [...new Set<number>(practical.solved)], at: practical.at };
    }
    const resume = value.resume;
    if (resume && lessons.includes(resume.lesson) && ["learn", "practice", "summary"].includes(resume.stage) && finiteInt(resume.at, 8640000000000000)) {
      clean.resume = { lesson: resume.lesson, stage: resume.stage, at: resume.at };
    }
    for (const id of lessons) {
      const entry = value.journey?.[id];
      if (entry && finiteInt(entry.at, 8640000000000000)) {
        clean.journey[id] = { read: entry.read === true, reviewed: entry.reviewed === true, saved: entry.saved === true, at: entry.at };
      }
    }
    for (const key of ["lessons", "oral"] as const) {
      if (Array.isArray(value[key]))
        clean[key] = [
          ...new Set<string>(
            value[key].filter(
              (id: unknown) => typeof id === "string" && lessons.includes(id),
            ),
          ),
        ];
    }
    if (Array.isArray(value.visits))
      clean.visits = [
        ...new Set<string>(
          value.visits.filter(
            (d: unknown) => typeof d === "string" && validDate(d),
          ),
        ),
      ]
        .sort()
        .slice(-366);
    if (finiteInt(value.quizzes)) clean.quizzes = value.quizzes;
    if (finiteInt(value.shares)) clean.shares = value.shares;
    if (
      value.plan &&
      validDate(value.plan.start) &&
      validDate(value.plan.date) &&
      Number.isInteger(value.plan.minutes) &&
      value.plan.minutes >= 10 &&
      value.plan.minutes <= 120
    )
      clean.plan = value.plan;
    for (const id of draftIds) {
      if (typeof value.drafts?.[id] === "string" && value.drafts[id].length <= 5000) clean.drafts[id] = value.drafts[id];
    }
    for (const id of questions) {
      const c = value.checkpoints?.[id];
      if (c && ["correct", "incorrect", "self-review", "unassessed"].includes(c.outcome) && finiteInt(c.at, 8640000000000000) && finiteInt(c.submissions) && c.submissions > 0 && finiteInt(c.misses) && c.misses <= c.submissions && typeof c.concept === "string" && /^[a-z0-9-]{1,160}$/.test(c.concept)) {
        let response: CheckpointRecord["response"] = null;
        if (finiteInt(c.response, 100)) response = c.response;
        else if (Array.isArray(c.response) && c.response.length <= 100 && new Set(c.response).size === c.response.length && c.response.every((n: unknown) => finiteInt(n, 100))) response = c.response;
        else if (c.response && typeof c.response.value === "string" && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(c.response.value.trim()) && c.response.value.length <= 40 && typeof c.response.unit === "string" && c.response.unit.length <= 30 && Number.isFinite(Number(c.response.value))) response = { value: c.response.value.trim(), unit: c.response.unit };
        clean.checkpoints[id] = { outcome: c.outcome, response, at: c.at, submissions: c.submissions, misses: c.misses, concept: c.concept, ...(["review", "explained"].includes(c.selfAssessment) ? { selfAssessment: c.selfAssessment } : {}) };
      }
      const a = value.answers?.[id];
      if (
        a &&
        finiteInt(a.attempts) &&
        a.attempts > 0 &&
        finiteInt(a.correct) &&
        a.correct <= a.attempts &&
        typeof a.lastCorrect === "boolean" &&
        finiteInt(a.streak, 10000) &&
        finiteInt(a.dueAt, 8640000000000000)
      ) {
        clean.answers[id] = {
          attempts: a.attempts,
          correct: a.correct,
          lastCorrect: a.lastCorrect,
          streak: a.streak,
          dueAt: a.dueAt,
          firstCorrect: typeof a.firstCorrect === "boolean" ? a.firstCorrect : (a.attempts === 1 ? a.lastCorrect : null),
          lastAt: finiteInt(a.lastAt, 8640000000000000) ? a.lastAt : 0,
          lastChoice: finiteInt(a.lastChoice, 100) ? a.lastChoice : null,
          assisted: a.assisted === true,
        };
      }
    }
  } catch {
    /* Invalid browser data starts a fresh, usable learning session. */
  }
  return clean;
}
export function gradeAttempt(
  previous: Attempt | undefined,
  correct: boolean,
  now: number,
  choice: number | null = null,
  usedHint = false,
): Attempt {
  // A repeat inside 24 hours may use recently revealed feedback. It never
  // advances a spaced-review streak or delays an already-due correction.
  const assisted = usedHint || !!(previous?.lastAt && (now - previous.lastAt < 86400000 || now < previous.dueAt));
  const streak = !correct ? 0 : assisted ? (previous?.streak ?? 0) : Math.min((previous?.streak ?? 0) + 1, 10000);
  const days = [1, 3, 7, 14, 30][Math.min(Math.max(streak - 1, 0), 4)];
  return {
    attempts: Math.min((previous?.attempts ?? 0) + 1, 1000000),
    correct: Math.min((previous?.correct ?? 0) + Number(correct), 1000000),
    lastCorrect: correct,
    firstCorrect: previous ? previous.firstCorrect : correct,
    lastAt: now,
    lastChoice: choice,
    assisted,
    streak,
    dueAt: !correct ? now : assisted ? (previous?.dueAt ?? now) : now + days * 86400000,
  };
}
export function practiceSummary(ids: string[], answers: Record<string, Attempt>) {
  const attempted = ids.filter((id) => answers[id]);
  return {
    total: ids.length,
    attempted: attempted.length,
    latestCorrect: attempted.filter((id) => answers[id].lastCorrect).length,
    firstCorrect: attempted.filter((id) => answers[id].firstCorrect === true).length,
    firstKnown: attempted.filter((id) => answers[id].firstCorrect !== null).length,
    correctedWithHelp: attempted.filter((id) => answers[id].lastCorrect && answers[id].assisted).length,
  };
}
export function checkpointPracticeSummary(ids: string[], answers: Record<string, Attempt>, checkpoints: Record<string, CheckpointRecord>) {
  const latest = (id: string) => {
    const answer = answers[id], checkpoint = checkpoints[id];
    return checkpoint && (!answer || checkpoint.at >= answer.lastAt) ? checkpoint.outcome : answer ? answer.lastCorrect ? "correct" : "incorrect" : undefined;
  };
  const attempted = ids.filter(id => answers[id] || checkpoints[id]);
  const scored = attempted.filter(id => latest(id) === "correct" || latest(id) === "incorrect");
  return {
    ...practiceSummary(ids, answers),
    attempted: attempted.length,
    scored: scored.length,
    latestCorrect: scored.filter(id => latest(id) === "correct").length,
    modelComparisons: attempted.length - scored.length,
    needsReview: attempted.filter(id => latest(id) === "incorrect" || checkpoints[id]?.selfAssessment === "review").length,
    correctedWithHelp: scored.filter(id => latest(id) === "correct" && answers[id]?.assisted).length,
  };
}
export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}
export function calendarDays(start: string, end: string): number {
  if (!validDate(start) || !validDate(end)) return NaN;
  return Math.round(
    (Date.parse(`${end}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) /
      86400000,
  );
}
export function studyPlan(
  start: string,
  exam: string,
  minutes: number,
  topics: { slug: string; minutes: number }[],
) {
  const days = calendarDays(start, exam);
  if (
    !Number.isFinite(days) ||
    days < 1 ||
    days > 366 ||
    !Number.isInteger(minutes) ||
    minutes < 10 ||
    minutes > 120
  )
    return null;
  const tasks = topics.flatMap((t) => [
    { slug: t.slug, kind: "Learn + quiz", minutes: t.minutes + 5 },
    { slug: t.slug, kind: "Recall without notes", minutes: 5 },
  ]);
  // Cover new topics first; use later days for spaced recall and mixed practice.
  const queue = [
    ...tasks.filter((t) => t.kind === "Learn + quiz"),
    ...tasks.filter((t) => t.kind !== "Learn + quiz"),
  ];
  const sessions: {
    date: string;
    tasks: { slug: string; kind: string; minutes: number }[];
  }[] = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(`${start}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + i);
    let remaining = minutes;
    const assigned: typeof queue = [];
    while (queue.length && remaining > 0) {
      const task = queue[0];
      const allocated = Math.min(task.minutes, remaining);
      assigned.push({ ...task, minutes: allocated });
      remaining -= allocated;
      task.minutes -= allocated;
      if (!task.minutes) queue.shift();
      else break;
    }
    if (!assigned.length)
      assigned.push({
        slug: "",
        kind: "Due questions + weakest topic + oral recall",
        minutes,
      });
    sessions.push({ date: date.toISOString().slice(0, 10), tasks: assigned });
  }
  return {
    sessions,
    unfinishedMinutes: queue.reduce((n, task) => n + task.minutes, 0),
  };
}
export function renalCircuit(afferent: number, efferent: number) {
  if (
    ![afferent, efferent].every((x) => Number.isFinite(x) && x >= 0.5 && x <= 2)
  )
    throw new Error("Resistance outside teaching-model range");
  // Fixed arterial pressure 100 and venous pressure 0, arbitrary normalized units.
  const flow = 2 / (afferent + efferent);
  const pressure = (100 * efferent) / (afferent + efferent);
  return {
    flowPercent: Math.round(flow * 100),
    pressure: Math.round(pressure),
  };
}
export function ventilationModel(relativeVentilation: number) {
  if (
    !Number.isFinite(relativeVentilation) ||
    relativeVentilation < 0.5 ||
    relativeVentilation > 2
  )
    throw new Error("Ventilation outside teaching-model range");
  const co2 = 40 / relativeVentilation;
  return { co2, ph: 6.1 + Math.log10(24 / (0.03 * co2)) };
}
export function wintersRange(bicarbonate: number) {
  const center = 1.5 * bicarbonate + 8;
  return { low: center - 2, high: center + 2 };
}
