import type { QuizMode } from "../../types";

export const modes: { value: QuizMode; label: string; description: string }[] = [
  { value: "easy", label: "Лёгкие", description: "Вопросы, которые ты уже освоил" },
  { value: "medium", label: "Обычные", description: "Основная тренировка новых знаний" },
  { value: "deadly", label: "Сложные", description: "Вопросы, в которых были ошибки" },
];

export const modeLabels = Object.fromEntries(
  modes.map((mode) => [mode.value, mode.label]),
) as Record<QuizMode, string>;
