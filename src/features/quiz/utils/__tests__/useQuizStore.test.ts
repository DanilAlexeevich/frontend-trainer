import { beforeEach, describe, expect, it, vi } from "vitest";
import { useQuizStore } from "../../../../store/useQuizStore";
import { questions } from "../../../../data/questions";
import type { Question, QuestionEvaluation } from "../../../../types";
import { createActiveQuizSession } from "../createActiveQuizSession";

describe("useQuizStore", () => {
  beforeEach(() => {
    useQuizStore.setState(useQuizStore.getInitialState(), true);
  });

  describe("initial state", () => {
    it("initializes progress for every question", () => {
      const { progress } = useQuizStore.getState();

      expect(Object.keys(progress)).toHaveLength(questions.length);

      questions.forEach((question) => {
        expect(progress[question.id]).toBeDefined();
        expect(progress[question.id].category).toBe("medium");
      });
    });

    it("starts with an empty session history", () => {
      expect(useQuizStore.getState().sessions).toEqual([]);
    });

    it("starts without an active session", () => {
      expect(useQuizStore.getState().activeSession).toBeNull();
    });
  });

  describe("initializeProgress", () => {
    it("creates progress for questions that are missing", () => {
      useQuizStore.setState({ progress: {} });

      useQuizStore.getState().initializeProgress();

      const { progress } = useQuizStore.getState();

      expect(Object.keys(progress)).toHaveLength(questions.length);

      questions.forEach((question) => {
        expect(progress[question.id]).toBeDefined();
      });
    });

    it("does not overwrite existing progress", () => {
      const firstQuestion = questions[0];

      useQuizStore
        .getState()
        .recordAnswer(firstQuestion.id, true, "2026-11-16T10:00:00.000Z");

      const progressBefore = useQuizStore.getState().progress[firstQuestion.id];

      useQuizStore.getState().initializeProgress();

      const progressAfter = useQuizStore.getState().progress[firstQuestion.id];

      expect(progressAfter).toEqual(progressBefore);
    });
  });

  describe("recordAnswer", () => {
    it("creates progress for a question that does not exist in the store", () => {
      useQuizStore
        .getState()
        .recordAnswer("new-question", true, "2026-11-16T10:00:00.000Z");

      const progress = useQuizStore.getState().progress["new-question"];

      expect(progress).toBeDefined();
      expect(progress.totalAttempts).toBe(1);
      expect(progress.totalCorrect).toBe(1);
      expect(progress.totalIncorrect).toBe(0);
    });

    it("updates existing question progress", () => {
      const questionId = questions[0].id;

      useQuizStore
        .getState()
        .recordAnswer(questionId, true, "2026-11-16T10:00:00.000Z");

      const progress = useQuizStore.getState().progress[questionId];

      expect(progress.totalAttempts).toBe(1);
      expect(progress.totalCorrect).toBe(1);
      expect(progress.lastAttemptAt).toBe("2026-11-16T10:00:00.000Z");
    });

    it("does not modify progress of other questions", () => {
      const [firstQuestion, secondQuestion] = questions;

      const secondProgressBefore =
        useQuizStore.getState().progress[secondQuestion.id];

      useQuizStore
        .getState()
        .recordAnswer(firstQuestion.id, false, "2026-11-16T10:00:00.000Z");

      expect(useQuizStore.getState().progress[secondQuestion.id]).toEqual(
        secondProgressBefore,
      );
    });
  });

  describe("addSession", () => {
    it("adds a completed session to history", () => {
      const session = {
        id: "session-1",
        mode: "medium" as const,
        startedAt: "2026-11-16T10:00:00.000Z",
        completedAt: "2026-11-16T10:10:00.000Z",
        totalQuestions: 5,
        correctAnswers: 4,
        percentage: 80,
        results: [],
      };

      useQuizStore.getState().addSession(session);

      expect(useQuizStore.getState().sessions).toEqual([session]);
    });

    it("places newer sessions before older sessions", () => {
      const olderSession = {
        id: "session-1",
        mode: "medium" as const,
        startedAt: "2026-11-15T10:00:00.000Z",
        completedAt: "2026-11-15T10:10:00.000Z",
        totalQuestions: 5,
        correctAnswers: 3,
        percentage: 60,
        results: [],
      };

      const newerSession = {
        ...olderSession,
        id: "session-2",
        startedAt: "2026-11-16T10:00:00.000Z",
        completedAt: "2026-11-16T10:10:00.000Z",
        correctAnswers: 5,
        percentage: 100,
      };

      useQuizStore.getState().addSession(olderSession);
      useQuizStore.getState().addSession(newerSession);

      expect(useQuizStore.getState().sessions).toEqual([
        newerSession,
        olderSession,
      ]);
    });
  });

  describe("prepareQuiz", () => {
    it("keeps regular questions in the requested category and appends a code task", () => {
      const firstQuestion = questions[0];
      const secondQuestion = questions[1];

      useQuizStore.setState({
        progress: {
          ...useQuizStore.getState().progress,
          [firstQuestion.id]: {
            ...useQuizStore.getState().progress[firstQuestion.id],
            category: "easy",
          },
          [secondQuestion.id]: {
            ...useQuizStore.getState().progress[secondQuestion.id],
            category: "deadly",
          },
        },
      });

      const result = useQuizStore.getState().prepareQuiz("easy", 5);

      expect(result.questions.length).toBeGreaterThan(0);

      expect(result.questions.at(-1)?.type).toBe("code-task");
      result.questions.slice(0, -1).forEach((question) => {
        expect(useQuizStore.getState().progress[question.id].category).toBe(
          "easy",
        );
      });
    });

    it("does not return more questions than requested", () => {
      const result = useQuizStore.getState().prepareQuiz("medium", 5);

      expect(result.questions.length).toBeLessThanOrEqual(5);
    });

    it("does not modify the store state", () => {
      const progressBefore = useQuizStore.getState().progress;
      const sessionsBefore = useQuizStore.getState().sessions;

      useQuizStore.getState().prepareQuiz("medium", 5);

      expect(useQuizStore.getState().progress).toBe(progressBefore);
      expect(useQuizStore.getState().sessions).toBe(sessionsBefore);
    });
  });

  describe("startQuiz", () => {
    it("creates an active quiz session", () => {
      const selectedQuestions = questions.slice(0, 2);

      useQuizStore.getState().startQuiz("medium", selectedQuestions);

      const session = useQuizStore.getState().activeSession;

      expect(session).not.toBeNull();
      expect(session?.mode).toBe("medium");
      expect(session?.questions.map(({ id }) => id)).toEqual(
        selectedQuestions.map(({ id }) => id),
      );
      expect(session?.currentQuestionIndex).toBe(0);
      expect(session?.answers).toEqual([]);
    });

    it.each(["single-choice", "code-output"] as const)(
      "shuffles options for %s once per quiz and still grades by option ID",
      (type) => {
        const question = questions.find((item) => item.type === type);
        if (!question || question.type !== type) throw new Error("Test question not found");

        const originalOptions = [...question.options];
        const shuffledQuestion = {
          ...question,
          options: [...originalOptions.slice(1), originalOptions[0]],
        };
        const random = vi.spyOn(Math, "random").mockReturnValue(0);

        try {
          useQuizStore.getState().startQuiz("medium", [question]);
          expect(useQuizStore.getState().activeSession?.questions).toEqual([shuffledQuestion]);

          const result = useQuizStore.getState().checkAndSubmitAnswer(question.correctOptionId);
          expect(result.isCorrect).toBe(true);
          expect(useQuizStore.getState().activeSession?.questions).toEqual([shuffledQuestion]);

          random.mockReturnValue(0.99);
          useQuizStore.getState().startQuiz("medium", [question]);
          expect(useQuizStore.getState().activeSession?.questions).toEqual([question]);
          expect(question.options).toEqual(originalOptions);
        } finally {
          random.mockRestore();
        }
      },
    );

    it("throws an error when selected questions are empty", () => {
      expect(() => {
        useQuizStore.getState().startQuiz("medium", []);
      }).toThrow("Нельзя начать тест без вопросов");

      expect(useQuizStore.getState().activeSession).toBeNull();
    });

    it("does not modify progress or history when starting a quiz", () => {
      const progressBefore = useQuizStore.getState().progress;
      const sessionsBefore = useQuizStore.getState().sessions;

      useQuizStore.getState().startQuiz("medium", questions.slice(0, 2));

      expect(useQuizStore.getState().progress).toBe(progressBefore);
      expect(useQuizStore.getState().sessions).toBe(sessionsBefore);
    });
  });

  describe("submitAnswer", () => {
    it("saves the answer without advancing to the next question", () => {
      const selectedQuestions = questions.slice(0, 2);

      useQuizStore.getState().startQuiz("medium", selectedQuestions);

      useQuizStore.getState().submitAnswer("my-answer", true);

      const state = useQuizStore.getState();

      expect(state.activeSession?.currentQuestionIndex).toBe(0);
      expect(state.activeSession?.answers).toHaveLength(1);
      expect(state.activeSession?.answers[0].value).toBe("my-answer");
      expect(state.activeSession?.answers[0].isCorrect).toBe(true);
    });

    it("updates question progress after submitting an answer", () => {
      const question = questions[0];

      useQuizStore.getState().startQuiz("medium", [question]);

      useQuizStore.getState().submitAnswer("my-answer", true);

      const progress = useQuizStore.getState().progress[question.id];

      expect(progress.totalAttempts).toBe(1);
      expect(progress.totalCorrect).toBe(1);
      expect(progress.totalIncorrect).toBe(0);
    });

    it("throws an error when there is no active quiz", () => {
      expect(() => {
        useQuizStore.getState().submitAnswer("answer", true);
      }).toThrow("Нет активного теста");
    });

    it("does not save an incomplete session to history", () => {
      const selectedQuestions = questions.slice(0, 2);

      useQuizStore.getState().startQuiz("medium", selectedQuestions);

      useQuizStore.getState().submitAnswer("answer", true);

      expect(useQuizStore.getState().sessions).toHaveLength(0);
      expect(useQuizStore.getState().activeSession).not.toBeNull();
    });
  });

  describe("goToQuestion", () => {
    it("waits for an answer before advancing and allows revisiting it", () => {
      const [firstQuestion, secondQuestion] = questions;
      const { startQuiz, goToQuestion, submitAnswer } = useQuizStore.getState();

      startQuiz("medium", [firstQuestion, secondQuestion]);

      goToQuestion(1);
      expect(useQuizStore.getState().activeSession?.currentQuestionIndex).toBe(0);

      submitAnswer("answer-1", true);
      goToQuestion(1);
      expect(useQuizStore.getState().activeSession?.currentQuestionIndex).toBe(1);

      goToQuestion(0);
      const session = useQuizStore.getState().activeSession;
      expect(session?.currentQuestionIndex).toBe(0);
      expect(session?.answers[0]).toMatchObject({
        questionId: firstQuestion.id,
        value: "answer-1",
      });
    });
  });

  describe("finishQuiz", () => {
    it("saves the score and question snapshots only after explicit completion", () => {
      const selectedQuestions = questions.slice(0, 2);
      const { startQuiz, submitAnswer, goToQuestion, finishQuiz } =
        useQuizStore.getState();

      startQuiz("medium", selectedQuestions);
      submitAnswer("answer-1", true);
      goToQuestion(1);
      submitAnswer("answer-2", false);

      const { activeSession, sessions } = useQuizStore.getState();
      expect(activeSession?.answers).toHaveLength(2);
      expect(sessions).toHaveLength(0);

      finishQuiz();

      const state = useQuizStore.getState();
      expect(state.activeSession).toBeNull();
      expect(state.sessions).toHaveLength(1);
      expect(state.sessions[0]).toMatchObject({
        id: activeSession?.id,
        totalQuestions: 2,
        correctAnswers: 1,
        percentage: 50,
      });
      expect(
        state.sessions[0].results.map(({ questionSnapshot }) => questionSnapshot),
      ).toEqual(activeSession?.questions);
      expect(state.sessions[0].results.map(({ answer }) => answer)).toEqual(
        activeSession?.answers,
      );
    });

    it("keeps an incomplete session active if completion is attempted", () => {
      const [firstQuestion, secondQuestion] = questions;
      const { startQuiz, submitAnswer, finishQuiz } = useQuizStore.getState();

      startQuiz("medium", [firstQuestion, secondQuestion]);
      submitAnswer("answer-1", true);

      const { activeSession } = useQuizStore.getState();
      expect(() => finishQuiz()).toThrow(
        `Нет ответа на вопрос ${secondQuestion.id}`,
      );
      expect(useQuizStore.getState().activeSession).toBe(activeSession);
      expect(useQuizStore.getState().sessions).toHaveLength(0);
    });
  });

  describe("checkAndSubmitAnswer", () => {
    it("automatically checks a correct answer and submits it", () => {
      const question = questions.find((question) => question.id === "js-001");

      if (!question || question.type !== "single-choice") {
        throw new Error("Test question not found");
      }

      useQuizStore.getState().startQuiz("medium", [question]);

      const result = useQuizStore
        .getState()
        .checkAndSubmitAnswer(question.correctOptionId);

      expect(result.status).toBe("correct");
      expect(result.isCorrect).toBe(true);

      const state = useQuizStore.getState();

      expect(state.activeSession?.answers).toHaveLength(1);
      expect(state.activeSession?.answers[0]).toMatchObject({
        questionId: question.id,
        value: question.correctOptionId,
        isCorrect: true,
      });
      expect(state.sessions).toHaveLength(0);
      expect(state.progress[question.id].totalCorrect).toBe(1);
    });

    it("automatically checks an incorrect answer", () => {
      const question = questions.find((question) => question.id === "js-001");

      if (!question || question.type !== "single-choice") {
        throw new Error("Test question not found");
      }

      useQuizStore.getState().startQuiz("medium", [question]);

      const result = useQuizStore
        .getState()
        .checkAndSubmitAnswer("wrong-option");

      expect(result.status).toBe("incorrect");
      expect(result.isCorrect).toBe(false);

      const progress = useQuizStore.getState().progress[question.id];

      expect(progress.totalAttempts).toBe(1);
      expect(progress.totalIncorrect).toBe(1);
    });

    it("saves a pending code answer and advances without changing progress", () => {
      const codeTaskQuestion: Question = {
        id: "task-1",
        topicId: "javascript",
        type: "code-task",
        prompt: "Напиши функцию sum",
        explanation: "Функция складывает два числа",
        requirements: ["Вернуть сумму двух чисел"],
      };

      useQuizStore.getState().startQuiz("medium", [codeTaskQuestion, questions[0]]);

      const result = useQuizStore
        .getState()
        .checkAndSubmitAnswer("function sum(a, b) { return a + b; }");

      expect(result.status).toBe("pending");
      expect(result.isCorrect).toBeNull();

      const state = useQuizStore.getState();

      expect(state.activeSession?.currentQuestionIndex).toBe(1);
      expect(state.activeSession?.answers).toMatchObject([{
        questionId: codeTaskQuestion.id,
        value: "function sum(a, b) { return a + b; }",
        isCorrect: null,
      }]);
      expect(state.progress["task-1"]).toBeUndefined();
    });

    it("throws an error when there is no active quiz", () => {
      expect(() => {
        useQuizStore.getState().checkAndSubmitAnswer("answer");
      }).toThrow("Нет активного теста");
    });
  });
  
  it("keeps pending answers after a partial review and applies complete reviews exactly once", () => {
    const essay = questions.find((question) => question.type === "long-answer")!;
    const task = questions.find((question) => question.type === "code-task")!;
    const [closedQuestion] = questions;
    const { startQuiz, goToQuestion, submitAnswer, checkAndSubmitAnswer, finishQuiz } =
      useQuizStore.getState();

    startQuiz("medium", [closedQuestion, essay, task]);
    submitAnswer("a", true);
    goToQuestion(1);
    checkAndSubmitAnswer("Текстовый ответ");
    checkAndSubmitAnswer("function answer() {}");

    const before = useQuizStore.getState();
    expect(before.activeSession?.currentQuestionIndex).toBe(2);
    expect(before.activeSession?.answers).toHaveLength(3);
    expect(before.progress[essay.id].totalAttempts).toBe(0);
    expect(before.progress[task.id].totalAttempts).toBe(0);

    const essayReview = { score: 7, feedback: "Подходит.", improvements: [] };
    const taskReview: QuestionEvaluation = {
      provider: "judge0",
      verdict: "failed",
      timeMs: 43,
      memoryKb: 14192,
      tests: [{ name: "Пустой массив", passed: false }],
    };
    expect(() => finishQuiz(new Map([[essay.id, essayReview]]))).toThrow(`Ответ на вопрос ${task.id} ещё не проверен`);
    expect(useQuizStore.getState().activeSession).toBe(before.activeSession);
    expect(useQuizStore.getState().progress).toBe(before.progress);

    finishQuiz(new Map<string, QuestionEvaluation>([[task.id, taskReview], [essay.id, essayReview]]));
    const after = useQuizStore.getState();
    expect(after.activeSession).toBeNull();
    expect(after.sessions[0]).toMatchObject({
      totalQuestions: 3,
      correctAnswers: 2,
      results: [
        { answer: { questionId: closedQuestion.id, isCorrect: true } },
        { answer: { questionId: essay.id, value: "Текстовый ответ", isCorrect: true, evaluation: essayReview } },
        { answer: { questionId: task.id, isCorrect: false, codeEvaluation: taskReview } },
      ],
    });
    expect(after.progress[closedQuestion.id].totalAttempts).toBe(1);
    expect(after.progress[essay.id].totalCorrect).toBe(1);
    expect(after.progress[task.id].totalIncorrect).toBe(1);
  });

  it("records a code self-check while preserving the automatic review for an essay", () => {
    const essay = questions.find((question) => question.type === "long-answer")!;
    const task = questions.find((question) => question.type === "code-task")!;
    const { startQuiz, checkAndSubmitAnswer, finishQuiz } = useQuizStore.getState();
    startQuiz("medium", [essay, task]);
    checkAndSubmitAnswer("Объяснение.");
    checkAndSubmitAnswer("function answer() {}");
    const review = { score: 8, feedback: "Подробный ответ.", improvements: [] };

    finishQuiz(new Map([[essay.id, review]]), new Map([[task.id, false]]));

    const { sessions, progress, activeSession } = useQuizStore.getState();
    expect(activeSession).toBeNull();
    const [essayResult, codeResult] = sessions[0].results;
    expect(essayResult.answer).toMatchObject({ evaluation: review, isCorrect: true });
    expect(codeResult.answer).toMatchObject({ selfAssessed: true, isCorrect: false });
    expect(codeResult.answer.codeEvaluation).toBeUndefined();
    expect(progress[task.id].totalIncorrect).toBe(1);
  });

  it("saves a fully self-assessed quiz and counts each mark once", () => {
    const [closedQuestion] = questions;
    const essay = questions.find((question) => question.type === "long-answer")!;
    const task = questions.find((question) => question.type === "code-task")!;
    const { startQuiz, goToQuestion, checkAndSubmitAnswer, finishQuiz } = useQuizStore.getState();

    startQuiz("medium", [closedQuestion, essay, task]);
    checkAndSubmitAnswer("a");
    goToQuestion(1);
    checkAndSubmitAnswer("Объяснение.");
    checkAndSubmitAnswer("function answer() {} ");

    expect(() => finishQuiz(undefined, new Map([[essay.id, true]])))
      .toThrow(`Ответ на вопрос ${task.id} ещё не проверен`);
    expect(useQuizStore.getState().progress[essay.id].totalAttempts).toBe(0);

    finishQuiz(undefined, new Map([[essay.id, true], [task.id, false]]));

    const { sessions, progress, activeSession } = useQuizStore.getState();
    expect(activeSession).toBeNull();
    const [closedResult, essayResult, taskResult] = sessions[0].results;
    expect(sessions[0].correctAnswers).toBe(2);
    expect(closedResult.answer.selfAssessed).toBeUndefined();
    expect(essayResult.answer).toMatchObject({ selfAssessed: true, isCorrect: true });
    expect(essayResult.answer.evaluation).toBeUndefined();
    expect(taskResult.answer).toMatchObject({ selfAssessed: true, isCorrect: false });
    expect(taskResult.answer.codeEvaluation).toBeUndefined();
    expect(progress[essay.id].totalAttempts).toBe(1);
    expect(progress[task.id].totalAttempts).toBe(1);
  });

  describe("cancelQuiz", () => {
    it("should clear the active session", () => {
      const question = questions[0];

      useQuizStore.setState({
        activeSession: createActiveQuizSession({
          questions: [question],
          mode: "medium",
        }),
      });

      useQuizStore.getState().cancelQuiz();

      expect(useQuizStore.getState().activeSession).toBeNull();
    });

    it("should not modify progress or session history", () => {
      const question = questions[0];

      useQuizStore.setState({
        activeSession: createActiveQuizSession({
          questions: [question],
          mode: "medium",
        }),
      });

      const progressBefore = useQuizStore.getState().progress;
      const sessionsBefore = useQuizStore.getState().sessions;

      useQuizStore.getState().cancelQuiz();

      const state = useQuizStore.getState();

      expect(state.progress).toEqual(progressBefore);
      expect(state.sessions).toEqual(sessionsBefore);
    });
  });
});
