"use client";
import { useEffect, useId, useRef, useState } from "react";
import type {
  UniversalLearningModule,
  ActiveExam,
} from "@/lib/universal-learning-types";
import type {
  CheckpointEvaluation,
  CheckpointResponse,
  CheckpointDefinition,
} from "@/lib/conceptual-checkpoint";
import { evaluateCheckpoint } from "@/lib/conceptual-checkpoint";
import { allocateExam, examAttempt } from "@/lib/universal-exam";
import { nextSessionQuestion } from "@/lib/study-session";
import { targetedRecallFor } from "@/lib/targeted-recall";
import { scheduleRecall } from "@/lib/recall-schedule";
import { useLearning, updateLearning } from "./learning-store";
import {
  ConceptualCheckpoint,
  CheckpointFeedback,
} from "./conceptual-checkpoint";
import { UniversalIllustration } from "./universal-illustration";
import styles from "./universal-learning.module.css";

function TargetedRecallPanel({
  module,
  question,
  now,
  inReview = false,
}: {
  module: UniversalLearningModule;
  question: CheckpointDefinition;
  now: number;
  inReview?: boolean;
}) {
  const target = targetedRecallFor(module, question);
  const [revealed, setRevealed] = useState(false);
  const id = useId();
  const { data, persistent } = useLearning();
  const review = target?.cardId ? data.recall?.[target.cardId] : undefined;
  const scheduled = !!review && review.rating === "again" && review.dueAt > now;
  const Heading = inReview ? "h5" : "h3";
  if (!target) return null;

  function schedule() {
    const cardId = target?.cardId;
    if (!cardId) return;
    const at = Date.now();
    updateLearning((state) => {
      const previous = state.recall?.[cardId];
      if (previous?.rating === "again" && previous.dueAt > at) return state;
      return {
        ...state,
        recall: {
          ...state.recall,
          [cardId]: scheduleRecall(previous, "again", at),
        },
      };
    });
  }

  return (
    <section
      className="study-panel"
      aria-labelledby={id + "-title"}
      data-remediation-question={question.id}
      data-remediation-card={target.cardId ?? undefined}
    >
      <Heading id={id + "-title"}>
        {inReview
          ? "Revisit this missed concept"
          : "Targeted recall before another question"}
      </Heading>
      <p>{target.prompt}</p>
      <button
        className="button button-secondary"
        aria-expanded={revealed}
        aria-controls={id + "-answer"}
        onClick={() => setRevealed(!revealed)}
      >
        {revealed ? "Hide recall answer" : "Reveal recall answer"}
      </button>
      <div id={id + "-answer"} hidden={!revealed}>
        <p>{target.answer}</p>
        <p>{target.explanation}</p>
        {revealed && (
          <>
            <p className="muted-note">Visual context from this lesson</p>
            <UniversalIllustration illustration={module.illustration} />
          </>
        )}
      </div>
      {target.cardId && (
        <div className="action-row">
          <button
            className="button button-secondary"
            onClick={schedule}
            disabled={scheduled}
          >
            Review this card in 10 minutes
          </button>
          {scheduled && (
            <p role="status">
              {persistent
                ? "Card scheduled in this browser."
                : "Card scheduled for this visit; browser storage is unavailable."}
            </p>
          )}
        </div>
      )}
      <p>
        Explain the relationship without looking, then compare with the model
        and lesson visual. Reading or scheduling this card does not add a
        correct answer.
      </p>
      {!inReview && (
        <a href={module.href}>Full illustrated teaching and sources</a>
      )}
    </section>
  );
}

