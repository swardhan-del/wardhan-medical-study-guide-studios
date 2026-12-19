import {
  anatomySystems,
  anatomySystemSources,
} from "../content/anatomy-systems.ts";
import {
  applicationById,
  applicationSourceLesson,
  applicationSources,
} from "../content/system-applications.ts";
import {
  renalLessons,
  renalQuestions,
  renalRevision,
} from "../content/renal-course.ts";
import { practiceItems } from "../content/practice-registry.ts";
import { checkpointFor } from "./checkpoint-adapter.ts";
import { systemStudySelection, adaptiveSubjects } from "./system-study.ts";
import { activitiesForScope } from "./adaptive-catalog.ts";
import type { AdaptiveActivity } from "./adaptive-study.ts";
import pilotPortable from "../content/pilot-portable-questions.json" with { type: "json" };
import library from "../content/library-lessons.json" with { type: "json" };
import figures from "../content/public-figures.json" with { type: "json" };
import { lymphaticEntryComparison } from "../content/lymphatic-entry-comparison.ts";
import visuals from "../content/lesson-visuals.json" with { type: "json" };
import type {
  UniversalLearningModule,
  RecallCard,
} from "./universal-learning-types.ts";

// These original, self-contained items need no specimen, graph or hidden lesson data.
// Append their recall cards after the two established native cards to preserve history.
const portableImmunologyQuestions = new Set([
  "immunology-b01-barrier-functions",
  "immunology-b01-sterile-damage",
  "immunology-b01-recruitment-versus-killing",
  "immunology-b01-neutralisation-opsonisation",
  "immunology-b01-control-versus-injury",
]);

