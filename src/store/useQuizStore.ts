import { create } from "zustand";
import { checkAnswer } from "../features/quiz/utils/checkAnswer";
import type { AnswerCheckResult } from "../features/quiz/utils/checkAnswer";
import { completeQuizSession } from "../features/quiz/utils/completeQuizSession";
import { passingEvaluationScore } from "../features/quiz/quizEvaluation";

import type {
  ActiveQuizSession,
  QuestionEvaluation,
  Question,
  QuestionProgress,
  QuizLength,
  QuizMode,
  QuizSession,
} from "../types";

import { questions } from "../data/questions";

import { createInitialProgress } from "../features/quiz/utils/createInitialProgress";
import { updateQuestionProgress } from "../features/quiz/utils/updateQuestionProgress";
import { selectQuestionsForQuiz } from "../features/quiz/utils/selectQuestionsForQuiz";
import { createActiveQuizSession } from "../features/quiz/utils/createActiveQuizSession";
import { submitQuizAnswer } from "../features/quiz/utils/submitQuizAnswer";

// Описываем состояние и действия хранилища
interface QuizStore {
  progress: Record<string, QuestionProgress>;

  sessions: QuizSession[];
  sessionsCount: number;

  activeSession: ActiveQuizSession | null;

  initializeProgress: () => void;

  recordAnswer: (
    questionId: string,
    isCorrect: boolean,
    answeredAt?: string,
  ) => void;

  addSession: (session: QuizSession) => void;

  prepareQuiz: (
    mode: QuizMode,
    length: QuizLength,
  ) => ReturnType<typeof selectQuestionsForQuiz>;

  startQuiz: (mode: QuizMode, selectedQuestions: Question[]) => void;

  submitAnswer: (value: string, isCorrect: boolean) => void;

  cancelQuiz: () => void;

  goToQuestion: (index: number) => void;
  finishQuiz: (
    evaluations?: ReadonlyMap<string, QuestionEvaluation>,
    selfAssessments?: ReadonlyMap<string, boolean>,
  ) => void;

  // Автоматическая проверка ответа
  checkAndSubmitAnswer: (value: string) => AnswerCheckResult;
}

