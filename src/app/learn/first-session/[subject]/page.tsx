import Link from "next/link";
import { notFound } from "next/navigation";
import { FirstSessionActivity } from "@/components/first-session-activity";
import { SearchBreadcrumbs } from "@/components/search-breadcrumbs";
import { firstSessionFor, firstSessionHref, firstSessionsPath, firstStudySessions } from "@/content/first-study-sessions";
import { searchMetadata } from "@/lib/search-metadata";

export const dynamicParams = false;

type Props = { params: Promise<{ subject: string }> };

export function generateStaticParams() {
  return firstStudySessions.map(({ id }) => ({ subject: id }));
}

export async function generateMetadata({ params }: Props) {
  return searchMetadata(firstSessionHref((await params).subject));
}

export default async function FirstSessionPage({ params }: Props) {
  const session = firstSessionFor((await params).subject);
  if (!session) notFound();

  const lesson = `/library/${session.lesson}`;

  return (
    <div className="site-container study-page first-session-page">
      <SearchBreadcrumbs items={[
        { name: "Start here", href: "/start" },
        { name: "First study sessions", href: firstSessionsPath },
        { name: session.title, href: firstSessionHref(session.id) },
      ]} />
      <header className="study-hero">
        <p className="eyebrow">{session.subject} · About 5 minutes</p>
        <h1>{session.title}</h1>
        <p className="interior-lede">{session.objective}</p>
      </header>
      <FirstSessionActivity session={session} />
      <section className="study-panel" aria-labelledby="continue-heading">
        <h2 id="continue-heading">Come back to practise</h2>
        <p>Check an answer above. My Study gives you one related question after 24 hours and a different question a week after this session. Open My Study again in this browser to see what’s due.</p>
        <div className="action-row">
          <Link className="button button-primary" href="/study#subject-review">Open my follow-up questions</Link>
          <Link href={lesson}>Read the full lesson</Link>
          <Link href={session.extension.href}>{session.extension.label}</Link>
        </div>
        <p><Link className="text-link" href={`${lesson}#lesson-source`}>Sources for this example and the full lesson</Link></p>
      </section>
    </div>
  );
}
