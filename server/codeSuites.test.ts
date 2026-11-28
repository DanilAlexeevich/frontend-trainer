import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";
import { questions } from "../src/data/questions.ts";
import { getCodeSuite } from "./codeSuites.ts";

function runTrustedFixture(questionId: string, source: string) {
  const suite = getCodeSuite(questionId);
  if (!suite) throw new Error("Code suite is missing");
  const run = spawnSync(process.execPath, ["-e", suite.program], {
    input: source,
    encoding: "utf8",
    timeout: 5_000,
    windowsHide: true,
  });
  if (run.error) throw run.error;
  expect(run.status, run.stderr).toBe(0);
  return JSON.parse(run.stdout);
}

const tasks = questions.filter((question) => question.type === "code-task");

it.each(tasks)("passes the trusted reference implementation for $id", ({ id, referenceCode }) => {
  const suite = getCodeSuite(id);
  if (!suite || !referenceCode) throw new Error(`Code suite or reference is missing for ${id}`);
  expect(suite.testNames.length).toBeGreaterThan(0);

  expect(runTrustedFixture(id, referenceCode)).toEqual({
    status: "finished",
    passed: suite.testNames.map(() => true),
  });
});

it("reports failed cases and detects use of the built-in Promise.all", () => {
  expect(runTrustedFixture("js-005", "function myPromiseAll(values) { return Promise.resolve(values); }"))
    .toEqual({ status: "finished", passed: [false, false, false, true] });
  expect(runTrustedFixture("js-005", "function myPromiseAll(values) { return Promise.all(values); }"))
    .toEqual({ status: "finished", passed: [false, false, false, false] });
});

it("reports syntax errors in a submitted solution", () => {
  expect(runTrustedFixture("js-006", "function debounce(")).toEqual({ status: "compilation_error" });
});

it("detects a linear search even when the returned indices are correct", () => {
  expect(runTrustedFixture("js-017", "function binarySearch(nums, target) { return nums.indexOf(target); }"))
    .toEqual({ status: "finished", passed: [true, true, false] });
});

it("detects once wrappers that rerun the function when the result is falsy", () => {
  const solution = "function once(fn) { let result; return function (...args) { return result ||= fn.apply(this, args); }; }";
  expect(runTrustedFixture("js-019", solution)).toEqual({ status: "finished", passed: [true, true, false] });
});

it("rejects sorting and flattening with the prohibited built-ins", () => {
  expect(runTrustedFixture("js-029", "function mergeSorted(a, b) { return a.concat(b).sort((x, y) => x - y); }"))
    .toEqual({ status: "finished", passed: [false, false, false] });
  expect(runTrustedFixture("js-030", "function flattenArray(items) { return items.flat(Infinity); }"))
    .toEqual({ status: "finished", passed: [false, false, false] });
});

it("detects a concurrency limit applied in fixed batches", () => {
  const solution = [
    "async function mapWithLimit(items, limit, worker) {",
    "  const results = [];",
    "  for (let start = 0; start < items.length; start += limit) {",
    "    results.push(...await Promise.all(items.slice(start, start + limit)",
    "      .map((item, index) => worker(item, start + index))));",
    "  }",
    "  return results;",
    "}",
  ].join("\n");
  expect(runTrustedFixture("js-034", solution)).toEqual({ status: "finished", passed: [false, true, true] });
});
