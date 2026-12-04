import { useEffect, useState } from "react";
import correctUrl from "./sounds/correct.wav";
import incorrectUrl from "./sounds/incorrect.wav";
// Adapted from remaxim's CC0 “Short wind sound”: https://opengameart.org/content/short-wind-sound
import swipeUrl from "./sounds/swipe.wav";

const storageKey = "frontend-trainer-quiz-sound";
type Sound = "correct" | "incorrect" | "swipe";

let clips: Record<Sound, HTMLAudioElement> | undefined;

function getClips() {
  return clips ??= {
    correct: new Audio(correctUrl),
    incorrect: new Audio(incorrectUrl),
    swipe: new Audio(swipeUrl),
  };
}

export function useQuizSounds() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(storageKey) !== "off";
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (enabled) getClips();
  }, [enabled]);

  function play(sound: Sound) {
    if (!enabled) return;
    const clip = getClips()[sound];
    clip.currentTime = 0;
    // Safari can decline playback when audio is interrupted.
    void clip.play().catch(() => {});
  }

  function toggle() {
    if (enabled && clips) {
      Object.values(clips).forEach((clip) => clip.pause());
    }
    setEnabled(!enabled);
    try {
      localStorage.setItem(storageKey, enabled ? "off" : "on");
    } catch {
      // The switch still works for the current quiz.
    }
  }

  return { enabled, play, toggle };
}
