import type { ActiveQuizSession, QuestionProgress, QuizSession } from "../../types/index.ts";

export const quizStatePath = "/api/quiz-state";
export const quizHistoryPath = "/api/quiz-history";

export interface StoredQuizState {
  progress: Record<string, QuestionProgress>;
  activeSession: ActiveQuizSession | null;
}

export interface QuizStateResponse {
  revision: number;
  state: StoredQuizState | null;
  latestSession: QuizSession | null;
  sessionsCount: number;
}

export type QuizSessionSummary = Pick<
  QuizSession, "id" | "mode" | "completedAt" | "percentage" | "correctAnswers" | "totalQuestions"
>;

export interface QuizHistoryPage {
  sessions: QuizSessionSummary[];
  nextCursor: string | null;
}
