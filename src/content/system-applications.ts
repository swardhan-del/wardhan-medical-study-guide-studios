import { cellApplications } from "./system-applications/cell-biology.ts";
import { statisticsApplications } from "./system-applications/biostatistics.ts";
import { biochemistryApplications } from "./system-applications/biochemistry.ts";
import { geneticsApplications } from "./system-applications/genetics.ts";
import { immunologyApplications } from "./system-applications/immunology.ts";
import { histologyOneApplications, histologyTwoApplications } from "./system-applications/histology.ts";
import { physiologyApplications } from "./system-applications/physiology.ts";
import { biophysicsApplications } from "./system-applications/biophysics.ts";
import type { ApplicationSeed } from "./system-applications/types.ts";
import type { CheckpointDefinition, CheckpointMetadata, CheckpointSource } from "../lib/conceptual-checkpoint.ts";
import type { PracticeItem } from "./practice-registry.ts";
import library from "./library-lessons.json" with { type: "json" };
import references from "./lesson-references.json" with { type: "json" };

export const systemApplications: ApplicationSeed[] = [
  ...histologyOneApplications, ...histologyTwoApplications, ...cellApplications,
  ...biochemistryApplications, ...physiologyApplications, ...geneticsApplications,
  ...immunologyApplications, ...biophysicsApplications, ...statisticsApplications,
];
export const applicationId = (seed: ApplicationSeed) => "applied-" + seed.subject + "-" + seed.system;
export const applicationHref = (seed: ApplicationSeed) => `/study/adaptive?scope=${seed.subject}&system=${seed.system}`;
const applicationsByScope = new Map(systemApplications.map(seed => [seed.subject + ":" + seed.system, seed]));
const applicationsById = new Map(systemApplications.map(seed => [applicationId(seed), seed]));
export const applicationFor = (subject: string, system: string) => applicationsByScope.get(subject + ":" + system);
export const applicationById = (id: string) => applicationsById.get(id);
export const applicationSourceLesson = (seed: ApplicationSeed) => library.lessons.find(lesson => lesson.id === seed.lesson)!;
export const applicationParentSubject = (subject: string) => subject.startsWith("histology-") ? "histology" : subject === "immunology" ? "genetics" : subject;

const bodySections: Record<string, [string, string]> = {
  integumentary: ["Skin organization", "5-1-layers-of-the-skin"],
  skeletal: ["Bone structure", "6-3-bone-structure"],
  muscular: ["Muscle contraction", "10-3-muscle-fiber-contraction-and-relaxation"],
  nervous: ["Nervous tissue", "12-2-nervous-tissue"],
  endocrine: ["Hormones and signalling", "17-2-hormones"],
  cardiovascular: ["Blood and its components", "18-1-an-overview-of-blood"],
  lymphatic: ["Adaptive immune cells", "21-3-the-adaptive-immune-response-t-lymphocytes-and-their-functional-types"],
  respiratory: ["Breathing", "22-3-the-process-of-breathing"],
  digestive: ["Digestive processes and regulation", "23-2-digestive-system-processes-and-regulation"],
  urinary: ["Kidney microanatomy", "25-4-microscopic-anatomy-of-the-kidney"],
  reproductive: ["Reproductive organization", "27-2-anatomy-and-physiology-of-the-ovarian-reproductive-system"],
};
type Reference = { title: string; url: string; supportingReferences?: {title: string; url: string}[] };
const sourceReferences = references as Record<string, Reference | undefined>;
const extraReferences: Record<string, { title: string; url: string }[]> = {
  "physiology:integumentary": [{title: "OpenStax: Energy and heat balance", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/24-6-energy-and-heat-balance"}],
  "physiology:skeletal": [{title: "OpenStax: Calcium homeostasis", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/6-7-calcium-homeostasis-interactions-of-the-skeletal-system-and-other-organ-systems"}],
  "biochemistry:respiratory": [{title: "OpenStax: Acid–base balance", url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance"}],
  "genetics:urinary": [{title: "NHGRI: Genetic-testing glossary, recessive and compound heterozygous inheritance", url: "https://www.genome.gov/10002399/genetic-testing-reportglossary"}],
  "biophysics:endocrine": [{title: "Pollard: A guide to simple and informative binding assays", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2993736/"}],
};
export const applicationRelatedLessons = (seed: ApplicationSeed) => (seed.related ?? []).flatMap(id => {
  const lesson = library.lessons.find(lesson => lesson.id === id);
  return lesson ? [lesson] : [];
});
export function applicationSources(seed: ApplicationSeed): CheckpointSource[] {
  const lesson = applicationSourceLesson(seed);
  const ref = sourceReferences[seed.lesson];
  const [title, section] = bodySections[seed.system];
  return [
    { title: lesson.title, url: "/library/" + lesson.id + "#lesson-source", locator: lesson.section, basis: "study-guide-based" },
    ...applicationRelatedLessons(seed).map(related => ({ title: related.title, url: "/library/" + related.id + "#lesson-source", basis: "study-guide-based" as const })),
    ...(ref ? [ref, ...(ref.supportingReferences ?? [])].map(source => ({ title: source.title, url: source.url, basis: "supplemental-reference-based" as const })) : []),
    { title: "OpenStax Anatomy and Physiology 2e: " + title, url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/" + section, basis: "textbook-based" },
    ...(extraReferences[seed.subject + ":" + seed.system] ?? []).map(source => ({...source, basis: "supplemental-reference-based" as const})),
    ...(seed.subject === "biostatistics" ? [{ title: "CDC Field Epidemiology Manual: analysis and interpretation", url: "https://www.cdc.gov/field-epi-manual/php/chapters/analyze-interpret-data.html", basis: "supplemental-reference-based" as const }] : []),
  ];
}
export function applicationCheckpoints(seed: ApplicationSeed): CheckpointDefinition[] {
  const id = applicationId(seed);
  const metadata: CheckpointMetadata = {
    subject: applicationParentSubject(seed.subject), lesson: id, topic: seed.title,
    subtopic: seed.objective, concept: id, difficulty: "applied",
    prerequisites: [seed.lesson], sources: applicationSources(seed),
  };
  return [
    ...seed.checks.map((q, index): CheckpointDefinition => ({
      id: id + (index ? "-transfer" : "-mechanism"), type: "single", prompt: q[0],
      options: [{ text: q[1], explanation: q[2] }, { text: q[3], explanation: q[4] }, { text: q[5], explanation: q[6] }],
      answer: 0, mechanism: q[2], metadata: { ...metadata, concept: id + (index ? "-transfer" : "-mechanism") },
      relatedExplanation: "Revisit the source lesson to connect the supplied case with its full mechanism and assumptions.",
      ...(index === 0 ? { variants: [id + "-transfer"] } : {}),
    })),
    { id: id + "-explain", type: "self-review", prompt: seed.reflection[0], model: seed.reflection[1],
      mechanism: seed.reflection[1], metadata: { ...metadata, concept: id + "-explain" } },
  ];
}
export const applicationPracticeItems: PracticeItem[] = systemApplications.flatMap(seed => applicationCheckpoints(seed).map(checkpoint => ({
  id: checkpoint.id, topic: applicationId(seed), title: seed.title,
  subject: applicationParentSubject(seed.subject), href: applicationHref(seed) + "#question-" + checkpoint.id,
  prompt: checkpoint.prompt, checkpoint,
})));
