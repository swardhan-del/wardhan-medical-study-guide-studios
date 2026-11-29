import Link from "next/link";
import { anatomySystems } from "@/content/anatomy-systems";
import { subjectScope, subjectSystemHref, systemStudySelection } from "@/lib/system-study";
import styles from "./subject-hub.module.css";

export function SubjectSystems({ subject }: { subject: string }) {
  const scope = subjectScope(subject);
  if (!scope) return null;
  return <section className="study-panel" id="subject-body-systems" aria-labelledby="subject-body-systems-title">
    <h2 id="subject-body-systems-title">Study {scope.title} by body system</h2>
    <p>Each of the 11 systems opens subject-specific teaching, a visual model and explained practice. Published lessons and original applied modules share the same saved progress.</p>
    <nav aria-label="Body systems in this subject"><ul className={styles.systemLinks}>
      {anatomySystems.map(system => {
        const selection = systemStudySelection(scope.id, system.id)!;
        return <li key={system.id}><Link href={subjectSystemHref(scope.id, system.id)!}>
          <span>{system.name}</span><small>{selection.coverage === "linked" ? `${selection.activities.length} linked ${selection.activities.length === 1 ? "activity" : "activities"}` : "Applied module and concept review"}</small>
        </Link></li>;
      })}
    </ul></nav>
  </section>;
}
