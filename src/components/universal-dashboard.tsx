"use client";
import { CourseObjectiveMap } from "./course-objective-map";
import Link from "next/link";
import { useLearning } from "./learning-store";
import { performanceRange } from "@/lib/universal-exam";
import type { UniversalLearningModule } from "@/lib/universal-learning-types";
import styles from "./universal-learning.module.css";
export function UniversalDashboard({
  modules,
  system,
}: {
  modules: UniversalLearningModule[];
  system?: string;
}) {
  const { ready, data } = useLearning();
  if (!ready) return <p role="status">Loading your local learning evidence…</p>;
  const questions = [
      ...new Set(modules.flatMap((m) => m.questions.map((q) => q.id))),
    ],
    cardIds = new Set(modules.flatMap((m) => m.cards.map((c) => c.id)));
  const reviews = Object.entries(data.recall ?? {}).filter(([id]) =>
      cardIds.has(id),
    ),
    attempts = (data.examAttempts ?? []).filter(
      (a) =>
        questions.includes(a.question) &&
        modules.some((m) => m.subject === a.subject),
    );
  const scored = attempts.filter((a) => a.correct !== null),
    recent = scored.slice(-20),
    known = reviews.filter(
      ([, r]) => r.rating === "good" || r.rating === "easy",
    ),
    missed = reviews.filter(
      ([, r]) => r.rating === "again" || r.rating === "hard",
    );
  const attempted = questions.filter(
    (id) => data.answers[id] || data.checkpoints[id],
  ).length;
  const accuracy = (rows: typeof scored) =>
    rows.length
      ? Math.round((rows.filter((a) => a.correct).length / rows.length) * 100) +
        "%"
      : "No evidence";
  const concepts = [...new Set(attempts.map((a) => a.concept))];
  const curve = recent.map((_, i) => ({
    x: 35 + (i * 520) / Math.max(1, recent.length - 1),
    y:
      155 -
      (recent.slice(0, i + 1).filter((a) => a.correct).length / (i + 1)) * 130,
  }));
  return (
    <section aria-labelledby="universal-performance-title">
      <h2 id="universal-performance-title">Your learning evidence</h2>
      <p>
        Private in this browser. These figures cover the available questions and
        cards, not completion of an entire academic syllabus.
      </p>
      <p><Link href="/study#subject-strengths" prefetch={false}>Compare strengths and weaknesses across subjects</Link></p>
      <ul>
        <li>
          {attempted} of {questions.length} available questions attempted (
          {questions.length
            ? Math.round((attempted / questions.length) * 100)
            : 0}
          %).
        </li>
        <li>
          {reviews.length} of {cardIds.size} flashcards reviewed: {known.length}{" "}
          self-rated known, {missed.length} requiring revision.
        </li>
        <li>
          {scored.length} objective examination responses:{" "}
          {scored.filter((a) => a.correct).length} correct,{" "}
          {scored.filter((a) => !a.correct).length} incorrect.
        </li>
        <li>
          Recorded examination accuracy: {accuracy(scored)}. Recent 20
          responses: {accuracy(recent)}.
        </li>
        <li>
          {scored.filter((a) => a.assisted).length} assisted/same-day responses,
          separated from independent evidence.
        </li>
      </ul>
      <h3>Accuracy by question format</h3>
      <ul>
        {[...new Set(scored.map((a) => a.format))].map((format) => (
          <li key={format}>
            {format}: {accuracy(scored.filter((a) => a.format === format))}
          </li>
        ))}
      </ul>
      <p>
        Multiple-select accuracy uses the exact answer set. Statement
        diagnostics are separate, with no institutional partial-credit formula
        assumed.
      </p>
      {scored.some((a) => a.statements) && (
        <ul>
          {[
            "selectedCorrect",
            "omittedCorrect",
            "selectedIncorrect",
            "rejectedIncorrect",
          ].map((key) => (
            <li key={key}>
              {key.replace(/([A-Z])/g, " $1")}:{" "}
              {scored.reduce(
                (sum, a) =>
                  sum +
                  (a.statements?.[
                    key as keyof NonNullable<typeof a.statements>
                  ] ?? 0),
                0,
              )}
            </li>
          ))}
        </ul>
      )}
      <CourseObjectiveMap subject={modules[0]?.subject ?? ""} modules={modules} attempts={attempts} />
      <h3>Concept evidence and revision</h3>
      {concepts.length ? (
        <div
          className={styles.table}
          tabIndex={0}
          role="region"
          aria-label="Concept performance"
        >
          <table className={styles.score}>
            <thead>
              <tr>
                <th scope="col">Concept</th>
                <th scope="col">Independent evidence</th>
                <th scope="col">Provisional range</th>
              </tr>
            </thead>
            <tbody>
              {concepts.map((concept) => {
                const range = performanceRange(
                  attempts.filter((a) => a.concept === concept),
                );
                return (
                  <tr key={concept}>
                    <th scope="row">{concept.replaceAll("-", " ")}</th>
                    <td>
                      {range.count} checks over {range.days} days
                      {range.accuracy !== null
                        ? " · " + Math.round(range.accuracy) + "%"
                        : ""}
                    </td>
                    <td>{range.label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p>
          No examination attempt history yet. Existing saved lesson answers
          remain intact; their past individual attempts are not reconstructed or
          invented.
        </p>
      )}
      <p>
        Ranges are configurable educational labels. At least five independent
        checks across two days are needed even to display a range; no label
        confirms mastery or predicts passing. Long-term trend and retention
        classifications await sufficient delayed evidence.
      </p>
      <h3>Recent objective answers</h3>
      {recent.length ? (
        <>
          <svg
            viewBox="0 0 590 190"
            role="img"
            aria-label="Running accuracy across the recorded recent responses; the exact answers are listed below."
            style={{ width: "100%", background: "#fff", color: "#173c3a" }}
          >
            <path d="M35 20V155H565" fill="none" stroke="#333" />
            <text x={0} y={25} fill="#173c3a" fontSize={12}>
              100%
            </text>
            <text x={12} y={158} fill="#173c3a" fontSize={12}>
              0%
            </text>
            <text x={180} y={180} fill="#173c3a" fontSize={12}>
              Recorded response order
            </text>
            <polyline
              points={curve.map((p) => p.x + "," + p.y).join(" ")}
              fill="none"
              stroke="#286b61"
              strokeWidth={3}
            />
            {curve.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={4} fill="#173c3a" />
            ))}
          </svg>
          <ol>
            {recent.map((a, i) => (
              <li key={a.id}>
                {i + 1}. {a.correct ? "Correct" : "Needs revision"}
                {a.assisted ? " (assisted/same-day)" : ""}
                <meter
                  min={0}
                  max={1}
                  value={a.correct ? 1 : 0}
                  aria-label={`Response ${i + 1}: ${a.correct ? "correct" : "incorrect"}`}
                />
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p>Complete an adaptive round to build a real response history.</p>
      )}
      <h3>Scheduled flashcard reviews</h3>
      {reviews.length ? (
        <ul>
          {[...reviews]
            .sort((a, b) => a[1].dueAt - b[1].dueAt)
            .slice(0, 20)
            .map(([id, r]) => {
              const entry = modules.find((m) =>
                m.cards.some((c) => c.id === id),
              )!;
              return (
                <li key={id}>
                  {/* Document navigation also resets concealment when reopening
                      the same card URL after visiting the dashboard tab. */}
                  <a
                    href={"/study/session?" + new URLSearchParams({
                      scope: entry.subject,
                      ...(system ? { system } : {}),
                      module: entry.id,
                      card: id,
                      mode: "flashcards",
                    })}
                  >
                    {entry.cards.find((c) => c.id === id)!.title}
                  </a>{" "}
                  — {new Date(r.dueAt).toLocaleString()}
                </li>
              );
            })}
        </ul>
      ) : (
        <p>Your review schedule appears after you rate a flashcard.</p>
      )}
      <p>
        <Link href="/study#progress-transfer">
          Export or import your private learning records
        </Link>
      </p>
    </section>
  );
}
