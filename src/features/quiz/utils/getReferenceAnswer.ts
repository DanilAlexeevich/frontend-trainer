import type { Question } from "../../../types";

export function getReferenceAnswer(question: Question): string | undefined {
  switch (question.type) {
    case "single-choice":
    case "code-output":
      return question.options.find(({ id }) => id === question.correctOptionId)?.text;
    case "short-answer":
      return question.acceptedAnswers.join(", ");
    case "long-answer":
      return question.referenceAnswer;
    case "code-task":
      return undefined;
  }
}
