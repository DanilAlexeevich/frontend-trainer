import { describe, expect, it } from "vitest";
import { createInitialProgress } from "../createInitialProgress";

describe("createInitialProgress", () => {
  it("creates progress for the given question id", () => {
    const result = createInitialProgress("js-001");

    expect(result.questionId).toBe("js-001");
  });

  it("sets the initial category to medium", () => {
    const result = createInitialProgress("js-001");

    expect(result.category).toBe("medium");
  });

  it("initializes both streaks with zero", () => {
    const result = createInitialProgress("js-001");

    expect(result.correctStreak).toBe(0);
    expect(result.incorrectStreak).toBe(0);
  });

  it("initializes all statistics with zero", () => {
    const result = createInitialProgress("js-001");

    expect(result.totalAttempts).toBe(0);
    expect(result.totalCorrect).toBe(0);
    expect(result.totalIncorrect).toBe(0);
  });

  it("sets lastAttemptAt to null", () => {
    const result = createInitialProgress("js-001");

    expect(result.lastAttemptAt).toBeNull();
  });
});
