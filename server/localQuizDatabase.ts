import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { QuizDatabase } from "./quizDatabase.ts";

export function createLocalQuizDatabase(databasePath: string): QuizDatabase {
  const filename = databasePath === ":memory:" ? databasePath : resolve(databasePath);
  if (filename !== ":memory:") mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec("PRAGMA busy_timeout = 5000");

  return {
    async batch(statements, mode) {
      db.exec(mode === "write" ? "BEGIN IMMEDIATE" : "BEGIN");
      try {
        const results = statements.map(({ sql, args = [] }) => {
          const statement = db.prepare(sql);
          return statement.columns().length > 0
            ? { rows: statement.all(...args), rowsAffected: 0 }
            : { rows: [], rowsAffected: Number(statement.run(...args).changes) };
        });
        db.exec("COMMIT");
        return results;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close: () => db.close(),
  };
}