function moduleFor(
  subject: string,
  systemId: string,
  existingActivity?: AdaptiveActivity,
): UniversalLearningModule {
  const selection = systemStudySelection(subject, systemId)!;
  const activity =
    existingActivity ??
    selection.activities.find(
      (item) => item.id === "anatomy-system-" + systemId,
    ) ??
    selection.activities[0];
  const questions = practiceItems
    .filter((item) => activity.questionIds.includes(item.id))
    .flatMap((item) => {
      const q = checkpointFor(item);
      return q ? [q] : [];
    });
  const application = applicationById(activity.id),
    system = selection.system;
  const lesson = application
    ? applicationSourceLesson(application)
    : library.lessons.find((l) => activity.href === "/library/" + l.id);
  const renal = renalLessons.find(
    (l) => activity.href === "/learn/renal/" + l.slug,
  );
  const anatomy = activity.id === "anatomy-system-" + system.id;
  const sources = application
    ? applicationSources(application)
    : anatomy
      ? anatomySystemSources(system).map((s) => ({
          ...s,
          basis: "textbook-based" as const,
        }))
      : (questions[0]?.metadata.sources ?? []);
  const entries = application
    ? [
        ...application.checks.map((check) => ({
          title: application.title,
          prompt: check[0],
          body: check[1],
          explanation: check[2],
          mistake: check[4] + " " + check[6],
        })),
        {
          title: "Explain and transfer",
          prompt: application.reflection[0],
          body: application.reflection[1],
          explanation: application.visual.conclusion,
          mistake: null,
        },
      ]
    : anatomy
      ? [
          ...system.landmarks.map((landmark) => ({
            title: landmark.name,
            prompt:
              "Locate and explain the role of " +
              landmark.name +
              " in this model.",
            body: landmark.detail,
            explanation: system.view,
            mistake: null,
          })),
          {
            title: "Connect the relationships",
            prompt: system.recall.prompt,
            body: system.recall.model,
            explanation: system.objective,
            mistake: null,
          },
        ]
      : lesson
        ? [
            {
              title: lesson.title,
              prompt: lesson.question.prompt,
              body: lesson.question.options[lesson.question.answer].text,
              explanation:
                lesson.question.options[lesson.question.answer].reason,
              mistake: [
                ...new Set(
                  lesson.question.options
                    .filter(
                      (o, i) =>
                        i !== lesson.question.answer &&
                        o.reason !==
                          lesson.question.options[lesson.question.answer]
                            .reason,
                    )
                    .map((o) => o.reason),
                ),
              ].join(" "),
            },
            {
              title: "Explain without looking",
              prompt: lesson.recall.prompt,
              body: lesson.recall.answer,
              explanation: lesson.summary,
              mistake: null,
            },
            ...questions.filter(q => portableImmunologyQuestions.has(q.id) && q.type === "single").map(q => {
              if (q.type !== "single") throw new Error("Portable Immunology question must retain its single-answer identity");
              return {
                title: lesson.title, prompt: q.prompt,
                body: q.options[q.answer].text, explanation: q.mechanism,
                mistake: q.options.filter((_, index) => index !== q.answer).map(option => option.explanation).join(" "),
              };
            }),
          ]
        : renal
          ? [
              ...renalQuestions
                .filter((q) => q.lesson === renal.slug)
                .map((question) => ({
                  title: renal.title,
                  prompt: question.prompt,
                  body: question.options[question.answer].text,
                  explanation: question.options[question.answer].explanation,
                  mistake: renal.misconception,
                })),
              {
                title: "Oral practice",
                prompt: renal.oral,
                body: renal.rubric.join(" "),
                explanation: renal.description,
                mistake: renal.misconception,
              },
            ]
          : [];
  const cards: RecallCard[] = entries.slice(0, 64).map((entry, index) => ({
    id: activity.id + ":" + index,
    title: entry.title,
    prompt: entry.prompt,
    answer: entry.body,
    explanation: entry.explanation,
    clinicalCorrelation: null,
    commonMistake: entry.mistake,
    source: sources,
  }));
  const figure =
    lesson &&
    figures.figures.find((figure) => figure.resourceIds.includes(lesson.id));
  const visual =
    lesson && visuals.visuals.find((v) => v.lessonIds.includes(lesson.id));
  const illustration: UniversalLearningModule["illustration"] = application
    ? { kind: "experiment", visual: application.visual }
    : anatomy
      ? { kind: "anatomy", system: system.id }
      : figure
        ? {
            kind: "image",
            src: figure.src,
            alt: figure.alt,
            credit: figure.rights + " · " + figure.sourceUrl,
            width: figure.width,
            height: figure.height,
          }
        : visual?.kind === "comparison" && visual.headers && visual.rows
          ? {
              kind: "comparison",
              title: visual.title,
              headers: visual.headers,
              rows: visual.rows,
              caption: visual.caption,
            }
          : visual?.steps
            ? {
                kind: "pathway",
                nodes: visual.steps.map((title) => ({ title, detail: "" })),
                caption: visual.caption,
              }
            : lesson?.id === "lymph-and-fluid-exchange"
              ? { kind: "comparison", ...lymphaticEntryComparison }
              : renal
                ? { kind: "pathway", nodes: renal.pathway }
                : null;
  // Complex native specimen/table checks keep their exact canonical context.
  // Concept checks and explicitly selected self-contained items are portable.
  // Scientific specialist approval remains a separate quality-record decision.
  const portableTyped = new Set([
    "universal-anatomy-directions",
    "universal-dna-semiconservative",
    "universal-histology-nuclear-stain",
    // Existing complete, self-contained questions: reuse their canonical keys.
    "genetics-genome-foundations-knowledge-1",
    "studio-apply-complement",
  ]);
  const portableQuestions =
    application || anatomy || renal
      ? questions
      : questions.filter(
          (q) => q.id === "concept-" + lesson?.id || portableTyped.has(q.id) || portableImmunologyQuestions.has(q.id) || pilotPortable.includes(q.id),
        );
  return {
    id: activity.id,
    subject,
    systems: existingActivity ? [] : [systemId],
    title: activity.title,
    objective:
      application?.objective ??
      (anatomy
        ? system.objective
        : lesson
          ? "Recall the relationships in “" +
            lesson.title +
            "” and explain your reasoning."
          : (renal?.objectives[0] ?? activity.title)),
    href: activity.href,
    boundary: {
      academicYear: null,
      semester: null,
      examination: null,
      week: null,
      lecture: null,
      topic: activity.id,
      subtopic: questions[0]?.metadata.subtopic ?? activity.title,
    },
    revision: application
      ? "applied-v1/" + (lesson?.updatedAt ?? "published")
      : (lesson?.updatedAt ?? (renal ? renalRevision : "anatomy-system-v1")),
    verification: "published-adaptation-specialist-review-pending",
    context:
      application?.context ??
      (anatomy
        ? system.view + " " + system.observe
        : (renal?.description ?? lesson?.summary ?? "")),
    illustration,
    cards,
    questions: portableQuestions,
    sources,
    relatedConcepts: activity.prerequisites,
  };
}

const modules = new Map<string, UniversalLearningModule>();
for (const subject of adaptiveSubjects)
  for (const system of anatomySystems) {
    const entry = moduleFor(subject.id, system.id),
      key = subject.id + ":" + entry.id;
    const previous = modules.get(key);
    if (previous) previous.systems.push(system.id);
    else modules.set(key, entry);
  }
for (const subject of adaptiveSubjects)
  for (const activity of activitiesForScope(subject.id)) {
    const key = subject.id + ":" + activity.id;
    if (modules.has(key)) continue;
    const entry = moduleFor(subject.id, anatomySystems[0].id, activity);
    if (entry.cards.length) modules.set(key, entry);
  }
export const universalLearningModules = [...modules.values()];
export function modulesForStudy(subject: string, system?: string) {
  return universalLearningModules.filter(
    (module) =>
      module.subject === subject &&
      (!system || module.systems.includes(system)),
  );
}
