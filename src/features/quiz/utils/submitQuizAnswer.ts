import type { ActiveQuizSession, PendingQuizAnswer, QuizAnswer } from "../../../types";

type SubmitQuizAnswerParams = {
  session: ActiveQuizSession;
  value: string;
  isCorrect: boolean | null;
  answeredAt?: string;
};

type SubmitQuizAnswerResult = {
  answer: QuizAnswer | PendingQuizAnswer;
  activeSession: ActiveQuizSession;
};

export function submitQuizAnswer({
  session,
  value,
  isCorrect,
  answeredAt = new Date().toISOString(),
}: SubmitQuizAnswerParams): SubmitQuizAnswerResult {
  const currentQuestion = session.questions[session.currentQuestionIndex];

  if (!currentQuestion) {
    throw new Error("Текущий вопрос не найден");
  }

  // Повторный ответ испортил бы статистику по вопросу
  if (session.answers.some((item) => item.questionId === currentQuestion.id)) {
    throw new Error("На этот вопрос уже отвечено");
  }

  const baseAnswer = {
    questionId: currentQuestion.id,
    value,
    answeredAt,
  };
  const answer: QuizAnswer | PendingQuizAnswer = isCorrect === null
    ? { ...baseAnswer, isCorrect: null }
    : { ...baseAnswer, isCorrect };

  return {
    answer,
    activeSession: { ...session, answers: [...session.answers, answer] },
  };
}
