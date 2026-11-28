import { describe, it, expect } from "vitest";
import type { Question, QuestionProgress } from "../../../../types";
import { selectQuestionsForQuiz } from "../selectQuestionsForQuiz";

const createQuestion = (id: string): Question => ({
  id,
  topicId: "javascript",
  type: "single-choice",
  prompt: `Question ${id}`,
  explanation: "Explanation",
  options: [
    { id: "a", text: "Option A" },
    { id: "b", text: "Option B" },
  ],
  correctOptionId: "a",
});

const createProgress = (
  questionId: string,
  category: QuestionProgress["category"]
): QuestionProgress => ({
  questionId,
  category,
  correctStreak: 0,
  incorrectStreak: 0,
  totalAttempts: 1,
  totalCorrect: 1,
  totalIncorrect: 0,
  lastAttemptAt: "2026-11-16T12:00:00.000Z",
});

describe("selectQuestionsForQuiz", () => {
  const questions = [
    createQuestion("q1"),
    createQuestion("q2"),
    createQuestion("q3"),
    createQuestion("q4"),
    createQuestion("q5"),
  ];
  const task: Question = {
    id: "task-a", type: "code-task", topicId: "javascript", prompt: "Code",
    requirements: [], explanation: "Explanation",
  };
  const otherTask = { ...task, id: "task-b" };

  it("reserves the last slot for a single code task and counts it within the requested length", () => {
    const result = selectQuestionsForQuiz({
      questions: [...questions, task, otherTask],
      progress: {},
      mode: "medium",
      length: 5,
    });

    expect(result.questions).toHaveLength(5);
    expect(result.availableLength).toBe(6);
    expect(result.questions.filter((question) => question.type === "code-task")).toHaveLength(1);
    expect(result.questions.at(-1)?.type).toBe("code-task");
  });

  it("prefers a code task from the chosen category and uses a fallback when required", () => {
    const progress = {
      q1: createProgress("q1", "easy"),
      q2: createProgress("q2", "deadly"),
      [task.id]: createProgress(task.id, "easy"),
    };
    const bank = [...questions, task, otherTask];

    expect(selectQuestionsForQuiz({ questions: bank, progress, mode: "easy", length: 5 })
      .questions.map(({ id }) => id)).toEqual(["q1", task.id]);
    const fallback = selectQuestionsForQuiz({ questions: bank, progress, mode: "deadly", length: 5 });
    expect(fallback.questions[0].id).toBe("q2");
    expect(fallback.questions[1].type).toBe("code-task");
    expect(fallback.availableLength).toBe(2);
  });

  it("should select only medium questions in medium mode", () => {
    const progress = {
      q1: createProgress("q1", "medium"),
      q2: createProgress("q2", "easy"),
      q3: createProgress("q3", "deadly"),
      q4: createProgress("q4", "medium"),
    };

    const result = selectQuestionsForQuiz({
      questions,
      progress,
      mode: "medium",
      length: 5,
    });

    expect(result.questions.map((q) => q.id).sort()).toEqual([
      "q1",
      "q4",
      "q5",
    ]);
  });

  it("should select only easy questions in easy mode", () => {
    const progress = {
      q1: createProgress("q1", "easy"),
      q2: createProgress("q2", "medium"),
      q3: createProgress("q3", "deadly"),
    };

    const result = selectQuestionsForQuiz({
      questions,
      progress,
      mode: "easy",
      length: 5,
    });

    expect(result.questions.map((q) => q.id)).toEqual(["q1"]);
  });

  it("should select only deadly questions in deadly mode", () => {
    const progress = {
      q1: createProgress("q1", "easy"),
      q2: createProgress("q2", "medium"),
      q3: createProgress("q3", "deadly"),
      q4: createProgress("q4", "deadly"),
    };

    const result = selectQuestionsForQuiz({
      questions,
      progress,
      mode: "deadly",
      length: 5,
    });

    expect(result.questions.map((q) => q.id).sort()).toEqual([
      "q3",
      "q4",
    ]);
  });

  it("should prioritize unanswered questions in medium mode", () => {
    const progress = {
      q1: createProgress("q1", "medium"),
      q2: createProgress("q2", "medium"),
    };

    const result = selectQuestionsForQuiz({
      questions,
      progress,
      mode: "medium",
      length: 5,
    });

    const selectedIds = result.questions.map((q) => q.id);

    expect(selectedIds).toContain("q3");
    expect(selectedIds).toContain("q4");
  });

  it("should not return duplicate questions", () => {
    const questionsWithDuplicates = [
      ...questions,
      createQuestion("q1"),
      createQuestion("q2"),
    ];

    const result = selectQuestionsForQuiz({
      questions: questionsWithDuplicates,
      progress: {},
      mode: "medium",
      length: 50,
    });

    const ids = result.questions.map((q) => q.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should not mix categories when there are not enough questions", () => {
    const progress = {
      q1: createProgress("q1", "easy"),
      q2: createProgress("q2", "easy"),
      q3: createProgress("q3", "deadly"),
    };

    const result = selectQuestionsForQuiz({
      questions,
      progress,
      mode: "easy",
      length: 5,
    });

    expect(result.questions).toHaveLength(2);
    expect(result.availableLength).toBe(2);
    expect(result.requestedLength).toBe(5);
    expect(result.hasEnoughQuestions).toBe(false);
  });

  it("should treat questions without progress as medium", () => {
    const result = selectQuestionsForQuiz({
      questions,
      progress: {},
      mode: "medium",
      length: 5,
    });

    expect(result.questions).toHaveLength(5);
  });
});
