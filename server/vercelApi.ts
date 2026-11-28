import type { IncomingMessage, ServerResponse } from "node:http";
import { checkTrainerAuth } from "./trainerAuth.ts";
import { sendJson } from "./http.ts";
import { createQuizStateApi } from "./quizState.ts";
import { createTursoQuizDatabase } from "./tursoQuizDatabase.ts";
import { createQuizEvaluationApi } from "./quizEvaluationApi.ts";

function createApi() {
  const storage = createQuizStateApi(createTursoQuizDatabase());
  return {
    state: storage.handle,
    history: storage.history,
    evaluate: createQuizEvaluationApi({ cache: storage.evaluationCache }),
  };
}

let api: ReturnType<typeof createApi> | undefined;

export function quizFunction(route: keyof ReturnType<typeof createApi>) {
  return async (request: IncomingMessage, response: ServerResponse) => {
    const denied = checkTrainerAuth(request.headers.authorization);
    if (denied) {
      response.writeHead(denied.status, denied.headers).end();
      return;
    }

    try {
      api ??= createApi();
      await api[route](request, response);
    } catch (error) {
      console.error("Trainer function failed", error);
      if (!response.headersSent) sendJson(response, 500, { error: "Trainer API is unavailable" });
      else response.destroy();
    }
  };
}
