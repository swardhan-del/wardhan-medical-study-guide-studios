import type {
  CheckpointDefinition,
  CheckpointSource,
} from "./conceptual-checkpoint.ts";
import type { ApplicationVisual } from "../content/system-applications/types.ts";

/** Null means unverified, never an inferred university syllabus assignment. */
export type EducationalBoundary = {
  academicYear: string | null;
  semester: string | null;
  examination: string | null;
  week: number | null;
  lecture: string | null;
  topic: string;
  subtopic: string;
};
export type LearningIllustration =
  | { kind: "anatomy"; system: string }
  | { kind: "experiment"; visual: ApplicationVisual }
  | {
      kind: "image";
      src: string;
      alt: string;
      credit: string;
      width: number;
      height: number;
    }
  | {
      kind: "pathway";
      nodes: { title: string; detail: string }[];
      caption?: string;
    }
  | {
      kind: "comparison";
      title: string;
      headers: string[];
      rows: string[][];
      caption: string;
    };
export type RecallCard = {
  id: string;
  title: string;
  prompt: string;
  answer: string;
  explanation: string;
  clinicalCorrelation: string | null;
  commonMistake: string | null;
  source: CheckpointSource[];
};
export type UniversalLearningModule = {
  id: string;
  subject: string;
  systems: string[];
  title: string;
  objective: string;
  href: string;
  boundary: EducationalBoundary;
  revision: string;
  verification: "published-adaptation-specialist-review-pending";
  context: string;
  illustration: LearningIllustration | null;
  cards: RecallCard[];
  questions: CheckpointDefinition[];
  sources: CheckpointSource[];
  relatedConcepts: string[];
};
export type ExamAttempt = {
  id: string;
  at: number;
  subject: string;
  module: string;
  question: string;
  concept: string;
  format: CheckpointDefinition["type"];
  correct: boolean | null;
  assisted: boolean;
  response: number | number[] | { value: string; unit: string } | null;
  statements?: {
    selectedCorrect: number;
    omittedCorrect: number;
    selectedIncorrect: number;
    rejectedIncorrect: number;
  };
};
export type ActiveExam = {
  id: string;
  ids: string[];
  started: number;
  deadline: number | null;
  delayed: boolean;
  current: string | null;
  finished: boolean;
};
