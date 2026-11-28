import { Check, X } from "lucide-react";

import type { AnswerOption, QuizAnswer } from "../../../../types";
import styles from "./OptionList.module.scss";

interface OptionListProps {
  options: AnswerOption[];
  correctOptionId: string;
  answer?: QuizAnswer;
  disabled?: boolean;
  mono?: boolean; // моноширинный шрифт для вариантов-кода
  onSelect: (optionId: string) => void;
}

export function OptionList({
  options,
  correctOptionId,
  answer,
  disabled = false,
  mono = false,
  onSelect,
}: OptionListProps) {
  const locked = disabled || answer !== undefined;

  return (
    <div className={styles.list}>
      {options.map((option) => {
        let state: "correct" | "incorrect" | "idle" | undefined;

        if (answer) {
          if (option.id === correctOptionId) state = "correct";
          else if (option.id === answer.value) state = "incorrect";
          else state = "idle";
        }

        return (
          <button
            key={option.id}
            type="button"
            className={styles.option}
            data-state={state}
            data-mono={mono || undefined}
            disabled={locked}
            onClick={() => onSelect(option.id)}
          >
            <span>{option.text}</span>
            {state === "correct" && <Check size={20} aria-hidden="true" />}
            {state === "incorrect" && <X size={20} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
