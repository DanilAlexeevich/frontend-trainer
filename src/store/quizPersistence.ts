import { quizStatePath, type QuizStateResponse, type StoredQuizState } from "../features/quiz/quizStorage";
import type { QuizSession } from "../types";
import { useQuizStore } from "./useQuizStore";

export type SaveStatus =
  | "loading"
  | "load-error"
  | "ready"
  | "save-error"
  | "conflict";

function progressForCurrentBank(saved: StoredQuizState["progress"] = {}): StoredQuizState["progress"] {
  const initial = useQuizStore.getInitialState().progress;
  return Object.fromEntries(Object.entries(initial).map(([id, fresh]) => [id, saved[id] ?? fresh]));
}

function snapshot({ progress, activeSession }: StoredQuizState): StoredQuizState {
  return { progress: progressForCurrentBank(progress), activeSession };
}

export function connectQuizPersistence(onStatus: (status: SaveStatus) => void) {
  const controller = new AbortController();
  const signal = () => AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]);
  let revision: number | undefined;
  let latest = "";
  let saved = "";
  const unsavedSessions = new Map<string, QuizSession>();
  let pendingWrite: { state: string; sessions: QuizSession[] } | undefined;
  let busy = false;
  let conflict = false;
  let unsubscribe: (() => void) | undefined;

  async function save() {
    if (busy || conflict || revision === undefined) return;
    if (latest === saved && !pendingWrite && unsavedSessions.size === 0) return;

    busy = true;
    try {
      while (pendingWrite || latest !== saved || unsavedSessions.size > 0) {
        const write = pendingWrite ?? { state: latest, sessions: [...unsavedSessions.values()] };
        pendingWrite = write;
        const response = await fetch(quizStatePath, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "If-Match": `"${revision}"`,
          },
          body: JSON.stringify({ ...JSON.parse(write.state), sessions: write.sessions }),
          signal: signal(),
        });

        if (response.status === 412) {
          conflict = true;
          onStatus("conflict");
          return;
        }
        if (!response.ok) throw new Error("Could not save training progress");

        const result: { revision: number } = await response.json();
        revision = result.revision;
        saved = write.state;
        for (const { id } of write.sessions) unsavedSessions.delete(id);
        pendingWrite = undefined;
      }

      if (!controller.signal.aborted) onStatus("ready");
    } catch {
      if (!controller.signal.aborted) onStatus("save-error");
    } finally {
      busy = false;
    }
  }

  async function load() {
    if (busy) return;
    busy = true;
    onStatus("loading");

    try {
      const response = await fetch(quizStatePath, { signal: signal() });
      if (!response.ok) throw new Error("Could not load training progress");

      const result: QuizStateResponse = await response.json();
      if (controller.signal.aborted) return;

      useQuizStore.setState({
        activeSession: result.state?.activeSession ?? null,
        progress: progressForCurrentBank(result.state?.progress),
        sessions: result.latestSession ? [result.latestSession] : [],
        sessionsCount: result.sessionsCount,
      });

      revision = result.revision;
      latest = saved = JSON.stringify(snapshot(useQuizStore.getState()));
      unsubscribe = useQuizStore.subscribe((state, previous) => {
        if (
          state.activeSession === previous.activeSession &&
          state.sessions === previous.sessions &&
          state.progress === previous.progress
        ) return;

        const completed = state.sessions[0];
        if (completed && completed.id !== previous.sessions[0]?.id) {
          unsavedSessions.set(completed.id, completed);
        }
        latest = JSON.stringify(snapshot(state));
        void save();
      });
      onStatus("ready");
    } catch {
      if (!controller.signal.aborted) onStatus("load-error");
    } finally {
      busy = false;
    }
  }

  function retry() {
    if (revision === undefined) void load();
    else void save();
  }

  function warnIfUnsaved(event: BeforeUnloadEvent) {
    if (latest === saved && !pendingWrite && unsavedSessions.size === 0) return;
    event.preventDefault();
  }

  window.addEventListener("online", retry);
  window.addEventListener("beforeunload", warnIfUnsaved);
  retry();

  return {
    retry,
    disconnect() {
      controller.abort();
      unsubscribe?.();
      window.removeEventListener("online", retry);
      window.removeEventListener("beforeunload", warnIfUnsaved);
    },
  };
}
