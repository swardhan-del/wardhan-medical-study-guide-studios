import { practiceItems } from "../content/practice-registry.ts";
import { anatomySystems } from "../content/anatomy-systems.ts";
import { firstStudySessions } from "../content/first-study-sessions.ts";
import { applicationById } from "../content/system-applications.ts";
import { checkpointFor } from "./checkpoint-adapter.ts";
import taxonomy from "../content/library-taxonomy.json" with { type: "json" };
import quality from "../content/lesson-quality.json" with { type: "json" };
import catalog from "../content/public-catalog.json" with { type: "json" };
import type { AdaptiveActivity } from "./adaptive-study.ts";

export const adaptiveScopes = [
  { id: "anatomy", title: "Anatomy & Embryology", visual: "anatomy" },
  { id: "histology-i", title: "Histology I", visual: "histology" },
  { id: "histology-ii", title: "Histology II", visual: "histology" },
  { id: "cell-biology", title: "Molecular Cell Biology", visual: "cell-biology" },
  { id: "biochemistry", title: "Biochemistry", visual: "biochemistry" },
  { id: "physiology", title: "Medical Physiology", visual: "physiology" },
  { id: "genetics", title: "Medical Genetics", visual: "genetics" },
  { id: "immunology", title: "Immunology", visual: "immunology" },
  { id: "biophysics", title: "Biophysics", visual: "biophysics" },
  { id: "biostatistics", title: "Biostatistics", visual: "biostatistics" },
  ...anatomySystems.map(system => ({ id: "system-" + system.id, title: system.name + " system", visual: "anatomy" })),
];
export function adaptiveScope(id: string) {
  return adaptiveScopes.find(scope => scope.id === id);
}

const prerequisiteMap = new Map(quality.records.map(lesson => [lesson.lessonId, lesson.links.prerequisite]));
const titles = new Map(catalog.records.map(record => [record.id, record.title]));

/** Do not move questions away from their diagrams, tables or clinical data.
 * A recommendation always opens the existing canonical teaching activity.
 */
export function activitiesForScope(scope: string): AdaptiveActivity[] {
  if (!adaptiveScope(scope)) return [];
  const system = anatomySystems.find(system => "system-" + system.id === scope);
  const ids = new Set(taxonomy.nodes.filter(node => node.subject === scope).flatMap(node => node.resources));
  const parent = scope.startsWith("histology-") ? "histology" : scope === "immunology" ? "genetics" : scope;
  const session = firstStudySessions.find(session => session.id === (scope === "histology-i" ? "histology" : scope));
  const grouped = new Map<string, AdaptiveActivity>();
  for (const item of practiceItems) {
    const checkpoint = checkpointFor(item);
    if (!checkpoint) continue;
    const lesson = checkpoint.metadata.lesson;
    const application = applicationById(item.topic);
    const matches = application ? application.subject === scope : system ? item.topic === "anatomy-system-" + system.id || item.topic === system.lesson.id || lesson === system.lesson.id
      : ["histology-i", "histology-ii", "genetics", "immunology"].includes(scope)
        ? item.subject === parent && (ids.has(item.topic) || ids.has(lesson))
        : item.subject === parent;
    if (!matches) continue;
    const href = item.href.split("#")[0];
    // A legacy topic may contain several different interactive contexts.
    const id = !application && href.includes("?") ? item.topic + "?" + href.split("?")[1] : item.topic;
    const context = new URL(href, "https://study.invalid").searchParams.get("topic");
    const current = grouped.get(id);
    if (current) {
      current.questionIds.push(item.id);
      current.prerequisites = [...new Set([...current.prerequisites, ...checkpoint.metadata.prerequisites])];
    }
    else grouped.set(id, {
      id, title: context ? item.title + " · " + context.replaceAll("-", " ") : titles.get(item.topic) ?? titles.get(lesson) ?? item.title, href,
      questionIds: [item.id], prerequisites: [...new Set([...(prerequisiteMap.get(lesson) ?? []), ...checkpoint.metadata.prerequisites])],
      start: system ? item.topic === "anatomy-system-" + system.id : lesson === session?.lesson || item.topic === session?.lesson,
    });
  }
  const available = new Set(grouped.keys());
  return [...grouped.values()].map(activity => ({
    ...activity, questionIds: [...new Set(activity.questionIds)],
    prerequisites: activity.prerequisites.filter(id => available.has(id) && id !== activity.id),
  }));
}
