import type { ActiveQuizSession, QuizSession } from "../../../types";

export function completeQuizSession(
  session: ActiveQuizSession,
  completedAt = new Date().toISOString(),
): QuizSession {
  const results = session.questions.map((question) => {
    const answer = session.answers.find(
      (item) => item.questionId === question.id,
    );

    if (!answer) {
      throw new Error(`Нет ответа на вопрос ${question.id}`);
    }
    if (answer.isCorrect === null) {
      throw new Error(`Ответ на вопрос ${question.id} ещё не проверен`);
    }

    return { questionSnapshot: question, answer };
  });

  const totalQuestions = session.questions.length;
  const correctAnswers = results.filter((item) => item.answer.isCorrect).length;

  return {
    id: session.id,
    mode: session.mode,
    startedAt: session.startedAt,
    completedAt,
    totalQuestions,
    correctAnswers,
    percentage: Math.round((correctAnswers / totalQuestions) * 100),
    results,
  };
}
