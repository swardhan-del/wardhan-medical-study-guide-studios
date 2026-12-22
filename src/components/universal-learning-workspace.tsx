"use client";
import { useState } from "react";
import type { UniversalLearningModule } from "@/lib/universal-learning-types";
import { courseForSubject } from "@/lib/course-objectives";
import { StudyReel } from "./study-reel";
import { UniversalExamination } from "./universal-examination";
import { UniversalDashboard } from "./universal-dashboard";
import styles from "./universal-learning.module.css";
export function UniversalLearningWorkspace({
  modules,
  initialModule,
  initialCard,
  initialTopic,
  system,
  initialMode = "flashcards",
}: {
  modules: UniversalLearningModule[];
  initialModule?: string;
  initialCard?: string;
  initialTopic?: string;
  system?: string;
  initialMode?: string;
}) {
  const course = courseForSubject(modules[0]?.subject ?? "");
  const [selectedTopic, setSelectedTopic] = useState(course?.topics.find(t => t.id === initialTopic)?.id ?? "");
  const activeTopic = course?.topics.find(t => t.id === selectedTopic);
  const [chosen, setChosen] = useState(
      modules.find((m) => m.id === initialModule && (!activeTopic || activeTopic.lessonIds.includes(m.id)))?.id ??
      activeTopic?.lessonIds.find(id => modules.some(m => m.id === id)) ?? modules[0]?.id ?? "",
    ),
    [mode, setMode] = useState(initialMode),
    [topic, setTopic] = useState(""),
    [requestedCard, setRequestedCard] = useState(initialCard);
  const visible = modules.filter((m) =>
    (!activeTopic || activeTopic.lessonIds.includes(m.id)) &&
    (m.title + " " + m.objective).toLowerCase().includes(topic.toLowerCase()),
  );
  const chosenModule = visible.find((m) => m.id === chosen) ?? visible[0];
  function chooseMode(value: string) {
    setMode(value);
    const url = new URL(location.href);
    url.searchParams.set("mode", value);
    history.replaceState(null, "", url);
  }
  function chooseDeck(value: string) {
    setChosen(value);
    setRequestedCard(undefined);
    const url = new URL(location.href);
    url.searchParams.set("module", value);
    url.searchParams.delete("card");
    history.replaceState(null, "", url);
  }
  return (
    <div className={styles.workspace}>
      <nav className={styles.tabs} aria-label="Learning tools">
        <button
          className="button button-secondary"
          aria-pressed={mode === "flashcards"}
          onClick={() => chooseMode("flashcards")}
        >
          Flashcards
        </button>
        <button
          className="button button-secondary"
          aria-pressed={mode === "exam"}
          onClick={() => chooseMode("exam")}
        >
          Adaptive examination
        </button>
        <button
          className="button button-secondary"
          aria-pressed={mode === "dashboard"}
          onClick={() => chooseMode("dashboard")}
        >
          Performance dashboard
        </button>
      </nav>
      {course && <label>Curriculum topic
        <select value={selectedTopic} onChange={event => {
          const value = event.target.value; setSelectedTopic(value); setRequestedCard(undefined);
          setChosen(course.topics.find(t => t.id === value)?.lessonIds[0] ?? "");
          const url = new URL(location.href);
          if (value) url.searchParams.set("topic", value); else url.searchParams.delete("topic");
          url.searchParams.delete("card"); url.searchParams.delete("module"); history.replaceState(null,"",url);
        }}>
          <option value="">All available topics</option>
          {course.topics.map(t => <option key={t.id} value={t.id}>{t.number}. {t.title}</option>)}
        </select>
      </label>}
      <details>
        <summary>Choose a topic or search</summary>
        <div className={styles.controls}>
          <label>
            Filter topics
            <input
              type="search"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </label>
          {mode === "flashcards" && (
            <label>
              Topic / deck
              <select
                value={chosenModule?.id ?? ""}
                onChange={(e) => chooseDeck(e.target.value)}
              >
                {visible.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </details>
      {!visible.length ? (
        <p role="status">
          No published topics match. Clear the filter or choose another subject.
        </p>
      ) : mode === "flashcards" && chosenModule ? (
        <>
          <h2 className={styles.deckTitle}>{chosenModule.title}</h2>
          <p className="visually-hidden">{chosenModule.objective}</p>
          <StudyReel
            key={chosenModule.subject + chosenModule.id}
            title="Illustrated flashcards"
            deckId={chosenModule.id}
            initialCard={chosenModule.id === initialModule ? requestedCard : undefined}
            subject={chosenModule.subject}
            context={chosenModule.context}
            cards={chosenModule.cards}
            illustration={chosenModule.illustration}
            slides={chosenModule.cards.map((c) => ({
              title: c.title,
              prompt: c.prompt,
              body: c.answer,
            }))}
          />
          <a href={chosenModule.href}>
            Full teaching, practical context and source references
          </a>
        </>
      ) : mode === "exam" ? (
        <UniversalExamination
          key={visible.map((m) => m.id).join("|")}
          modules={visible}
        />
      ) : (
        <UniversalDashboard modules={visible} system={system} />
      )}
    </div>
  );
}
