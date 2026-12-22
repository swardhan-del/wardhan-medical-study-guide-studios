"use client";

import { useLearning } from "./learning-store";
import { summarizeSubjectEvidence, type SubjectEvidenceScope } from "@/lib/subject-evidence";
import styles from "./universal-learning.module.css";

export function CrossSubjectEvidence({ scopes }: { scopes: SubjectEvidenceScope[] }) {
  const { ready, data } = useLearning();
  const rows = ready ? summarizeSubjectEvidence(scopes, data) : [];
  const strengths = rows.flatMap(row => row.strengths.map(topic => ({ ...topic, subject: row.title })));
  const weaknesses = rows.flatMap(row => row.weaknesses.map(topic => ({ ...topic, subject: row.title })));
  return <section className="study-panel" id="subject-strengths" aria-labelledby="subject-strengths-title">
    <h2 id="subject-strengths-title">Strengths and weaknesses across subjects</h2>
    <p>Your saved evidence stays private in this browser. Each subject covers its available
      practice; the question pools differ in size and difficulty.</p>
    {!ready ? <p role="status">Loading your subject evidence…</p> : <>
      <p id="subject-table-help">On a narrow screen, scroll the table sideways or focus it
        and use the left and right arrow keys.</p>
      <div className={styles.table} tabIndex={0} role="region" aria-label="Evidence across subjects"
        aria-describedby="subject-table-help" onKeyDown={event => {
          if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey ||
              !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          event.currentTarget.scrollLeft += (event.key === "ArrowRight" ? 1 : -1) *
            event.currentTarget.clientWidth * 0.8;
        }}>
        <table className={`${styles.score} ${styles.evidenceTable}`}>
          <caption>Available practice and independent examination evidence</caption>
          <thead><tr>
            <th scope="col">Subject</th><th scope="col">Questions attempted</th>
            <th scope="col">Independent checks</th><th scope="col">Accuracy</th>
            <th scope="col">Provisional range</th>
          </tr></thead>
          <tbody>{rows.map(row => <tr key={row.id} data-subject-evidence={row.id}>
            <th scope="row"><a href={"/study/session?" + new URLSearchParams({ scope: row.id, mode: "dashboard" })}>{row.title}</a></th>
            <td>{row.attempted} / {row.available}</td>
            <td>{row.range.count} over {row.range.days} days</td>
            <td>{row.range.accuracy === null ? "No evidence" : Math.round(row.range.accuracy) + "%"}</td>
            <td>{row.range.label}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>Ranges require at least five independent scored checks, two different questions and
        evidence spanning at least 24 hours. Assisted responses, written self-assessments,
        flashcard ratings and repeated answers to the same question within 24 hours do not
        establish independent retention. These ranges do not confirm mastery or predict passing.</p>
      <h3>Provisional strengths</h3>
      {strengths.length ? <ul>{strengths.map(topic => <li key={topic.subject + topic.id}>
        {topic.subject}: <a href={topic.href}>{topic.title}</a> — {Math.round(topic.range.accuracy!)}%
        {" "}across {topic.range.count} independent checks.
      </li>)}</ul> : <p>No topic has sufficient independent evidence at 80% or above yet.</p>}
      <h3>Topics needing reinforcement</h3>
      {weaknesses.length ? <ul>{weaknesses.map(topic => <li key={topic.subject + topic.id}>
        {topic.subject}: <a href={topic.href}>{topic.title}</a> — {Math.round(topic.range.accuracy!)}%
        {" "}across {topic.range.count} independent checks. Revisit this topic before another independent round.
      </li>)}</ul> : <p>No topic has sufficient independent evidence below 65% yet.</p>}
      <details><summary>Evidence limits and authored assessment gaps</summary>
        <p>Question-attempt counts include saved lesson practice. Accuracy uses independent
          examination responses only. An unattempted subject has no measured weakness.</p>
        <ul>{rows.map(row => <li key={row.id}>{row.title}: {row.assisted} assisted scored responses;
          {" "}{row.unscored} unscored examination responses.
          {row.authoredCoverage && <> {row.authoredCoverage.assessed} / {row.authoredCoverage.total} authored objectives
            have mapped practice. The official syllabus denominator remains unverified.</>}
        </li>)}</ul>
        <p>Subject accuracy combines the available recorded questions and cannot establish
          comprehensive curriculum coverage. Independent academic review remains pending.</p>
      </details>
    </>}
  </section>;
}
