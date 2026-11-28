import type {
  CodeOutputQuestion as CodeOutputQuestionType,
  QuizAnswer,
} from "../../../../types";
import { CodeBlock } from "../CodeBlock";
import { OptionList } from "./OptionList";
import styles from "./questions.module.scss";

interface CodeOutputQuestionProps {
  question: CodeOutputQuestionType;
  answer?: QuizAnswer;
  onAnswer: (value: string) => void;
  disabled?: boolean;
}

export function CodeOutputQuestion({
  question,
  answer,
  onAnswer,
  disabled = false,
}: CodeOutputQuestionProps) {
  return (
    <div className={styles.root}>
      <CodeBlock code={question.code} language={question.language} />

      <OptionList
        mono
        options={question.options}
        correctOptionId={question.correctOptionId}
        answer={answer}
        disabled={disabled}
        onSelect={onAnswer}
      />
    </div>
  );
}
