"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { adaptiveRecommendations, type AdaptiveActivity } from "@/lib/adaptive-study";
import { useLearning } from "./learning-store";
const labels = { mistake: "Review a gap", prerequisite: "Revisit a prerequisite", due: "Due for review", new: "Continue learning" };

export function AdaptiveStudy({ activities }: { activities: AdaptiveActivity[] }) {
  const { ready, persistent, data } = useLearning();
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);
  const recommendations = ready && now ? adaptiveRecommendations(activities, data, now) : [];
  return <section aria-labelledby="adaptive-next-title">
    <h2 id="adaptive-next-title">Your recommended next activities</h2>
    <p>Recommendations use saved answers, linked prerequisites and due questions in this browser. Open each activity with its original diagrams, data and explanations; return here to see what changes.</p>
    <p className="muted-note">These routes cover the available teaching only. They are not a full syllabus or a measure of mastery. Written self-assessment stays separate from objective correctness.</p>
    {!ready || !now ? <p className="adaptive-loading" role="status">Choose an activity from the list below. Personal recommendations appear when this browser’s progress is available.</p> : <>
      {!persistent && <p role="status">Browser storage is unavailable. You can still study, but your progress may disappear when you leave.</p>}
      {recommendations.length ? <ol className="study-grid two adaptive-activities">{recommendations.map(row => <li className="study-panel" key={row.activity.id} data-adaptive-activity={row.activity.id}>
        <p className="eyebrow">{labels[row.reason]}</p>
        <h3><Link href={row.activity.href}>{row.activity.title}</Link></h3>
        <p>{row.explanation}</p>
        <p>{row.attempted} of {row.total} checkpoints attempted. Attempt counts include model comparisons.</p>
        <Link className="button button-primary" href={row.activity.href}>Open activity in context</Link>
      </li>)}</ol> : <p>No unchecked or due activities remain in this selection. Choose another subject, browse the full teaching below or return when a review becomes due. This does not establish mastery.</p>}
    </>}
    <details className="study-details"><summary>All available activities in this selection ({activities.length})</summary><p>You can choose any activity without following the recommendations.</p><ul>{activities.map(activity => <li key={activity.id}><Link href={activity.href}>{activity.title}</Link></li>)}</ul></details>
    <p><Link className="text-link" href="/study">My Study, progress transfer and saved answers →</Link></p>
  </section>;
}
