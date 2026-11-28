import type { ActiveQuizSession, Question, QuizMode } from "../../../types";
import { shuffle } from "./shuffle";

type CreateActiveQuizSessionParams = {
  questions: Question[];
  mode: QuizMode;
};

export function createActiveQuizSession({
  questions,
  mode,
}: CreateActiveQuizSessionParams): ActiveQuizSession {
  return {
    id: crypto.randomUUID(),
    mode,
    startedAt: new Date().toISOString(),

    questions: questions.map((question) =>
      question.type === "single-choice" || question.type === "code-output"
        ? { ...question, options: shuffle(question.options) }
        : question,
    ),

    currentQuestionIndex: 0,
    answers: [],
  };
}
