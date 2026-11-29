import { AnatomicalPlanes } from "@/components/anatomy-foundations-visuals";
import { EducationalFigure } from "@/components/educational-figure";
import { PracticeQuestion } from "@/components/practice-question";
import { VisualFlow } from "@/components/study-visual";
import { firstStudySessions } from "@/content/first-study-sessions";
import { practiceItems } from "@/content/practice-registry";
import { figuresForResource } from "@/lib/figures";

/** One rendering of the existing example and its contextual question, wherever a session starts. */
export function FirstSessionActivity({ session, idPrefix = "", heading: Heading = "h2" }: {
  session: typeof firstStudySessions[number]; idPrefix?: string; heading?: "h2" | "h3";
}) {
  const question = practiceItems.find(item => item.id === session.question);
  if (!question) throw new Error(`Missing first-session question: ${session.question}`);
  const figure = figuresForResource(session.lesson).find(item => item.id === session.figure);
  if (session.figure && !figure) throw new Error(`Missing first-session figure: ${session.figure}`);
  return <>
    <section className="study-panel" aria-labelledby={idPrefix + "example-heading"}>
      <Heading id={idPrefix + "example-heading"}>{session.model.title}</Heading>
      <figure aria-label={session.model.title}><VisualFlow steps={session.model.steps} label={session.model.title} /></figure>
      {session.id === "anatomy" && <AnatomicalPlanes />}
      {figure && <EducationalFigure figure={figure} />}
      <p><strong>Try it.</strong> {session.task}</p>
      <details className="study-details"><summary>Show the worked explanation</summary><p>{session.worked}</p></details>
    </section>
    <section aria-labelledby={idPrefix + "first-check-heading"}>
      <Heading id={idPrefix + "first-check-heading"}>Check your understanding</Heading>
      <PracticeQuestion item={question} title="First-session checkpoint" />
    </section>
  </>;
}
