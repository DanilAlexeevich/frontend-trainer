import { describe, expect, it } from "vitest";
import { checkAnswer } from "../checkAnswer";
import type {
  SingleChoiceQuestion,
  CodeOutputQuestion,
  ShortAnswerQuestion,
  CodeTaskQuestion,
} from "../../../../types";

describe("checkAnswer", () => {
  const singleChoiceQuestion: SingleChoiceQuestion = {
    id: "js-001",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Что такое замыкание?",
    explanation: "Замыкание сохраняет доступ к внешней области видимости.",
    options: [
      { id: "a", text: "Функция вместе с лексическим окружением" },
      { id: "b", text: "Обычный объект" },
    ],
    correctOptionId: "a",
  };

  it("returns correct for the right single-choice option", () => {
    expect(checkAnswer(singleChoiceQuestion, "a")).toEqual({
      status: "correct",
      isCorrect: true,
    });
  });

  it("returns incorrect for the wrong single-choice option", () => {
    expect(checkAnswer(singleChoiceQuestion, "b")).toEqual({
      status: "incorrect",
      isCorrect: false,
    });
  });

  it("returns incorrect for an unknown option id", () => {
    expect(checkAnswer(singleChoiceQuestion, "unknown")).toEqual({
      status: "incorrect",
      isCorrect: false,
    });
  });

  const codeOutputQuestion: CodeOutputQuestion = {
    id: "js-002",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что выведет код?",
    explanation: "Объяснение.",
    code: "console.log(1 + 1);",
    options: [
      { id: "a", text: "2" },
      { id: "b", text: "3" },
    ],
    correctOptionId: "a",
  };

  it("checks code-output answers by option id", () => {
    expect(checkAnswer(codeOutputQuestion, "a").isCorrect).toBe(true);
    expect(checkAnswer(codeOutputQuestion, "b").isCorrect).toBe(false);
  });

  const shortAnswerQuestion: ShortAnswerQuestion = {
    id: "js-003",
    topicId: "javascript",
    type: "short-answer",
    prompt: "Какое ключевое слово объявляет переменную?",
    explanation: "Ответ: let.",
    acceptedAnswers: ["let", "const"],
  };

  it("accepts a matching short answer", () => {
    expect(checkAnswer(shortAnswerQuestion, "let").isCorrect).toBe(true);
  });

  it("ignores letter case in short answers", () => {
    expect(checkAnswer(shortAnswerQuestion, "LET").isCorrect).toBe(true);
  });

  it("ignores leading and trailing spaces", () => {
    expect(checkAnswer(shortAnswerQuestion, "  let  ").isCorrect).toBe(true);
  });

  it("normalizes repeated spaces", () => {
    const question: ShortAnswerQuestion = {
      ...shortAnswerQuestion,
      acceptedAnswers: ["event loop"],
    };

    expect(checkAnswer(question, "event   loop").isCorrect).toBe(true);
  });

  it("rejects an unaccepted short answer", () => {
    expect(checkAnswer(shortAnswerQuestion, "var").isCorrect).toBe(false);
  });

  const codeTaskQuestion: CodeTaskQuestion = {
    id: "js-004",
    topicId: "javascript",
    type: "code-task",
    prompt: "Напиши функцию сложения.",
    explanation: "Функция должна возвращать сумму.",
    requirements: ["Функция принимает два числа", "Возвращает их сумму"],
  };

  it("defers code task evaluation until the end of the quiz", () => {
    expect(checkAnswer(codeTaskQuestion, "function sum(a, b) { return a + b; }")).toEqual({
      status: "pending",
      isCorrect: null,
    });
  });
});
