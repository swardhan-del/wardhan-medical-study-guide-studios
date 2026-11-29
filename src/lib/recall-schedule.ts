export type RecallRating = "again" | "hard" | "good" | "easy";
export type RecallReview = {
  at: number;
  dueAt: number;
  interval: number;
  reviews: number;
  rating: RecallRating;
};
export type RecallReviews = Record<string, RecallReview>;
const day = 86400000;

/** Self-reported recall is scheduled independently of objective quiz evidence. */
export function scheduleRecall(
  previous: RecallReview | undefined,
  rating: RecallRating,
  now: number,
): RecallReview {
  const early = previous && now < previous.dueAt;
  const interval =
    rating === "again"
      ? 600000
      : rating === "hard"
        ? day
        : Math.min(
            30 * day,
            Math.max(
              rating === "easy" ? 4 * day : day,
              (previous?.interval ?? 0) * (rating === "easy" ? 3 : 2),
            ),
          );
  return {
    at: now,
    dueAt:
      early && rating !== "again"
        ? Math.min(previous.dueAt, now + interval)
        : now + interval,
    interval: early && rating !== "again" ? previous.interval : interval,
    reviews: Math.min(1000000, (previous?.reviews ?? 0) + 1),
    rating,
  };
}

export function recallQueue(
  ids: readonly string[],
  reviews: RecallReviews,
  now: number,
) {
  return ids
    .filter((id) => !reviews[id] || reviews[id].dueAt <= now)
    .sort((a, b) => {
      const left = reviews[a],
        right = reviews[b];
      return (
        (left ? 0 : 1) - (right ? 0 : 1) ||
        (left?.dueAt ?? 0) - (right?.dueAt ?? 0)
      );
    });
}

export function parseRecall(
  value: unknown,
  lessons: readonly string[],
): RecallReviews {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const allowed = new Set(lessons),
    clean: RecallReviews = {};
  for (const [id, entry] of Object.entries(value).slice(0, 5000)) {
    const split = id.lastIndexOf(":"),
      lesson = id.slice(0, split),
      index = id.slice(split + 1);
    if (
      !allowed.has(lesson) ||
      !/^(?:[0-9]|[1-5][0-9]|6[0-3])$/.test(index) ||
      !entry ||
      typeof entry !== "object"
    )
      continue;
    const e = entry as Record<string, unknown>;
    const valid = (n: unknown, max: number) =>
      typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= max;
    if (
      !valid(e.at, 8640000000000000) ||
      !valid(e.dueAt, 8640000000000000) ||
      !valid(e.interval, 30 * day) ||
      !valid(e.reviews, 1000000) ||
      !["again", "hard", "good", "easy"].includes(String(e.rating))
    )
      continue;
    clean[id] = {
      at: e.at as number,
      dueAt: e.dueAt as number,
      interval: e.interval as number,
      reviews: e.reviews as number,
      rating: e.rating as RecallRating,
    };
  }
  return clean;
}
