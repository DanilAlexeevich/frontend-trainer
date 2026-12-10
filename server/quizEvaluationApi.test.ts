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

function gigaChatResponse(evaluations: unknown[]) {
  return Response.json({
    choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ evaluations }) } }],
  });
}

function stubProviders(provider: typeof fetch) {
  const authorize = vi.fn(() => Promise.resolve(Response.json({
    access_token: "test-access-token", expires_at: Date.now() + 1_800_000,
  })));
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    url === "https://ngw.devices.sberbank.ru:9443/api/v2/oauth" ? authorize() : provider(url, init));
  return authorize;
}

it("can still grade the original prompt when an unfinished quiz contains a retired question", async () => {
  const questionId = "react-029";
  const review = { ...essayReview, questionId };
  const provider = vi.fn<typeof fetch>().mockResolvedValue(gigaChatResponse([review]));
  stubProviders(provider);
  const api = createQuizEvaluationApi({ authKey: "test-key" });
  expect(await request(api, { ...submission, answers: [{ questionId, answer: "Обновление списка можно отложить." }] }))
    .toEqual({ status: 200, body: { evaluations: [review] } });
  const payload = JSON.parse(String(provider.mock.calls[0][1]?.body));
  expect(JSON.parse(payload.messages[1].content)[0].prompt).toContain("useTransition");
});

it("sends code only to JDoodle in one run, preserves metrics, and reuses both providers' results", async () => {
  const fetchProviders = vi.fn<typeof fetch>(async (input) => {
    if (String(input).includes("api.giga.chat")) return gigaChatResponse([{ ...essayReview, extra: "discard" }]);
    return Response.json({
      statusCode: 200,
      cpuTime: "0.043",
      memory: "14192",
      output: JSON.stringify({ status: "finished", passed: [false, false, false, true] }),
    });
  });
  stubProviders(fetchProviders);
  const saved = new Map<string, string>();
  const cache = {
    read: (key: string) => saved.get(key),
    write: (key: string, body: string) => { saved.set(key, body); },
  };
  const options = { authKey: "test-key", model: "test-model", cache, jdoodleConfig };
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

  const gigaChat = fetchProviders.mock.calls.find(([url]) => String(url).includes("api.giga.chat"));
  expect(gigaChat?.[1]?.headers).toMatchObject({ Authorization: "Bearer test-access-token" });
  const payload = JSON.parse(String(gigaChat?.[1]?.body));
  expect(payload).toMatchObject({ model: "test-model", response_format: { type: "json_schema", strict: true } });
  expect(JSON.parse(payload.messages[1].content))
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

it("returns an explicit error when the key is missing or GigaChat reports a quota limit", async () => {
  const fetchGigaChat = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 429 }));
  const authorize = stubProviders(fetchGigaChat);

  expect(await request(createQuizEvaluationApi({ authKey: "" }), essaysOnly))
    .toEqual({ status: 503, body: { error: "not_configured" } });
  expect(fetchGigaChat).not.toHaveBeenCalled();
  expect(authorize).not.toHaveBeenCalled();
  expect(await request(createQuizEvaluationApi({ authKey: "test-key" }), essaysOnly))
    .toEqual({ status: 429, body: { error: "quota_exceeded" } });
  expect(fetchGigaChat).toHaveBeenCalledTimes(1);
});

it("retries a transient GigaChat 503 without rerunning the code task", async () => {
  const gigaChat = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 503, headers: { "Retry-After": "0" } }))
    .mockResolvedValueOnce(gigaChatResponse([essayReview]));
  const jdoodle = vi.fn().mockResolvedValue(Response.json({
    statusCode: 200, output: JSON.stringify({ status: "finished", passed: [true, true, true, true] }),
  }));
  stubProviders((url, init) =>
    String(url).includes("api.giga.chat") ? gigaChat(url, init) : jdoodle());

  const api = createQuizEvaluationApi({ authKey: "test-key", jdoodleConfig });
  expect(await request(api, submission)).toMatchObject({
    status: 200, body: { evaluations: [essayReview, { questionId: task.questionId, verdict: "passed" }] },
  });
  expect(gigaChat).toHaveBeenCalledTimes(2);
  expect(gigaChat.mock.calls[1]).toEqual(gigaChat.mock.calls[0]);
  expect(jdoodle).toHaveBeenCalledTimes(1);
});

