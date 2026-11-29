import Link from "next/link";
import { ApplicationExperiment } from "./application-experiment";
import { PracticeSequence } from "./practice-sequence";
import { SystemApplicationVisit } from "./system-application-visit";
import { EducationalFigure } from "./educational-figure";
import { applicationCheckpoints, applicationHref, applicationId, applicationSourceLesson, applicationSources, applicationRelatedLessons } from "@/content/system-applications";
import type { ApplicationSeed } from "@/content/system-applications/types";
import { figuresForResource } from "@/lib/figures";
import styles from "./system-application.module.css";

export function SystemApplicationLesson({ application }: { application: ApplicationSeed }) {
  const lesson = applicationSourceLesson(application);
  const id = applicationId(application), sources = applicationSources(application);
  const figure = figuresForResource(lesson.id)[0];
  return <article className={styles.lesson} data-system-application={id} aria-labelledby={id + "-title"}>
    <SystemApplicationVisit lesson={id}/>
    <p className="eyebrow">Applied subject module · Original teaching and synthetic models</p>
    <h2 id={id + "-title"}>{application.title}</h2>
    <div className={styles.objectives}><h3>What you will be able to do</h3><p>{application.objective}</p><p>Explain the model’s limits, then transfer the mechanism to a changed condition.</p></div>
    <p><a href={"#" + id + "-practice"}>Go to the explained checkpoints</a></p>
    <section className="study-panel" aria-labelledby={id + "-case"}><h3 id={id + "-case"}>Study the case and assumptions</h3><p>{application.context}</p></section>
    <ApplicationExperiment visual={application.visual} />
    <section className="study-panel" aria-labelledby={id + "-mechanism"}><h3 id={id + "-mechanism"}>Mechanism: connect this case to the published teaching</h3>
      <p>These explanations retain the source lesson’s scope. Use the case above to decide which part of the mechanism is being tested.</p>
      {lesson.steps.slice(0,2).map(step => <section key={step.title}><h4>{step.title}</h4>{step.body.split("\n\n").map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>)}
      <Link href={"/library/" + lesson.id}>Read the complete source lesson: {lesson.title}</Link>
    </section>
    {figure && <details className="study-details"><summary>Supporting published figure and its original context</summary><EducationalFigure figure={figure}/></details>}
    <section aria-labelledby={id + "-practice"}><h3 id={id + "-practice"}>Practise, transfer and explain</h3>
      <p>The first two checkpoints check the stated model. The final explanation is self-assessed and is kept separate from objectively correct answers.</p>
      <PracticeSequence title="Applied subject checkpoints" entries={applicationCheckpoints(application).map((checkpoint,index) => ({ title: index === 0 ? "Mechanism check" : index === 1 ? "Transfer to the changed condition" : "Explain the mechanism and its limits", item: {
        id: checkpoint.id, topic: id, subject: checkpoint.metadata.subject, title: application.title,
        href: applicationHref(application) + "#question-" + checkpoint.id, prompt: checkpoint.prompt, checkpoint,
      }}))}/>
    </section>
    <section className={"study-panel " + styles.sources} aria-labelledby={id + "-sources"}><h3 id={id + "-sources"}>Sources and model scope</h3>
      <p>Scientific references support the mechanisms and methods. Invented counts, assay readouts and experimental conditions are teaching examples, not extracted clinical datasets. Independent subject-specialist review has not been completed.</p>
      <ul>{sources.map(source => <li key={source.url}><a href={source.url}>{source.title}</a>{source.locator && <p>{source.locator}</p>}</li>)}</ul>
      {application.related?.length ? <p>Related published context: {applicationRelatedLessons(application).map((related,index) => <span key={related.id}>{index ? " · " : ""}<Link href={"/library/" + related.id}>{related.title}</Link></span>)}</p> : null}
      <p><Link href="/study">Open My Study to revisit saved gaps and due questions</Link></p>
    </section>
  </article>;
}
