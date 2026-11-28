import { useState, type SubmitEventHandler } from "react";

import { Button } from "../../../../components/Button/Button";
import type { PendingQuizAnswer, QuizAnswer } from "../../../../types";
import { evaluationAnswerMaxLength } from "../../quizEvaluation";
import styles from "./questions.module.scss";

interface LongAnswerQuestionProps {
  answer?: QuizAnswer | PendingQuizAnswer;
  onAnswer: (value: string) => void;
  disabled?: boolean;
}

export function LongAnswerQuestion({
  answer,
  onAnswer,
  disabled = false,
}: LongAnswerQuestionProps) {
  const [value, setValue] = useState("");
  const displayedValue = answer?.value ?? value;
  const locked = disabled || answer !== undefined;
  const state = typeof answer?.isCorrect === "boolean"
    ? (answer.isCorrect ? "correct" : "incorrect")
    : undefined;

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    if (!locked && value.trim()) onAnswer(value.trim());
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.autoSize}>
        <textarea
          className={styles.writtenAnswer}
          data-state={state}
          aria-label="Развёрнутый ответ"
          placeholder="Ответь своими словами…"
          rows={5}
          maxLength={evaluationAnswerMaxLength}
          value={displayedValue}
          onChange={(event) => setValue(event.target.value)}
          readOnly={locked}
        />
        <div className={styles.answerMeasure} aria-hidden="true">{displayedValue}</div>
      </div>

      {!locked && (
        <Button type="submit" fullWidth disabled={!value.trim()}>
          Отправить ответ
        </Button>
      )}
    </form>
  );
}