// Создаём начальный прогресс для всех вопросов
function createProgressMap(): Record<string, QuestionProgress> {
  return Object.fromEntries(
    questions.map((question) => [
      question.id,
      createInitialProgress(question.id),
    ]),
  );
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  progress: createProgressMap(),

  sessions: [],
  sessionsCount: 0,

  activeSession: null,

  finishQuiz: (evaluations, selfAssessments) => {
    const { activeSession: session, progress, sessions } = get();

    if (!session) {
      throw new Error("Нет активного теста");
    }

    const updatedProgress = { ...progress };
    const selfCheckIds = new Set(session.questions
      .filter(({ type }) => type === "long-answer" || type === "code-task")
      .map(({ id }) => id));
    const answers = session.answers.map((answer) => {
      if (answer.isCorrect !== null) return answer;
      const evaluation = evaluations?.get(answer.questionId);
      const selfAssessment = selfCheckIds.has(answer.questionId) ? selfAssessments?.get(answer.questionId) : undefined;
      if (!evaluation && selfAssessment === undefined) {
        throw new Error(`Ответ на вопрос ${answer.questionId} ещё не проверен`);
      }

      const isCorrect = evaluation
        ? ("provider" in evaluation ? evaluation.verdict === "passed" : evaluation.score >= passingEvaluationScore)
        : selfAssessment === true;
      const previous = progress[answer.questionId] ?? createInitialProgress(answer.questionId);
      updatedProgress[answer.questionId] = updateQuestionProgress({
        progress: previous,
        isCorrect,
        answeredAt: answer.answeredAt,
      });
      if (!evaluation) return { ...answer, selfAssessed: true as const, isCorrect };
      return "provider" in evaluation
        ? { ...answer, codeEvaluation: evaluation, isCorrect }
        : { ...answer, evaluation, isCorrect };
    });

    const completedSession = completeQuizSession({ ...session, answers });

    set({
      activeSession: null,
      progress: updatedProgress,
      sessions: [completedSession, ...sessions],
      sessionsCount: get().sessionsCount + 1,
    });
  },

  goToQuestion: (index) => {
    set((state) => {
      const session = state.activeSession;

      if (!session) return state;
      if (index < 0 || index >= session.questions.length) return state;
      if (index > session.answers.length) return state;

      return { activeSession: { ...session, currentQuestionIndex: index } };
    });
  },

  // Добавляем прогресс для новых вопросов
  initializeProgress: () => {
    set((state) => {
      const updatedProgress = { ...state.progress };

      questions.forEach((question) => {
        if (!updatedProgress[question.id]) {
          updatedProgress[question.id] = createInitialProgress(question.id);
        }
      });

      return { progress: updatedProgress };
    });
  },

  // Обновляем прогресс отдельного вопроса
  recordAnswer: (questionId, isCorrect, answeredAt) => {
    set((state) => {
      const currentProgress =
        state.progress[questionId] ?? createInitialProgress(questionId);

      const updatedProgress = updateQuestionProgress({
        progress: currentProgress,
        isCorrect,
        answeredAt,
      });

      return {
        progress: {
          ...state.progress,
          [questionId]: updatedProgress,
        },
      };
    });
  },

  // Добавляем завершённый тест в историю
  addSession: (session) => {
    set((state) => ({
      sessions: [session, ...state.sessions],
      sessionsCount: state.sessionsCount + 1,
    }));
  },

  // Подготавливаем вопросы для нового теста
  prepareQuiz: (mode, length) => {
    const { progress } = get();

    return selectQuestionsForQuiz({
      questions,
      progress,
      mode,
      length,
    });
  },

  // Создаём текущую сессию
  startQuiz: (mode, selectedQuestions) => {
    if (selectedQuestions.length === 0) {
      throw new Error("Нельзя начать тест без вопросов");
    }

    const session = createActiveQuizSession({
      questions: selectedQuestions,
      mode,
    });

    set({ activeSession: session });
  },

  // Принимаем ответ пользователя
  submitAnswer: (value, isCorrect) => {
    const state = get();
    const session = state.activeSession;

    if (!session) {
      throw new Error("Нет активного теста");
    }

    const currentQuestion = session.questions[session.currentQuestionIndex];

    if (!currentQuestion) {
      throw new Error("Текущий вопрос не найден");
    }

    const result = submitQuizAnswer({
      session,
      value,
      isCorrect,
    });

    const currentProgress =
      state.progress[currentQuestion.id] ??
      createInitialProgress(currentQuestion.id);

    const updatedProgress = updateQuestionProgress({
      progress: currentProgress,
      isCorrect,
      answeredAt: result.answer.answeredAt,
    });

    set((currentState) => ({
      activeSession: result.activeSession,

      progress: {
        ...currentState.progress,
        [currentQuestion.id]: updatedProgress,
      },
    }));
  },

  // Закрытые вопросы проверяем сразу, остальные сохраняем до конца тренировки.
  checkAndSubmitAnswer: (value) => {
    const session = get().activeSession;

    if (!session) {
      throw new Error("Нет активного теста");
    }

    const currentQuestion = session.questions[session.currentQuestionIndex];

    if (!currentQuestion) {
      throw new Error("Текущий вопрос не найден");
    }

    const result = checkAnswer(currentQuestion, value);

    if (result.isCorrect === null) {
      const { activeSession } = submitQuizAnswer({ session, value, isCorrect: null });
      const nextIndex = Math.min(session.currentQuestionIndex + 1, session.questions.length - 1);
      set({ activeSession: { ...activeSession, currentQuestionIndex: nextIndex } });
    } else {
      get().submitAnswer(value, result.isCorrect);
    }

    return result;
  },

  // Отменяем текущий тест
  cancelQuiz: () => {
    set({ activeSession: null });
  },
}));
