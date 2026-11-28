import { useState, type SubmitEventHandler } from "react";

import type {
  QuizAnswer,
  ShortAnswerQuestion as ShortAnswerQuestionType,
} from "../../../../types";
import { Button } from "../../../../components/Button/Button";
import styles from "./questions.module.scss";

interface ShortAnswerQuestionProps {
  question: ShortAnswerQuestionType;
  answer?: QuizAnswer;
  onAnswer: (value: string) => void;
  disabled?: boolean;
}

export function ShortAnswerQuestion({
  question,
  answer,
  onAnswer,
  disabled = false,
}: ShortAnswerQuestionProps) {
  const [value, setValue] = useState("");

  const locked = disabled || answer !== undefined;
  const state = answer ? (answer.isCorrect ? "correct" : "incorrect") : undefined;
  const correctAnswer = question.acceptedAnswers[0];

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();

    if (!value.trim() || locked) return;

    onAnswer(value);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        data-state={state}
        type="text"
        value={answer ? answer.value : value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Введите ответ..."
        disabled={locked}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
      />

      {answer && !answer.isCorrect && correctAnswer && (
        <p className={styles.correctAnswer}>
          Правильный ответ: <strong>{correctAnswer}</strong>
        </p>
      )}

      {!locked && (
        <Button type="submit" fullWidth disabled={!value.trim()}>
          Ответить
        </Button>
      )}
    </form>
  );
}