it("reports an invalid authorization key without submitting answers", async () => {
  const provider = vi.fn().mockResolvedValue(new Response(null, { status: 401 }));
  vi.stubGlobal("fetch", provider);
  expect(await request(createQuizEvaluationApi({ authKey: "bad-key" }), essaysOnly))
    .toEqual({ status: 503, body: { error: "gigachat_access_denied" } });
  expect(provider).toHaveBeenCalledTimes(1);
  expect(provider.mock.calls[0][0]).toBe("https://ngw.devices.sberbank.ru:9443/api/v2/oauth");
});

it("distinguishes an exhausted token balance from a temporary rate limit", async () => {
  stubProviders(vi.fn().mockResolvedValue(new Response(null, { status: 402 })));
  expect(await request(createQuizEvaluationApi({ authKey: "test-key" }), essaysOnly))
    .toEqual({ status: 429, body: { error: "gigachat_balance_exhausted" } });
});

it.each([
  { retryAfter: "0", calls: 2 },
  { retryAfter: "120", calls: 1 },
  { retryAfter: new Date(Date.now() + 120_000).toUTCString(), calls: 1 },
])("reports GigaChat unavailability after $calls attempt(s) with Retry-After $retryAfter", async ({ retryAfter, calls }) => {
  const gigaChat = vi.fn().mockImplementation(() =>
    Promise.resolve(new Response(null, { status: 503, headers: { "Retry-After": retryAfter } })));
  stubProviders(gigaChat);
  expect(await request(createQuizEvaluationApi({ authKey: "test-key" }), essaysOnly))
    .toEqual({ status: 503, body: { error: "gigachat_temporarily_unavailable" } });
  expect(gigaChat).toHaveBeenCalledTimes(calls);
});

it("rejects cross-origin requests, duplicate IDs, and choice questions before using GigaChat", async () => {
  const fetchGigaChat = vi.fn<typeof fetch>();
  stubProviders(fetchGigaChat);
  const api = createQuizEvaluationApi({ authKey: "test-key" });

  expect((await request(api, submission, "https://other.example")).status).toBe(403);
  expect((await request(api, { ...submission, answers: [essay, essay] })).status).toBe(400);
  expect((await request(api, { ...submission, answers: [{ ...essay, questionId: "js-001" }] })).status).toBe(400);
  expect(fetchGigaChat).not.toHaveBeenCalled();
});

it.each([
  { reason: "omits a question", reviews: [essayReview] },
  { reason: "duplicates a question", reviews: [essayReview, essayReview] },
  { reason: "adds an unknown ID", reviews: [essayReview, { ...secondEssayReview, questionId: "unknown" }] },
  { reason: "returns an invalid score", reviews: [essayReview, { ...secondEssayReview, score: 11 }] },
])("rejects a batch that $reason", async ({ reviews }) => {
  stubProviders(vi.fn().mockResolvedValue(gigaChatResponse(reviews)));

  expect(await request(createQuizEvaluationApi({ authKey: "test-key" }), {
    ...submission, answers: [essay, { questionId: secondEssayReview.questionId, answer: "Пример ответа" }],
  }))
    .toEqual({ status: 502, body: { error: "evaluation_unavailable" } });
});

it("checks code without GigaChat and recognizes a timeout in a successful JDoodle response", async () => {
  const fetchProviders = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
    statusCode: 200, output: "CPU Time Limit Exceeded", cpuTime: "2.01", memory: null,
  }));
  stubProviders(fetchProviders);

  const api = createQuizEvaluationApi({ authKey: "", jdoodleConfig });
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

it.each([429, 200])("offers a code self-check on a quota error with HTTP status %i and preserves the GigaChat review", async (httpStatus) => {
  let runs = 0;
  const fetchProviders = vi.fn<typeof fetch>(async (url) => {
    if (String(url).includes("api.giga.chat")) return gigaChatResponse([essayReview]);
    if (++runs === 1) return Response.json({ statusCode: 429, error: "Daily credits exhausted" }, { status: httpStatus });
    return Response.json({ statusCode: 200, output: JSON.stringify({ status: "finished", passed: [true, true, true, true] }) });
  });
  stubProviders(fetchProviders);
  const cached = new Map<string, string>();
  const api = createQuizEvaluationApi({
    authKey: "test-key",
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
  expect(fetchProviders.mock.calls.filter(([url]) => String(url).includes("api.giga.chat"))).toHaveLength(1);
});
