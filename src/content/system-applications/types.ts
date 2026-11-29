export type QuestionSeed = readonly [prompt: string, answer: string, reason: string, wrongOne: string, feedbackOne: string, wrongTwo: string, feedbackTwo: string];
export type ApplicationVisual = {
  kind: "sequence" | "comparison" | "bars";
  labels: readonly string[];
  baseline: readonly (string | number)[];
  changed: readonly (string | number)[];
  change: string;
  conclusion: string;
  units?: string;
};
export type ApplicationSeed = {
  subject: string; system: string; lesson: string; title: string; objective: string;
  context: string; visual: ApplicationVisual;
  checks: readonly [QuestionSeed, QuestionSeed];
  reflection: readonly [prompt: string, model: string];
  related?: readonly string[];
};
export const defineApplications = (subject: string, rows: Omit<ApplicationSeed, "subject">[]): ApplicationSeed[] =>
  rows.map(row => ({ ...row, subject }));
