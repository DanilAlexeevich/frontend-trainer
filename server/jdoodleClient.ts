import type { CodeEvaluation } from "../src/types/index.ts";
import type { getCodeSuite } from "./codeSuites.ts";

export type JDoodleConfig = {
  clientId?: string;
  clientSecret?: string;
};

export type CodeJob = {
  questionId: string;
  code: string;
  suite: NonNullable<ReturnType<typeof getCodeSuite>>;
};

export class JDoodleError extends Error {
  readonly code: "jdoodle_quota_exceeded" | "jdoodle_unavailable" | "jdoodle_access_denied";

  constructor(code: JDoodleError["code"]) {
    super(code);
    this.code = code;
  }
}

function metric(value: unknown, multiplier = 1) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
  const number = Math.round(Number(value) * multiplier * 1000) / 1000;
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function readExecutionResult(output: string, testNames: string[]): Pick<CodeEvaluation, "verdict" | "tests"> {
  let result: { status?: unknown; passed?: unknown };
  try {
    result = JSON.parse(output.trim());
  } catch {
    if (/time limit|timed out|timeout|maximum execution time/i.test(output)) {
      return { verdict: "time_limit", tests: [] };
    }
    if (/SyntaxError/i.test(output)) {
      return { verdict: "compilation_error", tests: [] };
    }
    if (/Error:|runtime error|^killed\b/i.test(output)) {
      return { verdict: "runtime_error", tests: [] };
    }
    throw new JDoodleError("jdoodle_unavailable");
  }

  const status = result?.status;
  if (status === "compilation_error" || status === "runtime_error" || status === "time_limit") {
    return { verdict: status, tests: [] };
  }
  if (status !== "finished" || !Array.isArray(result.passed) ||
    result.passed.length !== testNames.length || !result.passed.every((value) => typeof value === "boolean")) {
    throw new JDoodleError("jdoodle_unavailable");
  }

  const passed = result.passed;
  const tests = testNames.map((name, index) => ({ name, passed: passed[index] === true }));
  return { verdict: tests.every((test) => test.passed) ? "passed" : "failed", tests };
}

const nodeVersionIndex = "5"; // Node.js 20.9.0 in JDoodle's API.

export function createJDoodleClient({
  clientId = process.env.JDOODLE_CLIENT_ID,
  clientSecret = process.env.JDOODLE_CLIENT_SECRET,
}: JDoodleConfig = {}) {
  const id = clientId?.trim();
  const secret = clientSecret?.trim();
  if (!id || !secret) return null;

  async function evaluate({ questionId, code, suite }: CodeJob): Promise<CodeEvaluation & { questionId: string }> {
    const response = await fetch("https://api.jdoodle.com/v1/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(30_000),
      redirect: "error",
      body: JSON.stringify({
        clientId: id,
        clientSecret: secret,
        script: suite.program,
        stdin: code,
        language: "nodejs",
        versionIndex: nodeVersionIndex,
      }),
    });

    if (response.status === 429) throw new JDoodleError("jdoodle_quota_exceeded");
    if (response.status === 401 || response.status === 403) throw new JDoodleError("jdoodle_access_denied");
    if (!response.ok) throw new JDoodleError("jdoodle_unavailable");

    const result = await response.json() as {
      statusCode?: unknown;
      output?: unknown;
      cpuTime?: unknown;
      memory?: unknown;
    };
    const status = Number(result?.statusCode ?? response.status);
    if (status === 429) throw new JDoodleError("jdoodle_quota_exceeded");
    if (status === 401 || status === 403) throw new JDoodleError("jdoodle_access_denied");
    if (status !== 200 || typeof result?.output !== "string") throw new JDoodleError("jdoodle_unavailable");

    return {
      questionId,
      provider: "jdoodle",
      timeMs: metric(result.cpuTime, 1000),
      memoryKb: metric(result.memory),
      ...readExecutionResult(result.output, suite.testNames),
    };
  }

  return { cacheTag: `nodejs:${nodeVersionIndex}`, evaluate };
}
