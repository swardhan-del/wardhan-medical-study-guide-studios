import Link from "next/link";
import { firstSessionFor } from "@/content/first-study-sessions";
import compactStyles from "@/components/adaptive-study.module.css";
import { notFound } from "next/navigation";
import { modulesForStudy } from "@/lib/universal-learning-catalog";
import { adaptiveSubjects, subjectScope } from "@/lib/system-study";
import { anatomySystems } from "@/content/anatomy-systems";
import { UniversalLearningWorkspace } from "@/components/universal-learning-workspace";
import { searchMetadata } from "@/lib/search-metadata";
import styles from "@/components/universal-learning.module.css";
export const metadata = searchMetadata("/study/session");
type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export default async function StudySessionPage({ searchParams }: Props) {
  const query = await searchParams,
    scope =
      subjectScope(typeof query.scope === "string" ? query.scope : "") ??
      adaptiveSubjects[0];
  if (
    typeof query.scope === "string" &&
    query.scope &&
    !subjectScope(query.scope)
  )
    notFound();
  const system = anatomySystems.find((s) => s.id === query.system),
    modules = modulesForStudy(scope.id, system?.id);
  if (typeof query.system === "string" && query.system && !system) notFound();
  const mode =
    typeof query.mode === "string" &&
    ["flashcards", "exam", "dashboard"].includes(query.mode)
      ? query.mode
      : "flashcards";
  return (
    <div
      className={`site-container study-page ${styles.workspace} ${compactStyles.page} ${styles.sessionPage}`}
    >
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/study">My Study</Link>
        <span aria-current="page"> / Interactive learning</span>
      </nav>
      <header className="study-hero">
        <p className="eyebrow">Recall · apply · revisit</p>
        <h1>Interactive medical learning</h1>
        <p className="interior-lede">
          Study illustrated cards, take an adaptive round and see your saved
          learning evidence here.
        </p>
      </header>
      <details>
        <summary>
          Change subject or body system · {scope.title}
          {system ? " · " + system.name : ""}
        </summary>
        <form action="/study/session" className={styles.controls}>
          <label>
            Subject
            <select name="scope" defaultValue={scope.id}>
              {adaptiveSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Body system
            <select name="system" defaultValue={system?.id ?? ""}>
              <option value="">Entire available subject</option>
              {anatomySystems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <input type="hidden" name="mode" value={mode} />
          <button className="button button-primary" type="submit">
            Load learning material
          </button>
        </form>
      </details>
      <UniversalLearningWorkspace
        key={[scope.id, system?.id, query.module, mode, query.card, query.topic].join(":")}
        system={system?.id}
        initialTopic={typeof query.topic === "string" ? query.topic : undefined}
        initialCard={typeof query.card === "string" ? query.card : undefined}
        modules={modules}
        initialModule={
          typeof query.module === "string"
            ? query.module
            : !system
              ? firstSessionFor(scope.id)?.lesson
              : undefined
        }
        initialMode={mode}
      />
      <details>
        <summary>Coverage and academic review</summary>
        <p>
          These are the currently published lessons and practice. Academic-year,
          semester, week, lecture and official examination boundaries are still
          unverified. Independent subject-specialist review is outstanding.
        </p>
      </details>
      <noscript>
        <p>
          Interactive controls require JavaScript.{" "}
          <Link
            href={`/study/adaptive?scope=${scope.id}${system ? "&system=" + system.id : ""}#system-teaching`}
          >
            Read the complete teaching and checkpoint models
          </Link>
          .
        </p>
      </noscript>
    </div>
  );
}
