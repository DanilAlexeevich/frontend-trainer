import { describe, it, expect } from "vitest";
import type { QuestionProgress } from "../../../../types";
import { updateQuestionProgress } from "../updateQuestionProgress";

const createProgress = (
  category: QuestionProgress["category"] = "medium"
): QuestionProgress => ({
  questionId: "test-001",
  category,
  correctStreak: 0,
  incorrectStreak: 0,
  totalAttempts: 0,
  totalCorrect: 0,
  totalIncorrect: 0,
  lastAttemptAt: null,
});

const answeredAt = "2026-11-16T12:00:00.000Z";

describe("updateQuestionProgress", () => {
  describe("medium category", () => {
    it("should remain medium after one correct answer", () => {
      const result = updateQuestionProgress({
        progress: createProgress("medium"),
        isCorrect: true,
        answeredAt,
      });

      expect(result.category).toBe("medium");
      expect(result.correctStreak).toBe(1);
      expect(result.incorrectStreak).toBe(0);
    });

    it("should become easy after two correct answers in a row", () => {
      const firstResult = updateQuestionProgress({
        progress: createProgress("medium"),
        isCorrect: true,
        answeredAt,
      });

      const secondResult = updateQuestionProgress({
        progress: firstResult,
        isCorrect: true,
        answeredAt,
      });

      expect(secondResult.category).toBe("easy");
      expect(secondResult.correctStreak).toBe(0);
      expect(secondResult.incorrectStreak).toBe(0);
    });

    it("should become deadly after two incorrect answers in a row", () => {
      const firstResult = updateQuestionProgress({
        progress: createProgress("medium"),
        isCorrect: false,
        answeredAt,
      });

      const secondResult = updateQuestionProgress({
        progress: firstResult,
        isCorrect: false,
        answeredAt,
      });

      expect(secondResult.category).toBe("deadly");
      expect(secondResult.correctStreak).toBe(0);
      expect(secondResult.incorrectStreak).toBe(0);
    });

    it("should reset the incorrect streak after a correct answer", () => {
      const progress = {
        ...createProgress("medium"),
        incorrectStreak: 1,
      };

      const result = updateQuestionProgress({
        progress,
        isCorrect: true,
        answeredAt,
      });

      expect(result.category).toBe("medium");
      expect(result.correctStreak).toBe(1);
      expect(result.incorrectStreak).toBe(0);
    });

    it("should reset the correct streak after an incorrect answer", () => {
      const progress = {
        ...createProgress("medium"),
        correctStreak: 1,
      };

      const result = updateQuestionProgress({
        progress,
        isCorrect: false,
        answeredAt,
      });

      expect(result.category).toBe("medium");
      expect(result.correctStreak).toBe(0);
      expect(result.incorrectStreak).toBe(1);
    });
  });

  describe("easy category", () => {
    it("should remain easy after a correct answer", () => {
      const result = updateQuestionProgress({
        progress: createProgress("easy"),
        isCorrect: true,
        answeredAt,
      });

      expect(result.category).toBe("easy");
    });

    it("should return to medium after an incorrect answer", () => {
      const result = updateQuestionProgress({
        progress: createProgress("easy"),
        isCorrect: false,
        answeredAt,
      });

      expect(result.category).toBe("medium");
      expect(result.correctStreak).toBe(0);
      expect(result.incorrectStreak).toBe(0);
    });
  });

  describe("deadly category", () => {
    it("should remain deadly before five correct answers", () => {
      let progress = createProgress("deadly");

      for (let i = 0; i < 4; i++) {
        progress = updateQuestionProgress({
          progress,
          isCorrect: true,
          answeredAt,
        });
      }

      expect(progress.category).toBe("deadly");
      expect(progress.correctStreak).toBe(4);
    });

    it("should return to medium after five correct answers in a row", () => {
      let progress = createProgress("deadly");

      for (let i = 0; i < 5; i++) {
        progress = updateQuestionProgress({
          progress,
          isCorrect: true,
          answeredAt,
        });
      }

      expect(progress.category).toBe("medium");
      expect(progress.correctStreak).toBe(0);
      expect(progress.incorrectStreak).toBe(0);
    });

    it("should reset the correct streak after an incorrect answer", () => {
      const progress = {
        ...createProgress("deadly"),
        correctStreak: 3,
      };

      const result = updateQuestionProgress({
        progress,
        isCorrect: false,
        answeredAt,
      });

      expect(result.category).toBe("deadly");
      expect(result.correctStreak).toBe(0);
      expect(result.incorrectStreak).toBe(1);
    });
  });

  describe("statistics", () => {
    it("should correctly update answer statistics", () => {
      const result = updateQuestionProgress({
        progress: createProgress("medium"),
        isCorrect: true,
        answeredAt,
      });

      expect(result.totalAttempts).toBe(1);
      expect(result.totalCorrect).toBe(1);
      expect(result.totalIncorrect).toBe(0);
      expect(result.lastAttemptAt).toBe(answeredAt);
    });

    it("should not mutate the original progress object", () => {
      const progress = createProgress("medium");
      const originalProgress = { ...progress };

      updateQuestionProgress({
        progress,
        isCorrect: true,
        answeredAt,
      });

      expect(progress).toEqual(originalProgress);
    });
  });
});
