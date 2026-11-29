import Link from "next/link";
import { FirstSessionActivity } from "./first-session-activity";
import { firstSessionFor } from "@/content/first-study-sessions";

export function SubjectStudyStarter({ subject }: { subject: string }) {
  const session = firstSessionFor(subject);
  if (!session) return null;
  return <section id="learn-now" aria-labelledby="learn-now-title" data-study-starter={session.id}>
    <h2 id="learn-now-title">Start learning now</h2>
    <p className="eyebrow">{session.subject} · About 5 minutes · No account needed</p>
    <h3>{session.title}</h3>
    <p>{session.objective}</p>
    <FirstSessionActivity session={session} idPrefix="inline-" heading="h3" />
    <p><Link href={`/library/${session.lesson}`}>Read the full lesson</Link> · <Link href={`/library/${session.lesson}#lesson-source`}>Sources for this activity</Link> · <Link href="/study#subject-review">Return for your follow-up questions</Link></p>
  </section>;
}
