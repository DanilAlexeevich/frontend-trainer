import { expect, it, vi } from "vitest";
import type { QuizSession } from "../types";
import { connectQuizPersistence } from "./quizPersistence";
import { useQuizStore } from "./useQuizStore";

const previous: QuizSession = {
  id: "previous",
  mode: "medium",
  startedAt: "2026-11-26T10:00:00.000Z",
  completedAt: "2026-11-26T10:10:00.000Z",
  totalQuestions: 1,
  correctAnswers: 1,
  percentage: 100,
  results: [],
};

it("loads the latest result and sends only newly completed sessions", async () => {
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({
      revision: 4,
      state: { progress: {}, activeSession: null },
      latestSession: previous,
      sessionsCount: 80,
    }))
    .mockResolvedValueOnce(Response.json({ revision: 5 }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ revision: 6 }))
    .mockResolvedValueOnce(Response.json({ revision: 7 }));
  vi.stubGlobal("fetch", request);
  vi.stubGlobal("window", new EventTarget());
  const status = vi.fn();
  const connection = connectQuizPersistence(status);

  try {
    await vi.waitFor(() => expect(status).toHaveBeenLastCalledWith("ready"));
    expect(useQuizStore.getState().sessions).toEqual([previous]);
    expect(useQuizStore.getState().sessionsCount).toBe(80);

    useQuizStore.getState().recordAnswer("js-001", true);
    await vi.waitFor(() => expect(status.mock.calls.filter(([value]) => value === "ready")).toHaveLength(2));
    expect(JSON.parse(String(request.mock.calls[1][1]?.body)).sessions).toEqual([]);

    const completed = { ...previous, id: "new" };
    useQuizStore.getState().addSession(completed);
    await vi.waitFor(() => expect(status).toHaveBeenLastCalledWith("save-error"));
    connection.retry();
    await vi.waitFor(() => expect(status).toHaveBeenLastCalledWith("ready"));
    expect(JSON.parse(String(request.mock.calls[2][1]?.body)).sessions).toEqual([completed]);
    expect(request.mock.calls[3][1]?.body).toBe(request.mock.calls[2][1]?.body);

    useQuizStore.getState().recordAnswer("js-001", false);
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(5));
    expect(JSON.parse(String(request.mock.calls[4][1]?.body)).sessions).toEqual([]);
    expect(useQuizStore.getState().sessionsCount).toBe(81);
  } finally {
    connection.disconnect();
    useQuizStore.setState(useQuizStore.getInitialState(), true);
    vi.unstubAllGlobals();
  }
});
