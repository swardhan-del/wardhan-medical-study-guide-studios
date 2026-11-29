"use client";
import { useEffect } from "react";
import { rememberLesson } from "./learning-store";
export function SystemApplicationVisit({ lesson }: { lesson: string }) {
  useEffect(() => {
    const remember = () => rememberLesson(lesson, window.location.hash ? /question-|practice/.test(window.location.hash) ? "practice" : "learn" : undefined);
    remember();
    window.addEventListener("hashchange", remember);
    return () => window.removeEventListener("hashchange", remember);
  }, [lesson]);
  return null;
}
