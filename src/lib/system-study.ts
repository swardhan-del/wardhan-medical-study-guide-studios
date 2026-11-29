import { anatomySystems } from "../content/anatomy-systems.ts";
import { applicationFor, applicationId } from "../content/system-applications.ts";
import { activitiesForScope, adaptiveScopes } from "./adaptive-catalog.ts";

export const adaptiveSubjects = adaptiveScopes.filter(scope => !scope.id.startsWith("system-"));
export function subjectScope(subject: string) {
  return adaptiveSubjects.find(scope => scope.id === (subject === "histology" ? "histology-i" : subject));
}
const subjectActivities = new Map(adaptiveSubjects.map(scope => [scope.id, activitiesForScope(scope.id)]));

// Explicit links to existing activities, not title/keyword guesses or a new lesson bank.
// Shared molecular/statistical foundations are not labelled as organ-specific coverage.
const resourcesBySystem: Record<string, readonly string[]> = {
  integumentary: ["epithelia", "connective-tissue", "cell-junctions", "innate-adaptive", "biophysics-thermal-radiation", "biophysics-lasers"],
  skeletal: ["bones-and-connections", "synovial-joint-design", "knee-joint-mechanics", "axial-skeleton-development", "cartilage-bone", "biophysics-biomechanics"],
  muscular: ["arm-elbow", "muscle-actions", "rotator-cuff-shoulder", "muscle-histology", "muscle-contraction", "venous-muscle-pump-direction", "biophysics-molecular-motors", "biophysics-biomechanics"],
  nervous: ["spinal-cord-tracts", "brainstem-localization", "neural-tube-development", "myelin-and-glial-cells", "brain-and-csf-barriers", "neurulation", "retinal-structure-light-signal-direction", "vestibular-sensors-rotation-translation", "spinal-cord-practical", "synaptic-integration", "special-senses", "membrane-potentials", "autonomic-signalling", "cochlear-fluid-voltage-reference", "auditory-frequency-level-coding", "biophysics-action-potentials", "biophysics-resting-potential", "biophysics-sensory-biophysics", "biophysics-practical-audiometry"],
  endocrine: ["thyroid-parathyroid-pattern-reasoning", "adrenal-layers-signals-reasoning", "pituitary-glandular-neural-orientation", "endocrine-feedback"],
  cardiovascular: ["heart-chambers-surfaces", "heart-valves-skeleton", "coronary-circulation", "cardiac-conduction-autonomics", "mediastinum-great-vessels", "vessel-histology", "blood-marrow", "cardiac-output", "baroreflex", "cardiac-cycle", "ecg-time-and-vectors", "blood-and-haemostasis", "venous-muscle-pump-direction", "splanchnic-flow-and-cardiac-output-share", "biophysics-circulation-ecg", "biophysics-fluid-flow", "biophysics-practical-biosignals"],
  lymphatic: ["posterior-mediastinum-lymph", "regional-lymphatics", "abdominal-lymph-autonomics", "lymphoid-organs", "lymph-and-fluid-exchange", "innate-adaptive", "antigen-presentation", "complement", "antibody-mutation-class-switch", "hypersensitivity-mechanisms"],
  respiratory: ["lung-roots-bronchi", "lung-lobes-surface", "bronchopulmonary-segments", "pleura-and-recesses", "respiratory-histology", "ventilation-perfusion", "respiratory-mechanics", "respiratory-oxygen-content-and-delivery", "respiratory-chemoreflex-control", "respiratory-exercise-adaptation", "alveolar-ventilation-calculations", "biophysics-respiratory-physics"],
  digestive: ["small-intestine-mesentery", "stomach-relations", "liver-segments-and-porta", "biliary-pathways", "pancreas-relations", "duodenum-relations", "gi-histology", "liver-pancreas", "digestive-control", "energy-balance", "splanchnic-flow-and-cardiac-output-share"],
  urinary: ["pelvis-urinary-route", "kidney-organization", "bladder-urethrae", "urinary-development", "renal-histology", "filtration-and-clearance", "kidney-map", "tubular-transport", "afferent-efferent", "volume-and-osmolality", "concentrating-urine", "renal-acid-base", "abg-interpretation", "renal-water-balance"],
  reproductive: ["ovary-uterine-tube", "uterus-support-vessels", "testis-spermatic-cord", "male-reproductive-ducts", "gonadal-duct-development", "reproductive-histology", "ovarian-histology-and-development", "female-tract-histology-and-development", "mammary-histology-and-development", "placenta", "reproductive-cycles", "meiosis"],
};

export function systemStudySelection(subject: string, systemId: string) {
  const scope = subjectScope(subject), system = anatomySystems.find(system => system.id === systemId);
  if (!scope || !system) return undefined;
  const available = subjectActivities.get(scope.id)!;
  const application = applicationFor(scope.id, system.id);
  const linkedIds = new Set(resourcesBySystem[system.id]);
  if (scope.id === "anatomy") linkedIds.add("anatomy-system-" + system.id);
  const linked = available.filter(activity => linkedIds.has(activity.id));
  const applied = application ? available.find(activity => activity.id === applicationId(application)) : undefined;
  const source = application ? available.find(activity => activity.id === application.lesson) : undefined;
  const selected = applied ? [applied, ...(source ? [source] : [])] : linked;
  if (!selected.length) throw new Error("Missing subject-system teaching: " + scope.id + "/" + system.id);
  const selectedIds = new Set(selected.map(activity => activity.id));
  return {
    scope, system, application, coverage: applied ? "applied" as const : "linked" as const,
    activities: selected.map((activity, index) => ({ ...activity, start: index === 0, prerequisites: activity.prerequisites.filter(id => selectedIds.has(id)) })),
  };
}

export function subjectSystemHref(subject: string, systemId: string) {
  const scope = subjectScope(subject), system = anatomySystems.find(system => system.id === systemId);
  return scope && system ? `/study/adaptive?scope=${scope.id}&system=${system.id}` : undefined;
}
