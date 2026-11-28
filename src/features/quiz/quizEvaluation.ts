import type { AnswerEvaluation, CodeEvaluation, QuestionEvaluation } from "../../types/index.ts";

export const quizEvaluationPath = "/api/quiz/evaluate";
export const evaluationAnswerMaxLength = 4_000;
export const passingEvaluationScore = 7;

function isShortText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 1_200;
}

function isAnswerEvaluation(value: unknown): value is AnswerEvaluation {
  if (!value || typeof value !== "object") return false;
  const { score, feedback, improvements } = value as Partial<AnswerEvaluation>;

  return (
    typeof score === "number" &&
    Number.isInteger(score) &&
    score >= 0 &&
    score <= 10 &&
    isShortText(feedback) &&
    Array.isArray(improvements) &&
    improvements.length <= 3 &&
    improvements.every(isShortText)
  );
}

function isMetric(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value) && value >= 0);
}

function isCodeEvaluation(value: object): value is CodeEvaluation {
  const { provider, verdict, tests, timeMs, memoryKb } = value as Partial<CodeEvaluation>;
  if ((provider !== "judge0" && provider !== "jdoodle") || !isMetric(timeMs) || !isMetric(memoryKb)) return false;
  if (!Array.isArray(tests) || !tests.every((test) =>
    test && isShortText(test.name) && typeof test.passed === "boolean",
  )) return false;

  switch (verdict) {
    case "passed": return tests.length > 0 && tests.every((test) => test.passed);
    case "failed": return tests.some((test) => !test.passed);
    case "time_limit":
    case "runtime_error":
    case "compilation_error":
      return tests.length === 0;
    default: return false;
  }
}

export function matchQuizEvaluations(
  value: unknown,
  questionIds: string[],
  kind?: "essay" | "code",
): Map<string, QuestionEvaluation> | null {
  if (!value || typeof value !== "object") return null;
  const { evaluations } = value as { evaluations?: unknown };
  if (!Array.isArray(evaluations) || evaluations.length !== questionIds.length) return null;

  const expected = new Set(questionIds);
  const matched = new Map<string, QuestionEvaluation>();
  for (const item of evaluations) {
    if (!item || typeof item !== "object" || !("questionId" in item)) return null;
    const { questionId } = item;
    if (typeof questionId !== "string" || !expected.delete(questionId)) return null;
    if (kind !== "essay" && isCodeEvaluation(item)) {
      const { provider, verdict, tests, timeMs, memoryKb } = item;
      matched.set(questionId, { provider, verdict, tests, timeMs, memoryKb });
    } else if (kind !== "code" && isAnswerEvaluation(item)) {
      const { score, feedback, improvements } = item;
      matched.set(questionId, { score, feedback, improvements });
    } else {
      return null;
    }
  }
  return expected.size === 0 ? matched : null;
}

export function readQuizReview(value: unknown, pendingIds: string[], pendingCodeIds: Set<string>) {
  if (!value || typeof value !== "object") return null;
  const { selfCheckQuestionIds = [] } = value as { selfCheckQuestionIds?: unknown };
  const pending = new Set(pendingIds);
  if (!Array.isArray(selfCheckQuestionIds) ||
    !selfCheckQuestionIds.every((id): id is string => typeof id === "string" && pending.has(id) && pendingCodeIds.has(id)) ||
    new Set(selfCheckQuestionIds).size !== selfCheckQuestionIds.length) return null;

  const manual = new Set(selfCheckQuestionIds);
  const evaluations = matchQuizEvaluations(value, pendingIds.filter((id) => !manual.has(id)));
  if (!evaluations || [...evaluations].some(([id, review]) => pendingCodeIds.has(id) !== ("provider" in review))) {
    return null;
  }
  return { evaluations, selfCheckQuestionIds };
}
