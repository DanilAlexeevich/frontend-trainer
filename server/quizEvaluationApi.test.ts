import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { afterEach, expect, it, vi } from "vitest";
import { createQuizEvaluationApi } from "./quizEvaluationApi.ts";
import { getCodeSuite } from "./codeSuites.ts";

afterEach(() => vi.unstubAllGlobals());

async function request(api: ReturnType<typeof createQuizEvaluationApi>, body: unknown, origin = "http://localhost") {
  const incoming = new IncomingMessage(new Socket());
  incoming.method = "POST";
  incoming.headers = { "content-type": "application/json", host: "localhost", origin };
  incoming.push(Buffer.from(JSON.stringify(body)));
  incoming.push(null);

  const response = new ServerResponse(incoming);
  const end = vi.spyOn(response, "end").mockReturnValue(response);
  await api(incoming, response);
  return { status: response.statusCode, body: JSON.parse(String(end.mock.calls[0]?.[0])) };
}

const essay = { questionId: "react-003", answer: "Сначала очищается предыдущая подписка." };
const task = { questionId: "js-005", answer: "function myPromiseAll(values) { return Promise.resolve(values); }" };
const submission = { sessionId: "session-1", answers: [essay, task] };
const essaysOnly = { ...submission, answers: [essay] };
const secondEssayReview = { questionId: "js-004", score: 6, feedback: "Частично верно.", improvements: [] };
const essayReview = { questionId: essay.questionId, score: 8, feedback: "Верно.", improvements: [] };
const jdoodleConfig = { clientId: "test-client-id", clientSecret: "test-client-secret" };

function geminiResponse(evaluations: unknown[]) {
  return Response.json({
    candidates: [{
      content: { parts: [
        { text: "internal reasoning", thought: true },
        { text: JSON.stringify({ evaluations }) },
      ] },
    }],
  });
}

it("can still grade the original prompt when an unfinished quiz contains a retired question", async () => {
  const questionId = "react-029";
  const review = { ...essayReview, questionId };
  const provider = vi.fn<typeof fetch>().mockResolvedValue(geminiResponse([review]));
  vi.stubGlobal("fetch", provider);
  const api = createQuizEvaluationApi({ apiKey: "test-key" });
  expect(await request(api, { ...submission, answers: [{ questionId, answer: "Обновление списка можно отложить." }] }))
    .toEqual({ status: 200, body: { evaluations: [review] } });
  const payload = JSON.parse(String(provider.mock.calls[0][1]?.body));
  expect(JSON.parse(payload.contents[0].parts[0].text)[0].prompt).toContain("useTransition");
});

it("sends code only to JDoodle in one run, preserves metrics, and reuses both providers' results", async () => {
  const fetchProviders = vi.fn<typeof fetch>(async (input) => {
    if (String(input).includes("googleapis.com")) return geminiResponse([{ ...essayReview, extra: "discard" }]);
    return Response.json({
      statusCode: 200,
      cpuTime: "0.043",
      memory: "14192",
      output: JSON.stringify({ status: "finished", passed: [false, false, false, true] }),
    });
  });
  vi.stubGlobal("fetch", fetchProviders);
  const saved = new Map<string, string>();
  const cache = {
    read: (key: string) => saved.get(key),
    write: (key: string, body: string) => { saved.set(key, body); },
  };
  const options = { apiKey: "test-key", model: "test-model", cache, jdoodleConfig };
  const api = createQuizEvaluationApi(options);
  const body = { ...submission, answers: [{ ...essay, reference: "client-supplied reference" }, task] };
  const expected = { status: 200, body: { evaluations: [essayReview, {
    questionId: task.questionId,
    provider: "jdoodle",
    verdict: "failed",
    timeMs: 43,
    memoryKb: 14192,
    tests: getCodeSuite(task.questionId)?.testNames.map((name, index) => ({ name, passed: index === 3 })),
  }] } };
  expect(await request(api, body)).toEqual(expected);

  const restarted = createQuizEvaluationApi(options);
  expect(await request(restarted, { ...submission, answers: [task, essay] })).toEqual(expected);
  expect(fetchProviders).toHaveBeenCalledTimes(2);

  const gemini = fetchProviders.mock.calls.find(([url]) => String(url).includes("googleapis.com"));
  expect(gemini?.[1]?.headers).toMatchObject({ "x-goog-api-key": "test-key" });
  expect(JSON.parse(JSON.parse(String(gemini?.[1]?.body)).contents[0].parts[0].text))
    .toMatchObject([{ ...essay, reference: expect.stringContaining("roomId") }]);

  const jdoodle = fetchProviders.mock.calls.find(([url, init]) =>
    url === "https://api.jdoodle.com/v1/execute" && init?.method === "POST");
  expect(JSON.parse(String(jdoodle?.[1]?.body))).toMatchObject({
    ...jdoodleConfig,
    stdin: task.answer,
    script: getCodeSuite(task.questionId)?.program,
    language: "nodejs",
    versionIndex: "5",
  });
});

it("returns an explicit error when the key is missing or Gemini reports a quota limit", async () => {
  const fetchGemini = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 429 }));
  vi.stubGlobal("fetch", fetchGemini);

  expect(await request(createQuizEvaluationApi({ apiKey: "" }), essaysOnly))
    .toEqual({ status: 503, body: { error: "not_configured" } });
  expect(fetchGemini).not.toHaveBeenCalled();
  expect(await request(createQuizEvaluationApi({ apiKey: "test-key" }), essaysOnly))
    .toEqual({ status: 429, body: { error: "quota_exceeded" } });
  expect(fetchGemini).toHaveBeenCalledTimes(1);
});

