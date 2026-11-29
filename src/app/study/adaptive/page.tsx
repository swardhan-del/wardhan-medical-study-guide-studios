import Link from "next/link";
import { AdaptiveStudy } from "@/components/adaptive-study";
import { AnatomySystemDiagram } from "@/components/anatomy-system-diagram";
import { AnatomySystemExplorer } from "@/components/anatomy-system-explorer";
import { EducationalFigure } from "@/components/educational-figure";
import { GuideVisualPractice } from "@/components/guide-visual-practice";
import { StudyVisual } from "@/components/study-visual";
import { anatomySystems, anatomySystemHref, anatomySystemSources } from "@/content/anatomy-systems";
import { guideVisualPractice } from "@/content/guide-visual-practice";
import { activitiesForScope, adaptiveScope, adaptiveScopes } from "@/lib/adaptive-catalog";
import { figuresForResource } from "@/lib/figures";
import { searchMetadata } from "@/lib/search-metadata";
import anatomyStyles from "@/components/anatomy-systems.module.css";

export const metadata = searchMetadata("/study/adaptive");
type Props = { searchParams: Promise<{ scope?: string | string[] }> };

export default async function AdaptiveStudyPage({ searchParams }: Props) {
  const value = (await searchParams).scope;
  const chosen = typeof value === "string" ? adaptiveScope(value) : undefined;
  const scope = chosen ?? adaptiveScopes[0];
  const activities = activitiesForScope(scope.id);
  const system = anatomySystems.find(system => scope.id === "system-" + system.id);
  const figure = scope.id === "histology-i" ? figuresForResource("histology-foundations-tissues").find(figure => figure.id === "cuboidal-section") : undefined;
  return <div className="site-container study-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/study">My Study</Link><span aria-current="page"> / Adaptive study</span></nav>
    <header className="study-hero"><p className="eyebrow">Choose, practise, revisit</p><h1>Adaptive study</h1><p className="interior-lede">Choose a subject or body system. Find the next useful explanation, visual exercise or practice activity from your saved progress.</p></header>
    <form className="study-panel study-form" action="/study/adaptive">
      <label htmlFor="adaptive-scope">Subject or body system</label>
      <select id="adaptive-scope" name="scope" defaultValue={scope.id}>
        <optgroup label="Subjects">{adaptiveScopes.slice(0, 10).map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>
        <optgroup label="Body systems">{adaptiveScopes.slice(10).map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>
      </select>
      <button className="button button-primary" type="submit">Choose study route</button>
    </form>
    <h2>{scope.title}</h2>
    <noscript><style>{".adaptive-loading { display: none; }"}</style><p>Personal recommendations require JavaScript. All activities, visual exercises and sources remain available through the activity list below.</p></noscript>
    <AdaptiveStudy activities={activities} />
    <section className="study-panel" aria-labelledby="adaptive-visual-heading">
      <h2 id="adaptive-visual-heading">Study the visual before returning to practice</h2>
      <p>These are existing published visual exercises and introductory models. Scientific sources and limitations remain with the original teaching. Independent subject-specialist review is still outstanding.</p>
      {system ? <StudyVisual className={anatomyStyles.page} title={system.title} alt={system.landmarks.map(landmark => landmark.name + ": " + landmark.detail).join(" ")} caption={system.view} observe={system.observe}
        credit="Existing original website teaching schematic; simplified relationships, not a specimen image." sources={anatomySystemSources(system)}>
        <AnatomySystemExplorer landmarks={system.landmarks}><AnatomySystemDiagram id={system.id} /></AnatomySystemExplorer>
        <Link className="button button-secondary" href={anatomySystemHref(system.id)}>Explore the labelled model and questions</Link>
      </StudyVisual> : figure ? <EducationalFigure figure={figure} /> : <GuideVisualPractice practice={guideVisualPractice[scope.visual]} id="adaptive-visual-practice" />}
      <p><Link href="/learn/anatomy-systems">Explore all 11 body systems</Link> · <Link href="/library">Browse the full library and sources</Link></p>
    </section>
  </div>;
}
