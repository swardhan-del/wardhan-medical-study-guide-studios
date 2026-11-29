import Link from "next/link";
import { LibraryLesson } from "./library-lesson";
import { RenalLessonContent } from "./renal-lesson-content";
import { AnatomySystemDiagram } from "./anatomy-system-diagram";
import { AnatomySystemExplorer } from "./anatomy-system-explorer";
import { PracticeQuestion } from "./practice-question";
import { StudyVisual } from "./study-visual";
import { anatomySystems, anatomySystemPractice, anatomySystemSources } from "@/content/anatomy-systems";
import library from "@/content/library-lessons.json";
import type { AdaptiveActivity } from "@/lib/adaptive-study";
import styles from "./anatomy-systems.module.css";

export function NativeSystemTeaching({ system, activities }: { system: typeof anatomySystems[number]; activities: AdaptiveActivity[] }) {
  const activity = activities.find(item => item.id === "anatomy-system-" + system.id) ?? activities[0];
  if (activity.id === "anatomy-system-" + system.id) return <section data-native-system-teaching={activity.id}>
    <StudyVisual className={styles.page} title={system.title} alt={system.landmarks.map(landmark => landmark.name + ": " + landmark.detail).join(" ")} caption={system.view} observe={system.observe}
      credit="Original published teaching schematic; simplified relationships, not a specimen image." sources={anatomySystemSources(system)}>
      <AnatomySystemExplorer landmarks={system.landmarks}><AnatomySystemDiagram id={system.id}/></AnatomySystemExplorer>
    </StudyVisual>
    {anatomySystemPractice(system).map((item,index) => <PracticeQuestion key={item.id} item={item} title={index === 0 ? "Identify the relationship" : index === 1 ? "Apply the relationship" : "Explain the complete route"}/>)}
    <p><Link href={activity.href}>Open the original model and onward lessons</Link></p>
  </section>;
  const lesson = library.lessons.find(lesson => activity.href === "/library/" + lesson.id);
  if (lesson) return <section data-native-system-teaching={lesson.id}><LibraryLesson lesson={lesson} embedded/></section>;
  if (activity.href.startsWith("/learn/renal/")) return <section data-native-system-teaching={activity.id}><RenalLessonContent slug={activity.href.split("/").at(-1)!} embedded/></section>;
  throw new Error("Missing native teaching renderer: " + activity.id);
}
