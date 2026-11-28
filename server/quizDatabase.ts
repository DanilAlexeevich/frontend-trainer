export interface Statement {
  sql: string;
  args?: Array<string | number | null>;
}

interface QueryResult {
  rows: readonly Record<string, unknown>[];
  rowsAffected: number;
}

export interface QuizDatabase {
  batch: (statements: Statement[], mode: "read" | "write") => Promise<readonly QueryResult[]>;
  close: () => void;
}
