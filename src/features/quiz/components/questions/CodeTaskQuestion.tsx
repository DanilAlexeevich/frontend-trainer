import { useState, type SubmitEventHandler } from "react";

import type {
  CodeTaskQuestion as CodeTaskQuestionType,
  PendingQuizAnswer,
  QuizAnswer,
} from "../../../../types";
import { Button } from "../../../../components/Button/Button";
import { CodeEditor } from "./CodeEditor";
import styles from "./questions.module.scss";

interface CodeTaskQuestionProps {
  question: CodeTaskQuestionType;
  answer?: QuizAnswer | PendingQuizAnswer;
  onAnswer: (value: string) => void;
  disabled?: boolean;
}

export function CodeTaskQuestion({
  question,
  answer,
  onAnswer,
  disabled = false,
}: CodeTaskQuestionProps) {
  const [code, setCode] = useState(question.starterCode ?? "");

  const locked = disabled || answer !== undefined;
  const state = typeof answer?.isCorrect === "boolean"
    ? (answer.isCorrect ? "correct" : "incorrect")
    : undefined;
  const hasSolution = code.trim() !== "" && code.trim() !== question.starterCode?.trim();

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();

    if (!hasSolution || locked) return;

    onAnswer(code);
  };

  return (
    <div className={styles.root}>
      {question.requirements.length > 0 && (
        <div className={styles.requirements}>
          <p className={styles.caption}>Требования</p>
          <ul className={styles.requirementList}>
            {question.requirements.map((requirement, index) => (
              <li key={index}>{requirement}</li>
            ))}
          </ul>
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit}>
        <CodeEditor
          language={question.language ?? "js"}
          state={state}
          value={answer ? answer.value : code}
          onChange={setCode}
          readOnly={locked}
        />

        {!locked && (
          <Button type="submit" fullWidth disabled={!hasSolution}>
            Отправить решение
          </Button>
        )}
      </form>
    </div>
  );
}
