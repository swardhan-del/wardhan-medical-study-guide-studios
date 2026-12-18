"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useLearning, recordRecall } from "./learning-store";
import { recallQueue, type RecallRating } from "@/lib/recall-schedule";
import type {
  LearningIllustration,
  RecallCard,
} from "@/lib/universal-learning-types";
import dynamic from "next/dynamic";
const UniversalIllustration = dynamic(() =>
  import("./universal-illustration").then((m) => m.UniversalIllustration),
);
export function StudyReel({
  title,
  slides,
  deckId,
  initialCard,
  cards,
  illustration,
  subject,
  context,
}: {
  title: string;
  slides: { title: string; body: string; prompt?: string }[];
  deckId?: string;
  initialCard?: string;
  cards?: RecallCard[];
  illustration?: LearningIllustration | null;
  subject?: string;
  context?: string;
}) {
  const { ready, persistent, data } = useLearning();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [practice, setPractice] = useState(!!deckId);
  const [round, setRound] = useState(() => slides.map((_, i) => i));
  const [finished, setFinished] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [checks, setChecks] = useState<
    Record<number, RecallRating | "explained">
  >({});
  const initialized = useRef(false);
  const region = useRef<HTMLElement>(null);
  const [resetPending, setResetPending] = useState(false),
    [lowEnergy, setLowEnergy] = useState(false),
    [fullscreenMessage, setFullscreenMessage] = useState("");
  const [filter, setFilter] = useState("due");
  const [printSelection, setPrintSelection] = useState<number[]>([]);
  useEffect(() => {
    if (!deckId || !ready || initialized.current) return;
    initialized.current = true;
    const ids = slides.map((_, i) => deckId + ":" + i);
    const due = recallQueue(ids, data.recall ?? {}, Date.now()).map((id) =>
      ids.indexOf(id),
    );
    const requested = cards?.findIndex((card) => card.id === initialCard) ?? -1;
    queueMicrotask(() => {
      // A scheduled link may intentionally open a future review. Keep the
      // canonical deck order and make the complete-deck selection explicit.
      if (requested >= 0) {
        setFilter("all");
        setRound(slides.map((_, i) => i));
        setIndex(requested);
        setFinished(false);
      } else {
        setRound(due);
        setIndex(0);
        setFinished(!due.length);
      }
      setRevealed(false);
    });
  }, [deckId, initialCard, cards, ready, slides, data.recall]);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusRequested = useRef(false);
  const id = useId();
  const AnswerPanel = deckId ? "div" : "p";
  function positionsFor(value: string) {
    const ids = slides.map((_, i) => deckId + ":" + i),
      reviews = data.recall ?? {};
    return value === "due"
      ? recallQueue(ids, reviews, Date.now()).map((id) => ids.indexOf(id))
      : slides
          .map((_, i) => i)
          .filter(
            (i) =>
              value === "all" ||
              (value === "new"
                ? !reviews[ids[i]]
                : ["again", "hard"].includes(reviews[ids[i]]?.rating)),
          );
  }
  useEffect(() => {
    if (!focusRequested.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    focusRequested.current = false;
  }, [index, finished, practice, round]);
  if (!slides.length) return null;
  const activeIndex = practice ? (round[index] ?? 0) : index;
  const slide = slides[activeIndex] ?? slides[0];
  const weaker = round.filter(
    (position) => checks[position] === "again" || checks[position] === "hard",
  );
  const explained = round.filter((position) =>
    ["explained", "good", "easy"].includes(checks[position]),
  ).length;
  const nextDue = deckId
    ? Math.min(
        ...slides.flatMap((_, i) =>
          data.recall?.[deckId + ":" + i]
            ? [data.recall[deckId + ":" + i].dueAt]
            : [],
        ),
      )
    : Infinity;
  function rate(rating: RecallRating) {
    if (!deckId || !ready) return;
    recordRecall(deckId, activeIndex, rating);
    setChecks((previous) => ({ ...previous, [activeIndex]: rating }));
  }
  function move(next: number) {
    focusRequested.current = true;
    setIndex(next);
    setRevealed(false);
  }
  function startRound(positions: number[]) {
    focusRequested.current = true;
    setPractice(true);
    setRound(positions);
    setIndex(0);
    setRevealed(false);
    setFinished(!positions.length);
    setDrafts({});
    setChecks({});
  }
  const revealButton = (
    <button
      className="button button-secondary"
      aria-expanded={revealed || lowEnergy}
      aria-controls={id + "-answer"}
      onClick={() => {
        setLowEnergy(false);
        setRevealed(!(revealed || lowEnergy));
      }}
    >
      {revealed || lowEnergy ? "Hide answer" : "Reveal answer"}
    </button>
  );
  const draftEditor = (
    <div className="saved-recall">
      <label htmlFor={id + "-draft"}>My answer, before comparing</label>
      <textarea
        id={id + "-draft"}
        rows={4}
        maxLength={5000}
        value={drafts[activeIndex] ?? ""}
        onChange={(event) =>
          setDrafts((previous) => ({
            ...previous,
            [activeIndex]: event.target.value,
          }))
        }
        aria-describedby={id + "-privacy"}
      />
      <p id={id + "-privacy"} className="muted-note">
        You can also answer aloud. Drafts and self-checks stay in this tab for
        this visit and clear on reload. They are not sent for AI grading or
        added to your quiz score.
      </p>
    </div>
  );
  return (
    <section
      ref={region}
      className="study-reel study-panel"
      id="recap"
      aria-labelledby={id}
      data-persistent-recall={deckId ? "true" : undefined}
    >
      {!deckId && (
        <p className="eyebrow">Active recall · answer before revealing</p>
      )}
      <h2 id={id} className={deckId ? "visually-hidden" : undefined}>
        {title}
      </h2>
      {!deckId && (
        <p>
          Use the published explanations as model answers. Practise explaining
          each idea before comparing your response.
        </p>
      )}

      {deckId && (
        <details data-deck-controls>
          <summary>Deck controls</summary>
          <div className="action-row">
            <label>
              Review cards
              <select
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  startRound(positionsFor(e.target.value));
                }}
              >
                <option value="due">New and due cards</option>
                <option value="missed">Requiring revision</option>
                <option value="new">Unattempted cards</option>
                <option value="all">Complete deck</option>
              </select>
            </label>
            <label>
              Jump to card
              <select
                aria-label="Jump to card"
                value={round.length ? activeIndex : ""}
                disabled={!round.length}
                onChange={(e) => {
                  const target = round.indexOf(Number(e.target.value));
                  if (target < 0) return;
                  setFinished(false);
                  move(target);
                }}
              >
                {!round.length && <option value="">No matching cards</option>}
                {round.map((i) => (
                  <option key={i} value={i}>
                    {i + 1}. {slides[i].title}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="button button-secondary"
              disabled={!round.length}
              onClick={() => {
                const shuffled = [...round];
                for (let i = shuffled.length - 1; i > 0; i--) {
                  const n =
                    crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
                  [shuffled[i], shuffled[n]] = [shuffled[n], shuffled[i]];
                }
                startRound(shuffled);
              }}
            >
              Shuffle deck
            </button>
            <button
              className="button button-secondary"
              disabled={!round.length}
              onClick={() => {
                setFinished(false);
                move(
                  crypto.getRandomValues(new Uint32Array(1))[0] % round.length,
                );
              }}
            >
              Random card
            </button>
            <button
              className="button button-secondary"
              onClick={() => setResetPending(true)}
            >
              Reset current session
            </button>
            <button
              className="button button-secondary"
              onClick={async () => {
                try {
                  if (document.fullscreenElement)
                    await document.exitFullscreen();
                  else if (region.current?.requestFullscreen)
                    await region.current.requestFullscreen();
                  else
                    setFullscreenMessage(
                      "Fullscreen is unavailable in this browser; all study controls remain usable here.",
                    );
                } catch {
                  setFullscreenMessage(
                    "Fullscreen was unavailable. Continue studying on this page.",
                  );
                }
              }}
            >
              Full-screen study
            </button>
            <label>
              <input
                type="checkbox"
                checked={lowEnergy}
                onChange={(e) => setLowEnergy(e.target.checked)}
              />{" "}
              Low-energy mode: show illustrated answers
            </label>
            <label>
              <input
                type="checkbox"
                checked={round.length > 0 && printSelection.includes(activeIndex)}
                disabled={!round.length}
                onChange={(e) =>
                  setPrintSelection((previous) =>
                    e.target.checked
                      ? [...previous, activeIndex]
                      : previous.filter((i) => i !== activeIndex),
                  )
                }
              />{" "}
              Include this card in my custom print selection
            </label>
            {resetPending && (
              <div role="group" aria-label="Confirm session reset">
                <p>
                  Restart this round? Your saved reviews and quiz history will
                  be preserved.
                </p>
                <button
                  className="button button-secondary"
                  onClick={() => {
                    startRound(positionsFor(filter));
                    setResetPending(false);
                  }}
                >
                  Confirm restart
                </button>
                <button
                  className="button button-secondary"
                  onClick={() => setResetPending(false)}
                >
                  Cancel
                </button>
              </div>
            )}
            {fullscreenMessage && <p role="status">{fullscreenMessage}</p>}
          </div>
        </details>
      )}
      {!deckId && (
        <div className="action-row">
          {!practice && (
            <button
              className="button button-primary"
              onClick={() => startRound(slides.map((_, i) => i))}
            >
              Practise these cards
            </button>
          )}
          {practice && (
            <button
              className="button button-secondary"
              onClick={() => {
                focusRequested.current = true;
                setPractice(false);
                setFinished(false);
                setIndex(0);
                setRevealed(false);
              }}
            >
              Browse the cards
            </button>
          )}
        </div>
      )}
      {finished ? (
        <div className="reel-frame">
          <h3 ref={heading} tabIndex={-1}>
            Your recall round
          </h3>
          <p role="status">
            {explained} of {round.length} prompts self-checked as explained;{" "}
            {weaker.length} need more practice.
          </p>
          {deckId && !round.length && (
            <p>
              No cards match this review selection.{" "}
              {filter === "due" && Number.isFinite(nextDue)
                ? "Next review: " + new Date(nextDue).toLocaleString() + "."
                : "Choose another subject or system."}
            </p>
          )}
          <p>
            These are your own checks, not an automatic accuracy assessment or
            an examination score. Compare your reasoning with the model and
            revisit anything uncertain.
          </p>
          {weaker.length > 0 && (
            <>
              <h4>Revisit these ideas</h4>
              <ul>
                {weaker.map((position) => (
                  <li key={position}>{slides[position].title}</li>
                ))}
              </ul>
            </>
          )}
          <div className="action-row">
            {weaker.length > 0 && (
              <button
                className="button button-primary"
                onClick={() => startRound(weaker)}
              >
                Practise weaker cards
              </button>
            )}
            <button
              className="button button-secondary"
              onClick={() => {
                setFilter("all");
                startRound(slides.map((_, i) => i));
              }}
            >
              Try all cards again
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="reel-frame">
            <p className="reel-counter" role="status">
              {practice ? "Prompt" : "Card"} {index + 1} of{" "}
              {practice ? round.length : slides.length}
            </p>
            <h3 ref={heading} tabIndex={-1}>
              {deckId ? (slide.prompt ?? slide.title) : slide.title}
            </h3>
            {!deckId && (
              <p>
                {slide.prompt ??
                  `Without looking back, explain “${slide.title}” and give the reason it matters.`}
              </p>
            )}

            {deckId && revealButton}
            {deckId && illustration && (
              <UniversalIllustration
                illustration={illustration}
                labelled={revealed || lowEnergy}
              />
            )}
            {practice &&
              (deckId ? (
                <details>
                  <summary>Write an answer (optional)</summary>
                  {draftEditor}
                </details>
              ) : (
                draftEditor
              ))}
            {!deckId && revealButton}
            <AnswerPanel id={id + "-answer"} hidden={!revealed && !lowEnergy}>
              {deckId ? <p>{slide.body}</p> : slide.body}
              {deckId && cards?.[activeIndex] && (
                <>
                  <p>{cards[activeIndex].explanation}</p>
                  {cards[activeIndex].commonMistake && (
                    <p>
                      <strong>Common mistake:</strong>{" "}
                      {cards[activeIndex].commonMistake}
                    </p>
                  )}
                  {cards[activeIndex].clinicalCorrelation && (
                    <p>{cards[activeIndex].clinicalCorrelation}</p>
                  )}
                  {context && (
                    <details>
                      <summary>Case, assumptions and teaching context</summary>
                      <p>{context}</p>
                    </details>
                  )}
                  <details>
                    <summary>Sources and scope</summary>{" "}
                    <ul>
                      {cards[activeIndex].source.map((source, i) => (
                        <li key={i}>
                          {source.url ? (
                            <a href={source.url}>{source.title}</a>
                          ) : (
                            source.title
                          )}
                          {source.locator && " — " + source.locator}
                        </li>
                      ))}
                    </ul>
                  </details>
                </>
              )}
            </AnswerPanel>
            {practice && (revealed || lowEnergy) && (
              <div className="recall-self-check">
                <p>
                  Compare with the model: did you explain the main idea and its
                  reasoning?
                </p>
                {deckId ? (
                  <div
                    className="action-row"
                    role="group"
                    aria-label="Rate flashcard recall"
                  >
                    <button
                      className="button button-secondary"
                      disabled={!ready || !!checks[activeIndex]}
                      onClick={() => rate("again")}
                    >
                      Again · 10 minutes
                    </button>
                    <button
                      className="button button-secondary"
                      disabled={!ready || !!checks[activeIndex]}
                      onClick={() => rate("hard")}
                    >
                      Hard · 1 day
                    </button>
                    <button
                      className="button button-secondary"
                      disabled={!ready || !!checks[activeIndex]}
                      onClick={() => rate("good")}
                    >
                      Good
                    </button>
                    <button
                      className="button button-secondary"
                      disabled={!ready || !!checks[activeIndex]}
                      onClick={() => rate("easy")}
                    >
                      Easy
                    </button>
                  </div>
                ) : (
                  <div className="action-row">
                    <button
                      className="button button-secondary"
                      aria-pressed={checks[activeIndex] === "again"}
                      onClick={() =>
                        setChecks((previous) => ({
                          ...previous,
                          [activeIndex]: "again",
                        }))
                      }
                    >
                      Needs more practice
                    </button>
                    <button
                      className="button button-secondary"
                      aria-pressed={checks[activeIndex] === "explained"}
                      onClick={() =>
                        setChecks((previous) => ({
                          ...previous,
                          [activeIndex]: "explained",
                        }))
                      }
                    >
                      I can explain this
                    </button>
                  </div>
                )}
                <p role="status">
                  {deckId && checks[activeIndex]
                    ? "Review saved. Next due: " +
                      new Date(
                        data.recall?.[deckId + ":" + activeIndex]?.dueAt ?? 0,
                      ).toLocaleString() +
                      "."
                    : checks[activeIndex] === "again"
                      ? "Marked for another practice round. Revisit the model, then try explaining it without looking."
                      : checks[activeIndex] === "explained"
                        ? "Self-check recorded for this round. Revisit the idea after a break to check your recall."
                        : "Choose a self-check before continuing."}
                </p>
              </div>
            )}
          </div>
          <div className="reel-controls">
            <button
              className="button button-secondary"
              disabled={index === 0}
              onClick={() => move(index - 1)}
            >
              Previous card
            </button>
            {practice ? (
              <button
                className="button button-primary"
                disabled={!checks[activeIndex]}
                onClick={() => {
                  if (index < round.length - 1) move(index + 1);
                  else {
                    focusRequested.current = true;
                    setFinished(true);
                  }
                }}
              >
                {index === round.length - 1
                  ? "Finish recall round"
                  : "Next card"}
              </button>
            ) : (
              <button
                className="button button-primary"
                disabled={index === slides.length - 1}
                onClick={() => move(index + 1)}
              >
                Next card
              </button>
            )}
          </div>
        </>
      )}
      {deckId && (
        <p role="status">
          {!ready
            ? "Loading your flashcard reviews…"
            : persistent
              ? "Reviews save in this browser."
              : "Storage is unavailable: reviews last only for this open session."}{" "}
          Ratings are self-assessment, separate from quiz scores.
        </p>
      )}
      <p className="muted-note">
        The cards advance only when you choose. Return after a break for another
        attempt; a successful self-check does not prove mastery.
      </p>
      {deckId && subject && (
        <p>
          <a
            href={`/study/print?scope=${encodeURIComponent(subject)}&module=${encodeURIComponent(deckId)}`}
          >
            Print this complete foldable deck / download PDF
          </a>{" "}
          ·{" "}
          {round.length > 0 && (
            <>
              <a
                href={`/study/print?scope=${encodeURIComponent(subject)}&module=${encodeURIComponent(deckId)}&cards=${round.join(",")}`}
              >
                Print this review selection
              </a>{" "}
              ·{" "}
            </>
          )}
          <a href={`/study/print?scope=${encodeURIComponent(subject)}`}>
            Export the complete available subject
          </a>
          {printSelection.length > 0 && (
            <>
              {" "}
              ·{" "}
              <a
                href={`/study/print?scope=${encodeURIComponent(subject)}&module=${encodeURIComponent(deckId)}&cards=${printSelection.join(",")}`}
              >
                Print my {printSelection.length} selected cards
              </a>
            </>
          )}
        </p>
      )}
      <noscript>
        <p>
          Interactive controls require JavaScript. All recall models remain
          readable:
        </p>
        {slides.map((slide, i) => (
          <details key={i}>
            <summary>{slide.prompt ?? slide.title}</summary>
            <p>{slide.body}</p>
          </details>
        ))}
      </noscript>
    </section>
  );
}
