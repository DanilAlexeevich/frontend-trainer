import type { IncomingMessage, ServerResponse } from "node:http";
import type { QuizSession } from "../src/types/index.ts";
import type { QuizSessionSummary, StoredQuizState } from "../src/features/quiz/quizStorage.ts";
import { sendJson } from "./http.ts";
import type { QuizDatabase, Statement } from "./quizDatabase.ts";

const maxBodyBytes = 4_000_000;
const pageSize = 20;

const schema: Statement[] = [
  { sql: `CREATE TABLE IF NOT EXISTS quiz_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    revision INTEGER NOT NULL,
    state TEXT NOT NULL
  ) STRICT` },
  { sql: "INSERT OR IGNORE INTO quiz_state VALUES (1, 0, 'null')" },
  { sql: `CREATE TABLE IF NOT EXISTS quiz_sessions (
    id TEXT PRIMARY KEY NOT NULL,
    completed_at TEXT NOT NULL,
    payload TEXT NOT NULL
  ) STRICT` },
  { sql: "CREATE INDEX IF NOT EXISTS quiz_sessions_recent ON quiz_sessions (completed_at DESC, id DESC)" },
  // Older SQLite files stored every session inside the state document.
  { sql: `INSERT INTO quiz_sessions (id, completed_at, payload)
    SELECT json_extract(previous.value, '$.id'), json_extract(previous.value, '$.completedAt'), previous.value
    FROM quiz_state, json_each(quiz_state.state, '$.sessions') AS previous
    WHERE quiz_state.id = 1
    ON CONFLICT(id) DO NOTHING` },
  { sql: `UPDATE quiz_state SET state = json_remove(state, '$.sessions')
    WHERE id = 1 AND json_type(state, '$.sessions') = 'array'` },
  { sql: `CREATE TABLE IF NOT EXISTS quiz_evaluation_cache (
    key TEXT NOT NULL UNIQUE,
    payload TEXT NOT NULL
  ) STRICT` },
];

