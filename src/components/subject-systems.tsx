import Link from "next/link";
import { anatomySystems } from "@/content/anatomy-systems";
import { subjectScope, subjectSystemHref, systemStudySelection } from "@/lib/system-study";
import styles from "./subject-hub.module.css";

export function SubjectSystems({ subject }: { subject: string }) {
  const scope = subjectScope(subject);
  if (!scope) return null;
  return <section className="study-panel" id="subject-body-systems" aria-labelledby="subject-body-systems-title">
    <h2 id="subject-body-systems-title">Study {scope.title} by body system</h2>
    <p>Choose any of the 11 systems. A linked activity opens the available teaching in this subject. Shared foundations are labelled where a dedicated system activity is still missing.</p>
    <nav aria-label="Body systems in this subject"><ul className={styles.systemLinks}>
      {anatomySystems.map(system => {
        const selection = systemStudySelection(scope.id, system.id)!;
        return <li key={system.id}><Link href={subjectSystemHref(scope.id, system.id)!}>
          <span>{system.name}</span><small>{selection.coverage === "linked" ? `${selection.activities.length} linked ${selection.activities.length === 1 ? "activity" : "activities"}` : "Shared foundations"}</small>
        </Link></li>;
      })}
    </ul></nav>
  </section>;
}
