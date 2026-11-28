import { mkdtemp, rmdir, unlink } from "node:fs/promises";
import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, it, vi } from "vitest";
import { createLocalQuizDatabase } from "./localQuizDatabase.ts";
import { createQuizStateApi } from "./quizState.ts";

type Api = ReturnType<typeof createQuizStateApi>;

async function request(handler: Api["handle"], state?: unknown, revision = 0, url = "/api/quiz-state") {
  const incoming = new IncomingMessage(new Socket());
  incoming.method = state ? "PUT" : "GET";
  incoming.url = url;
  incoming.headers = { "content-type": "application/json", "if-match": '"' + revision + '"' };
  if (state) incoming.push(Buffer.from(JSON.stringify(state)));
  incoming.push(null);

  const response = new ServerResponse(incoming);
  const end = vi.spyOn(response, "end").mockReturnValue(response);
  await handler(incoming, response);

  return { status: response.statusCode, body: JSON.parse(String(end.mock.calls[0]?.[0])) };
}

const progress = { q1: { questionId: "q1", category: "medium", totalAttempts: 1 } };
const activeSession = {
  id: "current",
  currentQuestionIndex: 0,
  questions: [{
    id: "q1",
    type: "single-choice",
    correctOptionId: "a",
    options: [{ id: "b", text: "Second option" }, { id: "a", text: "First option" }],
  }],
  answers: [{ questionId: "q1", value: "a", isCorrect: true }],
};
const completed = {
  id: "previous",
  mode: "medium",
  completedAt: "2026-11-26T10:00:00.000Z",
  correctAnswers: 1,
  percentage: 100,
  totalQuestions: 1,
  results: [{ questionSnapshot: { id: "q1" } }],
};

it("persists sessions on disk, accepts identical retries and rejects conflicting writes", async () => {
  const directory = await mkdtemp(join(tmpdir(), "frontend-trainer-"));
  const filename = join(directory, "test.sqlite");
  let api = createQuizStateApi(createLocalQuizDatabase(filename));
  const state = { progress, activeSession };
  const payload = { ...state, sessions: [completed] };
  try {
    expect((await request(api.handle)).body).toEqual({
      revision: 0, state: null, latestSession: null, sessionsCount: 0,
    });
    expect(await request(api.handle, payload)).toEqual({ status: 200, body: { revision: 1 } });

    api.close();
    api = createQuizStateApi(createLocalQuizDatabase(filename));

    expect(await request(api.handle, payload)).toEqual({ status: 200, body: { revision: 1 } });
    const stale = await request(api.handle, { ...payload, sessions: [{ ...completed, id: "other" }] });
    expect(stale.status).toBe(412);
    expect((await request(api.handle)).body).toEqual({
      revision: 1, state, latestSession: completed, sessionsCount: 1,
    });

    expect(await request(api.handle, { progress, activeSession: null, sessions: [] }, 1))
      .toEqual({ status: 200, body: { revision: 2 } });
    expect((await request(api.history, undefined, 0, "/api/quiz-history?id=previous")).body)
      .toEqual(completed);
  } finally {
    api.close();
    await unlink(filename);
    await rmdir(directory);
  }
});

it("migrates legacy history and paginates summaries without repeating rows", async () => {
  const directory = await mkdtemp(join(tmpdir(), "frontend-trainer-"));
  const filename = join(directory, "legacy.sqlite");
  const legacy = new DatabaseSync(filename);
  const sessions = Array.from({ length: 22 }, (_, index) => ({
    ...completed,
    id: "session-" + String(index).padStart(2, "0"),
  }));
  legacy.exec("CREATE TABLE quiz_state (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, state TEXT NOT NULL)");
  legacy.prepare("INSERT INTO quiz_state VALUES (1, 7, ?)").run(JSON.stringify({ progress, activeSession, sessions }));
  legacy.close();

  const api = createQuizStateApi(createLocalQuizDatabase(filename));
  try {
    expect((await request(api.handle)).body).toEqual({
      revision: 7,
      state: { progress, activeSession },
      latestSession: sessions[21],
      sessionsCount: 22,
    });
    const first = await request(api.history, undefined, 0, "/api/quiz-history");
    expect(first.body.sessions).toHaveLength(20);
    expect(first.body.sessions[0]).not.toHaveProperty("results");
    const second = await request(api.history, undefined, 0, "/api/quiz-history?cursor=" + first.body.nextCursor);
    expect(second.body.sessions.map(({ id }: { id: string }) => id)).toEqual(["session-01", "session-00"]);
    expect(second.body.nextCursor).toBeNull();
    expect((await request(api.history, undefined, 0, "/api/quiz-history?id=session-00")).body)
      .toEqual(sessions[0]);
  } finally {
    api.close();
    await unlink(filename);
    await rmdir(directory);
  }
});
