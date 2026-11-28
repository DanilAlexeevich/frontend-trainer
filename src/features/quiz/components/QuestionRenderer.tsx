import type { PendingQuizAnswer, Question, QuizAnswer } from "../../../types";

import { SingleChoiceQuestion } from "./questions/SingleChoiceQuestion";
import { CodeOutputQuestion } from "./questions/CodeOutputQuestion";
import { ShortAnswerQuestion } from "./questions/ShortAnswerQuestion";
import { LongAnswerQuestion } from "./questions/LongAnswerQuestion";
import { CodeTaskQuestion } from "./questions/CodeTaskQuestion";

interface QuestionRendererProps {
  question: Question;
  answer?: QuizAnswer | PendingQuizAnswer;
  onAnswer: (value: string) => void;
  disabled?: boolean;
}

export function QuestionRenderer({
  question,
  answer,
  onAnswer,
  disabled = false,
}: QuestionRendererProps) {
  const props = { answer: answer?.isCorrect === null ? undefined : answer, onAnswer, disabled };

  switch (question.type) {
    case "single-choice":
      return <SingleChoiceQuestion question={question} {...props} />;
    case "code-output":
      return <CodeOutputQuestion question={question} {...props} />;
    case "short-answer":
      return <ShortAnswerQuestion question={question} {...props} />;
    case "long-answer":
      return <LongAnswerQuestion {...props} answer={answer} />;
    case "code-task":
      return <CodeTaskQuestion question={question} {...props} answer={answer} />;
    default: {
      const exhaustiveCheck: never = question;
      return exhaustiveCheck;
    }
  }
}