export function UniversalExamination({
  modules,
}: {
  modules: UniversalLearningModule[];
}) {
  const { ready, persistent, data } = useLearning();
  const [count, setCount] = useState(10),
    [minutes, setMinutes] = useState(0),
    [delayed, setDelayed] = useState(false),
    [format, setFormat] = useState("all"),
    [difficulty, setDifficulty] = useState("all");
  const [session, setSession] = useState<ActiveExam | null>(null),
    [current, setCurrent] = useState<string | null>(null),
    [finished, setFinished] = useState(false),
    [now, setNow] = useState(0),
    [hint, setHint] = useState(false);
  const restored = useRef(false);
  const region = useRef<HTMLElement>(null);
  const pool = modules.flatMap((module) =>
    module.questions.map((question) => ({ module, question })),
  );
  const filtered = pool.filter(
    (p) =>
      (format === "all"
        ? p.question.type !== "self-review"
        : p.question.type === format) &&
      (difficulty === "all" || p.question.metadata.difficulty === difficulty),
  );
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    const saved = data.activeExam;
    if (
      saved &&
      saved.ids.every((id) => pool.some((p) => p.question.id === id))
    )
      queueMicrotask(() => {
        setSession(saved);
        setCurrent(saved.current);
        setFinished(saved.finished);
      });
  }, [ready, data.activeExam, pool]);
  const attempts = session
    ? (data.examAttempts ?? []).filter((a) => a.id.startsWith(session.id + "-"))
    : [];
  const active = pool.find((p) => p.question.id === current);
  const submitted = active
    ? attempts.find((a) => a.question === active.question.id)
    : undefined;
  const expired = !!session?.deadline && now >= session.deadline;
  const done = finished || expired;
  const outcomes = Object.fromEntries(
    attempts.map((a) => [
      a.question,
      a.correct === true
        ? ("correct" as const)
        : a.correct === false
          ? ("incorrect" as const)
          : ("unassessed" as const),
    ]),
  );
  function start() {
    const selection = allocateExam(filtered, data, now, count);
    const s: ActiveExam = {
      id: crypto.randomUUID(),
      ids: selection.items.map((p) => p.question.id),
      started: now,
      deadline: minutes ? now + minutes * 60000 : null,
      delayed,
      current: selection.items[0]?.question.id ?? null,
      finished: !selection.items.length,
    };
    setSession(s);
    setCurrent(s.current);
    setFinished(s.finished);
    setHint(false);
    updateLearning((state) => ({ ...state, activeExam: s }));
  }
  function complete(
    result: CheckpointEvaluation,
    response: CheckpointResponse,
  ) {
    if (!session || !active || expired) return;
    const index = session.ids.indexOf(active.question.id),
      id = session.id + "-" + index;
    const cardSeen = Object.entries(data.recall ?? {}).some(
      ([id, r]) =>
        id.startsWith(active.module.id + ":") && now - r.at < 86400000,
    );
    const attempt = examAttempt(
      id,
      active.module,
      active.question,
      response,
      result,
      now,
      hint ||
        cardSeen ||
        (!!data.answers[active.question.id] &&
          now - data.answers[active.question.id].lastAt < 86400000),
    );
    updateLearning((state) =>
      state.examAttempts?.some((a) => a.id === id)
        ? state
        : {
            ...state,
            examAttempts: [...(state.examAttempts ?? []), attempt].slice(-2000),
          },
    );
  }
  function finish() {
    setFinished(true);
    if (session)
      updateLearning((state) => ({
        ...state,
        activeExam: { ...session, current, finished: true },
      }));
  }
  function next() {
    if (!session) return;
    const available = pool.filter((p) => session.ids.includes(p.question.id));
    const written = available.every((p) => p.question.type === "self-review");
    const choice = written
      ? available.find((p) => !outcomes[p.question.id])
      : nextSessionQuestion(
          available.map((p) => p.question),
          data,
          outcomes,
          now,
          current ?? undefined,
        );
    const nextId = choice?.question.id ?? null;
    setCurrent(nextId);
    setFinished(!choice);
    setHint(false);
    updateLearning((state) => ({
      ...state,
      activeExam: { ...session, current: nextId, finished: !choice },
    }));
    requestAnimationFrame(() =>
      region.current?.scrollIntoView({ block: "start" }),
    );
  }
  const scored = attempts.filter((a) => a.correct !== null);
  return (
    <section ref={region} aria-labelledby="universal-exam-title">
      <h2 id="universal-exam-title">Adaptive examination</h2>
      <p>
        Answer here without opening another activity. The next question responds
        to saved gaps, due retrieval and the answer you just gave. Context and
        visual models stay beside the question.
      </p>
      {!session ? (
        <>
          <div className={styles.controls}>
            <label>
              Question count
              <input
                type="number"
                min={1}
                max={50}
                value={count}
                onChange={(e) =>
                  setCount(
                    Math.max(1, Math.min(50, Number(e.target.value) || 10)),
                  )
                }
              />
            </label>
            <label>
              Question format
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
              >
                <option value="all">All available formats</option>
                {[...new Set(pool.map((p) => p.question.type))].map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Difficulty
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="all">Mixed</option>
                <option value="introductory">Introductory</option>
                <option value="applied">Applied</option>
              </select>
            </label>
            <label>
              Time limit
              <select
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
              >
                <option value={0}>Untimed</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={20}>20 minutes</option>
              </select>
            </label>
            <label>
              Feedback
              <select
                value={delayed ? "delayed" : "immediate"}
                onChange={(e) => setDelayed(e.target.value === "delayed")}
              >
                <option value="immediate">After each answer</option>
                <option value="delayed">At the end</option>
              </select>
            </label>
          </div>
          <p>
            {filtered.length} distinct published questions match. A round uses
            each question once; an undersized bank produces a shorter round. A
            five single/five multiple mix is used only when the real bank
            supports it.
          </p>
          <p className="muted-note">
            Starting allocation: 40% weaknesses, 30% delayed retrieval, 20%
            wider coverage, 10% unfamiliar applications. Empty categories
            redistribute to available questions; a high weakness burden
            increases review to 60%. This is a practice algorithm, not a
            university examination or grading formula.
          </p>
          <button
            className="button button-primary"
            disabled={!ready || !filtered.length}
            onClick={start}
          >
            Start adaptive round
          </button>
        </>
      ) : (
        <>
          <p role="status">
            {attempts.length} of {session.ids.length} questions submitted
            {session.deadline
              ? " · " +
                Math.max(0, Math.ceil((session.deadline - now) / 1000)) +
                " seconds remaining"
              : " · untimed"}
            .{" "}
            {persistent
              ? "Attempts saved in this browser."
              : "Storage unavailable: export before leaving."}
          </p>
          {done ? (
            <>
              <h3>
                {expired ? "Time limit reached" : "Your examination review"}
              </h3>
              <p>
                {scored.filter((a) => a.correct).length} correct of{" "}
                {scored.length} objectively checked responses;{" "}
                {attempts.length - scored.length} unassessed.{" "}
                {session.ids.length - attempts.length} unanswered.
              </p>
              <p>
                Assisted or same-day repeats are kept separate from independent
                evidence. No pass probability or official examination grade is
                inferred.
              </p>
              {attempts.map((a) => {
                const item = pool.find((p) => p.question.id === a.question);
                if (!item) return null;
                const evaluation =
                  a.response === null
                    ? null
                    : evaluateCheckpoint(item.question, a.response);
                return (
                  <section key={a.id} className="study-panel">
                    <h4>{item.question.prompt}</h4>
                    <p>
                      {a.correct === true
                        ? "Correct"
                        : a.correct === false
                          ? "Needs revision"
                          : "Unassessed"}
                      {a.assisted ? " · assisted/same-day practice" : ""}
                    </p>
                    {evaluation && (
                      <CheckpointFeedback
                        question={item.question}
                        evaluation={evaluation}
                      />
                    )}
                    {a.correct === false && (
                      <TargetedRecallPanel
                        module={item.module}
                        question={item.question}
                        now={now}
                        inReview
                      />
                    )}
                    <a href={item.module.href}>Full teaching and sources</a>
                  </section>
                );
              })}
              <button
                className="button button-secondary"
                onClick={() => {
                  setSession(null);
                  setFinished(false);
                  updateLearning((state) => ({
                    ...state,
                    activeExam: undefined,
                  }));
                }}
              >
                Configure another round
              </button>
            </>
          ) : active ? (
            <>
              <p className="eyebrow">
                {active.module.title} ·{" "}
                {!session.delayed && submitted?.correct === false
                  ? "Review the relationship before the next example"
                  : "Attempt without reading the answer"}
              </p>
              <UniversalIllustration
                illustration={active.module.illustration}
                labelled={
                  active.module.illustration?.kind !== "anatomy" ||
                  (!!submitted && !session.delayed)
                }
              />
              {submitted ? (
                <div className="study-panel">
                  <p role="status">Response already saved for this round.</p>
                  {!session.delayed &&
                    (submitted.response !== null ? (
                      (() => {
                        const result = evaluateCheckpoint(
                          active.question,
                          submitted.response!,
                        );
                        return result ? (
                          <CheckpointFeedback
                            question={active.question}
                            evaluation={result}
                          />
                        ) : null;
                      })()
                    ) : "model" in active.question ? (
                      <p>
                        Model explanation (your written response was not
                        stored): {active.question.model}
                      </p>
                    ) : null)}
                </div>
              ) : (
                <ConceptualCheckpoint
                  key={session.id + active.question.id}
                  idPrefix="session-"
                  question={active.question}
                  freshAttempt
                  allowRetry={false}
                  hideFeedback={session.delayed}
                  usedHint={
                    hint ||
                    Object.entries(data.recall ?? {}).some(
                      ([id, r]) =>
                        id.startsWith(active.module.id + ":") &&
                        now - r.at < 86400000,
                    )
                  }
                  onComplete={complete}
                />
              )}
              {!session.delayed && submitted?.correct === false && (
                <TargetedRecallPanel
                  key={session.id + active.question.id}
                  module={active.module}
                  question={active.question}
                  now={now}
                />
              )}
              <details
                onToggle={(e) => {
                  if (e.currentTarget.open) setHint(true);
                }}
              >
                <summary>
                  Review the teaching first (marks this attempt assisted)
                </summary>
                <p>{active.module.context}</p>
                {active.module.cards.map((c) => (
                  <section key={c.id}>
                    <h4>{c.title}</h4>
                    <p>{c.answer}</p>
                  </section>
                ))}
                <a href={active.module.href}>
                  Open the full original visual context and sources
                </a>
              </details>
              <div className="action-row">
                <button
                  className="button button-primary"
                  disabled={!submitted}
                  onClick={next}
                >
                  Continue to the next question
                </button>
                <button className="button button-secondary" onClick={finish}>
                  Finish and review
                </button>
              </div>
            </>
          ) : (
            <p>No questions remain in this round.</p>
          )}
        </>
      )}
      <p className="muted-note">
        The round, time limit, position and submitted attempt records survive
        refresh in this browser and are included in progress export. Published
        content still awaits independent subject-specialist review.
      </p>
    </section>
  );
}
