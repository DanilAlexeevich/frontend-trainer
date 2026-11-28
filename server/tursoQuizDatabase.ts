import { createClient } from "@libsql/client/web";
import type { QuizDatabase } from "./quizDatabase.ts";

export function createTursoQuizDatabase(
  url = process.env.TURSO_DATABASE_URL,
  authToken = process.env.TURSO_AUTH_TOKEN,
): QuizDatabase {
  if (!url || !authToken) throw new Error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN");
  const client = createClient({ url, authToken });
  return {
    batch: (statements, mode) => client.batch(statements, mode),
    close: () => client.close(),
  };
}