const readState = { sql: "SELECT revision, state FROM quiz_state WHERE id = 1" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isActiveSession(value: unknown) {
  return isRecord(value) &&
    typeof value.id === "string" &&
    Array.isArray(value.questions) &&
    Array.isArray(value.answers) &&
    Number.isSafeInteger(value.currentQuestionIndex);
}

function isCompletedSession(value: unknown): value is QuizSession {
  return isRecord(value) &&
    typeof value.id === "string" && value.id.length > 0 && value.id.length <= 128 &&
    typeof value.completedAt === "string" && Number.isFinite(Date.parse(value.completedAt)) &&
    Array.isArray(value.results) &&
    Number.isSafeInteger(value.correctAnswers);
}

function isSaveRequest(value: unknown): value is StoredQuizState & { sessions: QuizSession[] } {
  return isRecord(value) &&
    isRecord(value.progress) &&
    (value.activeSession === null || isActiveSession(value.activeSession)) &&
    Array.isArray(value.sessions) &&
    value.sessions.every(isCompletedSession);
}

function getCursor(token: string): [string, string] {
  const cursor: unknown = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
  if (!Array.isArray(cursor) || cursor.length !== 2 || cursor.some((item) => typeof item !== "string")) {
    throw new Error("Invalid history cursor");
  }
  return [cursor[0], cursor[1]];
}

export function createQuizStateApi(database: QuizDatabase) {
  let initialized: Promise<unknown> | undefined;

  function initialize() {
    initialized ??= database.batch(schema, "write").catch((error) => {
      initialized = undefined;
      throw error;
    });
    return initialized;
  }

  async function handle(request: IncomingMessage, response: ServerResponse) {
    try {
      await initialize();

      if (request.method === "GET") {
        const [saved, latest, count] = await database.batch([
          readState,
          { sql: "SELECT payload FROM quiz_sessions ORDER BY completed_at DESC, id DESC LIMIT 1" },
          { sql: "SELECT COUNT(*) AS total FROM quiz_sessions" },
        ], "read");
        const row = saved.rows[0];
        sendJson(response, 200, {
          revision: row.revision,
          state: JSON.parse(String(row.state)),
          latestSession: latest.rows[0] ? JSON.parse(String(latest.rows[0].payload)) : null,
          sessionsCount: Number(count.rows[0].total),
        });
        return;
      }

      if (request.method !== "PUT") {
        response.setHeader("Allow", "GET, PUT");
        sendJson(response, 405, { error: "Method not allowed" });
        return;
      }

      if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
        sendJson(response, 415, { error: "Expected application/json" });
        return;
      }

      const version = /^"(\d+)"$/.exec(request.headers["if-match"] ?? "");
      const revision = version ? Number(version[1]) : NaN;
      if (!Number.isSafeInteger(revision)) {
        sendJson(response, 428, { error: "Expected a state revision in If-Match" });
        return;
      }

      const chunks: Buffer[] = [];
      let bytes = 0;
      for await (const chunk of request.iterator({ destroyOnReturn: false }) as AsyncIterable<Buffer>) {
        bytes += chunk.length;
        if (bytes > maxBodyBytes) {
          sendJson(response, 413, { error: "Quiz state is too large" });
          return;
        }
        chunks.push(chunk);
      }

      let payload: unknown;
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        sendJson(response, 400, { error: "Invalid JSON" });
        return;
      }
      if (!isSaveRequest(payload)) {
        sendJson(response, 400, { error: "Invalid quiz state" });
        return;
      }

      const { progress, activeSession, sessions } = payload;
      const serialized = JSON.stringify({ progress, activeSession });
      const inserts: Statement[] = sessions.map((session) => ({
        sql: `INSERT INTO quiz_sessions (id, completed_at, payload)
          SELECT ?, ?, ? FROM quiz_state WHERE id = 1 AND revision = ?
          ON CONFLICT(id) DO NOTHING`,
        args: [session.id, session.completedAt, JSON.stringify(session), revision],
      }));
      const sessionIds = [...new Set(sessions.map(({ id }) => id))];
      const confirm: Statement = {
        sql: "SELECT COUNT(*) AS total FROM quiz_sessions WHERE id IN (SELECT value FROM json_each(?))",
        args: [JSON.stringify(sessionIds)],
      };
      const results = await database.batch([
        // The guarded inserts and the update run in the same write transaction.
        ...inserts,
        { sql: "UPDATE quiz_state SET revision = revision + 1, state = ? WHERE id = 1 AND revision = ?", args: [serialized, revision] },
        readState,
        confirm,
      ], "write");
      const [updated, current, existing] = results.slice(inserts.length);

      if (updated.rowsAffected === 1) {
        sendJson(response, 200, { revision: revision + 1 });
        return;
      }

      const row = current.rows[0];
      if (row.state === serialized && Number(existing.rows[0].total) === sessionIds.length) {
        sendJson(response, 200, { revision: row.revision });
        return;
      }
      sendJson(response, 412, { error: "Quiz state has changed" });
    } catch (error) {
      console.error("Quiz state request failed", error);
      if (!response.headersSent) sendJson(response, 500, { error: "Quiz state is unavailable" });
      else response.destroy();
    }
  }

  async function history(request: IncomingMessage, response: ServerResponse) {
    if (request.method !== "GET") {
      response.setHeader("Allow", "GET");
      sendJson(response, 405, { error: "Method not allowed" });
      return;
    }

    try {
      await initialize();
      const params = new URL(request.url ?? "/", "http://localhost").searchParams;
      const id = params.get("id");
      if (id !== null) {
        const [result] = await database.batch([{ sql: "SELECT payload FROM quiz_sessions WHERE id = ?", args: [id] }], "read");
        const row = result.rows[0];
        if (row) sendJson(response, 200, JSON.parse(String(row.payload)));
        else sendJson(response, 404, { error: "Quiz not found" });
        return;
      }

      let cursor: [string, string] | undefined;
      const token = params.get("cursor");
      if (token !== null) {
        try {
          cursor = getCursor(token);
        } catch {
          sendJson(response, 400, { error: "Invalid history cursor" });
          return;
        }
      }
      const beforeCursor = cursor ? "WHERE (completed_at, id) < (?, ?)" : "";
      const [result] = await database.batch([{
        sql: `SELECT id, completed_at AS completedAt,
          json_extract(payload, '$.mode') AS mode,
          json_extract(payload, '$.percentage') AS percentage,
          json_extract(payload, '$.correctAnswers') AS correctAnswers,
          json_extract(payload, '$.totalQuestions') AS totalQuestions
          FROM quiz_sessions
          ${beforeCursor}
          ORDER BY completed_at DESC, id DESC LIMIT ?`,
        args: cursor ? [...cursor, pageSize + 1] : [pageSize + 1],
      }], "read");
      const sessions = result.rows.slice(0, pageSize) as unknown as QuizSessionSummary[];
      const last = sessions.at(-1);
      const nextCursor = last && result.rows.length > pageSize
        ? Buffer.from(JSON.stringify([last.completedAt, last.id])).toString("base64url")
        : null;
      sendJson(response, 200, { sessions, nextCursor });
    } catch (error) {
      console.error("Quiz history request failed", error);
      if (!response.headersSent) sendJson(response, 500, { error: "Quiz history is unavailable" });
      else response.destroy();
    }
  }

  const evaluationCache = {
    async read(key: string) {
      await initialize();
      const [result] = await database.batch([{
        sql: "SELECT payload FROM quiz_evaluation_cache WHERE key = ?", args: [key],
      }], "read");
      return result.rows[0]?.payload as string | undefined;
    },
    async write(key: string, payload: string) {
      await initialize();
      await database.batch([
        { sql: "INSERT OR IGNORE INTO quiz_evaluation_cache (key, payload) VALUES (?, ?)", args: [key, payload] },
        { sql: `DELETE FROM quiz_evaluation_cache
          WHERE rowid IN (SELECT rowid FROM quiz_evaluation_cache ORDER BY rowid DESC LIMIT -1 OFFSET 100)` },
      ], "write");
    },
  };

  return { handle, history, evaluationCache, close: () => database.close() };
}