it("retries a transient Gemini 503 without rerunning the code task", async () => {
  const gemini = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 503, headers: { "Retry-After": "0" } }))
    .mockResolvedValueOnce(geminiResponse([essayReview]));
  const jdoodle = vi.fn().mockResolvedValue(Response.json({
    statusCode: 200, output: JSON.stringify({ status: "finished", passed: [true, true, true, true] }),
  }));
  vi.stubGlobal("fetch", (url: string, init: RequestInit) =>
    url.includes("googleapis.com") ? gemini(url, init) : jdoodle());

  const api = createQuizEvaluationApi({ apiKey: "test-key", jdoodleConfig });
  expect(await request(api, submission)).toMatchObject({
    status: 200, body: { evaluations: [essayReview, { questionId: task.questionId, verdict: "passed" }] },
  });
  expect(gemini).toHaveBeenCalledTimes(2);
  expect(gemini.mock.calls[1]).toEqual(gemini.mock.calls[0]);
  expect(jdoodle).toHaveBeenCalledTimes(1);
});

it.each([
  { retryAfter: "0", calls: 2 },
  { retryAfter: "120", calls: 1 },
  { retryAfter: new Date(Date.now() + 120_000).toUTCString(), calls: 1 },
])("reports Gemini unavailability after $calls attempt(s) with Retry-After $retryAfter", async ({ retryAfter, calls }) => {
  const gemini = vi.fn().mockImplementation(() =>
    Promise.resolve(new Response(null, { status: 503, headers: { "Retry-After": retryAfter } })));
  vi.stubGlobal("fetch", gemini);
  expect(await request(createQuizEvaluationApi({ apiKey: "test-key" }), essaysOnly))
    .toEqual({ status: 503, body: { error: "gemini_temporarily_unavailable" } });
  expect(gemini).toHaveBeenCalledTimes(calls);
});

it("rejects cross-origin requests, duplicate IDs, and choice questions before using Gemini", async () => {
  const fetchGemini = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetchGemini);
  const api = createQuizEvaluationApi({ apiKey: "test-key" });

  expect((await request(api, submission, "https://other.example")).status).toBe(403);
  expect((await request(api, { ...submission, answers: [essay, essay] })).status).toBe(400);
  expect((await request(api, { ...submission, answers: [{ ...essay, questionId: "js-001" }] })).status).toBe(400);
  expect(fetchGemini).not.toHaveBeenCalled();
});

it.each([
  { reason: "omits a question", reviews: [essayReview] },
  { reason: "duplicates a question", reviews: [essayReview, essayReview] },
  { reason: "adds an unknown ID", reviews: [essayReview, { ...secondEssayReview, questionId: "unknown" }] },
  { reason: "returns an invalid score", reviews: [essayReview, { ...secondEssayReview, score: 11 }] },
])("rejects a batch that $reason", async ({ reviews }) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(geminiResponse(reviews)));

  expect(await request(createQuizEvaluationApi({ apiKey: "test-key" }), {
    ...submission, answers: [essay, { questionId: secondEssayReview.questionId, answer: "Пример ответа" }],
  }))
    .toEqual({ status: 502, body: { error: "evaluation_unavailable" } });
});

it("checks code without Gemini and recognizes a timeout in a successful JDoodle response", async () => {
  const fetchProviders = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
    statusCode: 200, output: "CPU Time Limit Exceeded", cpuTime: "2.01", memory: null,
  }));
  vi.stubGlobal("fetch", fetchProviders);

  const api = createQuizEvaluationApi({ apiKey: "", jdoodleConfig });
  expect(await request(api, { ...submission, answers: [task] })).toEqual({
    status: 200,
    body: { evaluations: [{
      questionId: task.questionId,
      provider: "jdoodle", verdict: "time_limit", timeMs: 2010, memoryKb: null, tests: [],
    }] },
  });
  expect(fetchProviders).toHaveBeenCalledTimes(1);
  expect(fetchProviders.mock.calls[0][0]).toBe("https://api.jdoodle.com/v1/execute");
});

it.each([429, 200])("offers a code self-check on a quota error with HTTP status %i and preserves the Gemini review", async (httpStatus) => {
  let runs = 0;
  const fetchProviders = vi.fn<typeof fetch>(async (url) => {
    if (String(url).includes("googleapis.com")) return geminiResponse([essayReview]);
    if (++runs === 1) return Response.json({ statusCode: 429, error: "Daily credits exhausted" }, { status: httpStatus });
    return Response.json({ statusCode: 200, output: JSON.stringify({ status: "finished", passed: [true, true, true, true] }) });
  });
  vi.stubGlobal("fetch", fetchProviders);
  const cached = new Map<string, string>();
  const api = createQuizEvaluationApi({
    apiKey: "test-key",
    jdoodleConfig,
    cache: {
      read: (key) => cached.get(key),
      write: (key, value) => { cached.set(key, value); },
    },
  });

  expect(await request(api, submission)).toEqual({
    status: 200, body: { evaluations: [essayReview], selfCheckQuestionIds: [task.questionId] },
  });
  expect(await request(api, submission)).toMatchObject({
    status: 200,
    body: { evaluations: [essayReview, { questionId: task.questionId, verdict: "passed" }] },
  });
  expect(fetchProviders.mock.calls.filter(([url]) => String(url).includes("googleapis.com"))).toHaveLength(1);
});
