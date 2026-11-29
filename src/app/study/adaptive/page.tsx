import Link from "next/link";
import { AdaptiveStudy } from "@/components/adaptive-study";
import { AnatomySystemDiagram } from "@/components/anatomy-system-diagram";
import { AnatomySystemExplorer } from "@/components/anatomy-system-explorer";
import { FirstSessionActivity } from "@/components/first-session-activity";
import { PracticeQuestion } from "@/components/practice-question";
import { StudyVisual } from "@/components/study-visual";
import { anatomySystems, anatomySystemHref, anatomySystemPractice, anatomySystemSources } from "@/content/anatomy-systems";
import { firstSessionFor } from "@/content/first-study-sessions";
import { activitiesForScope, adaptiveScope } from "@/lib/adaptive-catalog";
import { adaptiveSubjects, subjectScope, systemStudySelection } from "@/lib/system-study";
import { searchMetadata } from "@/lib/search-metadata";
import anatomyStyles from "@/components/anatomy-systems.module.css";
import styles from "@/components/adaptive-study.module.css";

export const metadata = searchMetadata("/study/adaptive");
type Props = { searchParams: Promise<{ scope?: string | string[]; system?: string | string[] }> };

export default async function AdaptiveStudyPage({ searchParams }: Props) {
  const query = await searchParams;
  const chosen = typeof query.scope === "string" ? adaptiveScope(query.scope) : undefined;
  // Retain original system URLs while presenting two unambiguous choices.
  const legacySystem = anatomySystems.find(system => chosen?.id === "system-" + system.id);
  const scope = subjectScope(chosen?.id ?? "") ?? adaptiveSubjects[0];
  const system = legacySystem ?? anatomySystems.find(system => system.id === query.system);
  const selection = system ? systemStudySelection(scope.id, system.id) : undefined;
  const activities = selection?.activities ?? activitiesForScope(scope.id);
  const session = firstSessionFor(scope.id)!;
  const first = activities[0];
  return <div className={`site-container study-page ${styles.page}`}>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/study">My Study</Link><span aria-current="page"> / Adaptive study</span></nav>
    <header className="study-hero"><p className="eyebrow">Learn, check, revisit</p><h1>Adaptive study</h1><p className="interior-lede">Learn here, then choose the next activity from your saved progress. Explore each subject across all 11 body systems.</p></header>
    <form className={`study-panel study-form ${styles.form}`} action="/study/adaptive">
      <div><label htmlFor="adaptive-subject">Subject</label>
      <select id="adaptive-subject" name="scope" defaultValue={scope.id}>
        {adaptiveSubjects.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></div>
      <div><label htmlFor="adaptive-system">Body system</label>
      <select id="adaptive-system" name="system" defaultValue={system?.id ?? ""}>
        <option value="">All body systems — subject introduction</option>
        {anatomySystems.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></div>
      <button className="button button-primary" type="submit">Choose study route</button>
    </form>
    {typeof query.system === "string" && query.system && !system && <p role="status">That body system is unavailable. Showing the subject introduction.</p>}
    <h2>{scope.title}{system ? " · " + system.name : ""}</h2>
    {selection && <section className="study-panel" aria-labelledby="system-subject-coverage" data-system-coverage={selection.coverage}>
      <h3 id="system-subject-coverage">{selection.coverage === "linked" ? "Available subject activities" : "Shared foundations · system lesson still needed"}</h3>
      <p>{selection.coverage === "linked" ? `${activities.length} linked ${activities.length === 1 ? "activity is" : "activities are"} available for this subject and system. This is a starting route, not complete system coverage.` : `A dedicated ${scope.title} activity for the ${system!.name.toLowerCase()} system is not yet published in this subject track. Study the shared subject foundation below, or change subject to explore the available system teaching.`}</p>
      {first && <Link className="button button-primary" href={first.href}>{selection.coverage === "linked" ? "Open the subject activity" : "Open the shared foundation"}: {first.title}</Link>}
    </section>}
    <section aria-labelledby="adaptive-visual-heading">
      <h2 id="adaptive-visual-heading">Learn with a visual and checkpoint</h2>
      {system ? <>
        {selection?.coverage === "foundation" && <section aria-labelledby="shared-foundation-title">
          <h3 id="shared-foundation-title">Shared {scope.title} foundation: {session.title}</h3>
          <p>{session.objective}</p>
          <FirstSessionActivity session={session} idPrefix="adaptive-" heading="h3" />
          <p><Link href={`/library/${session.lesson}#lesson-source`}>Sources for the shared foundation</Link></p>
        </section>}
        <p>This is an Anatomy orientation model for {system.name.toLowerCase()}. The subject activities above and below retain their own explanations and questions.</p>
        <StudyVisual className={anatomyStyles.page} title={system.title} alt={system.landmarks.map(landmark => landmark.name + ": " + landmark.detail).join(" ")} caption={system.view} observe={system.observe}
          credit="Existing original website teaching schematic; simplified relationships, not a specimen image." sources={anatomySystemSources(system)}>
          <AnatomySystemExplorer landmarks={system.landmarks}><AnatomySystemDiagram id={system.id} /></AnatomySystemExplorer>
        </StudyVisual>
        <PracticeQuestion item={anatomySystemPractice(system)[0]} title="Anatomy orientation checkpoint" />
        <p><Link href={anatomySystemHref(system.id)}>Explore the complete labelled model and questions</Link></p>
      </> : <>
        <h3>{session.title}</h3>
        <p>{session.objective}</p>
        <FirstSessionActivity session={session} idPrefix="adaptive-" heading="h3" />
        <p><Link href={`/library/${session.lesson}`}>Read the full lesson</Link> · <Link href={`/library/${session.lesson}#lesson-source`}>Sources for this activity</Link></p>
      </>}
      <p className="muted-note">Independent subject-specialist review is still outstanding. These activities do not establish mastery or full syllabus coverage.</p>
    </section>
    <noscript><style>{".adaptive-loading { display: none; }"}</style><p>Personal recommendations require JavaScript. All activities, visual exercises and sources remain available through the activity list below.</p></noscript>
    <AdaptiveStudy activities={activities} />
    <p><Link href="/learn/anatomy-systems">Explore the 11 Anatomy models</Link> · <Link href="/library">Browse the full library and sources</Link></p>
  </div>;
}
