import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";
import { questions, topics } from "../src/data/questions.ts";

it("has unique questions with valid topic and answer IDs", () => {
  const topicIds = new Set(topics.map(({ id }) => id));
  expect(new Set(questions.map(({ id }) => id)).size).toBe(questions.length);
  expect(new Set(questions.map(({ prompt }) => prompt.trim())).size).toBe(questions.length);

  for (const question of questions) {
    expect(topicIds.has(question.topicId), question.id).toBe(true);
    expect(question.prompt.trim(), question.id).not.toBe("");
    expect(question.explanation.trim(), question.id).not.toBe("");
    if (question.type === "single-choice" || question.type === "code-output") {
      expect(new Set(question.options.map(({ id }) => id)).size, question.id).toBe(question.options.length);
      expect(new Set(question.options.map(({ text }) => text.trim())).size, question.id).toBe(question.options.length);
      expect(question.options.some(({ id }) => id === question.correctOptionId), question.id).toBe(true);
      expect(question.options.every(({ text }) => text.trim()), question.id).toBe(true);
    }
  }
});

const javascriptExamples = questions.filter(
  (question) => question.type === "code-output" && (!question.language || question.language === "js"),
);

it.each(javascriptExamples)("matches the answer to the trusted JavaScript example $id", (question) => {
  if (question.type !== "code-output") throw new Error("Expected a code example");
  const answer = question.options.find(({ id }) => id === question.correctOptionId)?.text;
  const example = spawnSync(process.execPath, ["-e", question.code], {
    encoding: "utf8",
    timeout: 5_000,
    windowsHide: true,
  });
  if (example.error) throw example.error;

  const expectedError = answer?.match(/^Возникнет (\w+Error)$/)?.[1];
  if (expectedError) {
    expect(example.status).not.toBe(0);
    expect(example.stdout).toBe("");
    expect(example.stderr).toContain(`${expectedError}:`);
  } else {
    expect(example.status, example.stderr).toBe(0);
    expect(example.stdout.trim().split(/\r?\n/).join(", ")).toBe(answer);
  }
});
