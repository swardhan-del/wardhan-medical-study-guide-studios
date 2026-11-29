import Link from "next/link";
import { AdaptiveStudy } from "@/components/adaptive-study";
import { AnatomySystemDiagram } from "@/components/anatomy-system-diagram";
import { AnatomySystemExplorer } from "@/components/anatomy-system-explorer";
import { FirstSessionActivity } from "@/components/first-session-activity";
import { SystemApplicationLesson } from "@/components/system-application-lesson";
import { NativeSystemTeaching } from "@/components/native-system-teaching";
import { StudyVisual } from "@/components/study-visual";
import { anatomySystems, anatomySystemSources } from "@/content/anatomy-systems";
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
  return <div className={`site-container study-page ${styles.page}`}>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/study">My Study</Link><span aria-current="page"> / Adaptive study</span></nav>
    <header className="study-hero"><p className="eyebrow">Learn, check, revisit</p><h1>Adaptive study</h1><p className="interior-lede">Learn here, then choose the next activity from your saved progress. Explore each subject across all 11 body systems.</p></header>
    <form className={`study-panel study-form ${styles.form}`} action="/study/adaptive#system-teaching">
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
    <p className="action-row"><Link className="button button-primary" href={`/study/session?scope=${scope.id}${system?"&system="+system.id:""}&mode=flashcards`}>Study illustrated flashcards</Link><Link className="button button-secondary" href={`/study/session?scope=${scope.id}${system?"&system="+system.id:""}&mode=exam`}>Start an adaptive examination</Link></p>
    {typeof query.system === "string" && query.system && !system && <p role="status">That body system is unavailable. Showing the subject introduction.</p>}
    <section id="system-teaching" aria-labelledby="adaptive-visual-heading" data-system-teaching={selection ? scope.id + ":" + system!.id : undefined}>
      <h2 id="adaptive-visual-heading">{system ? scope.title + " · " + system.name : "Learn with a visual and checkpoint"}</h2>
      {selection && system ? <>
        <p className="eyebrow" data-system-coverage={selection.coverage}>{selection.coverage === "applied" ? "Applied subject/system module" : "Published subject teaching, in context"}</p>
        <p><a href="#adaptive-next-title">Your next recommended activity</a></p>
        {selection.application ? <SystemApplicationLesson application={selection.application}/> : <NativeSystemTeaching system={system!} activities={activities}/>}
        {scope.id !== "anatomy" && <details className="study-details"><summary>Optional Anatomy orientation for this system</summary>
        <StudyVisual className={anatomyStyles.page} title={system.title} alt={system.landmarks.map(landmark => landmark.name + ": " + landmark.detail).join(" ")} caption={system.view} observe={system.observe}
          credit="Existing original website teaching schematic; simplified relationships, not a specimen image." sources={anatomySystemSources(system)}>
          <AnatomySystemExplorer landmarks={system.landmarks}><AnatomySystemDiagram id={system.id} /></AnatomySystemExplorer>
        </StudyVisual>
        </details>}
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
