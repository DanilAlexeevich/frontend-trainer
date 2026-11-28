import { describe, it, expect } from "vitest";
import type { Question } from "../../../../types";
import { createActiveQuizSession } from "../createActiveQuizSession";
import { submitQuizAnswer } from "../submitQuizAnswer";

const createQuestion = (id: string): Question => ({
  id,
  topicId: "javascript",
  type: "single-choice",
  prompt: `Question ${id}`,
  explanation: `Explanation ${id}`,
  options: [
    { id: "a", text: "Option A" },
    { id: "b", text: "Option B" },
  ],
  correctOptionId: "a",
});

describe("submitQuizAnswer", () => {
  const questions = [createQuestion("q1"), createQuestion("q2")];

  const createSession = () =>
    createActiveQuizSession({
      mode: "medium",
      questions,
    });

  it("saves the answer and stays on the current question", () => {
    const session = createSession();

    const result = submitQuizAnswer({
      session,
      value: "a",
      isCorrect: true,
    });

    expect(result.answer.isCorrect).toBe(true);
    expect(result.activeSession.currentQuestionIndex).toBe(0);
    expect(result.activeSession.answers).toEqual([result.answer]);
  });

  it("keeps the session active after the last answer", () => {
    const session = createSession();

    const firstResult = submitQuizAnswer({
      session,
      value: "a",
      isCorrect: true,
    });

    const lastResult = submitQuizAnswer({
      session: { ...firstResult.activeSession, currentQuestionIndex: 1 },
      value: "b",
      isCorrect: false,
    });

    expect(lastResult.activeSession.currentQuestionIndex).toBe(1);
    expect(lastResult.activeSession.answers).toEqual([
      firstResult.answer,
      lastResult.answer,
    ]);
    expect(lastResult.answer.questionId).toBe("q2");
  });

  it("rejects a second answer to the same question", () => {
    const { activeSession } = submitQuizAnswer({
      session: createSession(),
      value: "a",
      isCorrect: true,
    });

    expect(() =>
      submitQuizAnswer({
        session: activeSession,
        value: "b",
        isCorrect: false,
      }),
    ).toThrow("На этот вопрос уже отвечено");
  });

  it("should not mutate the original session", () => {
    const session = createSession();
    const originalAnswers = [...session.answers];

    submitQuizAnswer({
      session,
      value: "a",
      isCorrect: true,
    });

    expect(session.answers).toEqual(originalAnswers);
    expect(session.currentQuestionIndex).toBe(0);
  });

  it("should save the selected answer value", () => {
    const session = createSession();

    const result = submitQuizAnswer({
      session,
      value: "b",
      isCorrect: false,
    });

    expect(result.answer.value).toBe("b");
    expect(result.answer.questionId).toBe("q1");
  });
});
