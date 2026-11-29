import registry from "../content/learning-registry.json" with { type: "json" };

/** Lossless projection; browser storage continues to use the original string identities. */
export const questionLessons: Record<string, string> = Object.fromEntries(
  registry.learningQuestionIds.flatMap((id, index) => {
    const lesson = registry.learningLessonIds[registry.questionLessonIndexes[index]];
    return lesson ? [[id, lesson]] : [];
  }),
);
