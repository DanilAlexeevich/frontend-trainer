import type {
  QuizAnswer,
  SingleChoiceQuestion as SingleChoiceQuestionType,
} from "../../../../types";
import { OptionList } from "./OptionList";

interface SingleChoiceQuestionProps {
  question: SingleChoiceQuestionType;
  answer?: QuizAnswer;
  onAnswer: (value: string) => void;
  disabled?: boolean;
}

export function SingleChoiceQuestion({
  question,
  answer,
  onAnswer,
  disabled = false,
}: SingleChoiceQuestionProps) {
  return (
    <OptionList
      options={question.options}
      correctOptionId={question.correctOptionId}
      answer={answer}
      disabled={disabled}
      onSelect={onAnswer}
    />
  );
}
