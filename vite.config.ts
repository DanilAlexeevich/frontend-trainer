import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from "vite";
import { createQuizStateApi } from "./server/quizState.ts";
import { createLocalQuizDatabase } from "./server/localQuizDatabase.ts";
import { quizHistoryPath, quizStatePath } from "./src/features/quiz/quizStorage.ts";
import { createQuizEvaluationApi } from "./server/quizEvaluationApi.ts";
import { quizEvaluationPath } from "./src/features/quiz/quizEvaluation.ts";

function mountLocalQuizApi(server: ViteDevServer | PreviewServer) {
  const api = createQuizStateApi(createLocalQuizDatabase(process.env.TRAINER_DB ?? ".trainer/dev.sqlite"));
  const env = loadEnv(server.config.mode, server.config.envDir || server.config.root, "GIGACHAT_");
  const codeEnv = loadEnv(server.config.mode, server.config.envDir || server.config.root, "JDOODLE_");
  const evaluateQuiz = createQuizEvaluationApi({
    authKey: env.GIGACHAT_AUTH_KEY?.trim(),
    model: env.GIGACHAT_MODEL?.trim() || undefined,
    scope: env.GIGACHAT_SCOPE?.trim() || undefined,
    jdoodleConfig: {
      clientId: codeEnv.JDOODLE_CLIENT_ID,
      clientSecret: codeEnv.JDOODLE_CLIENT_SECRET,
    },
    cache: api.evaluationCache,
  });
  server.httpServer?.once("close", api.close);
  server.middlewares.use((request, response, next) => {
    const pathname = request.url?.split("?")[0];
    if (pathname === quizStatePath) void api.handle(request, response);
    else if (pathname === quizHistoryPath) void api.history(request, response);
    else if (pathname === quizEvaluationPath) void evaluateQuiz(request, response);
    else next();
  });
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: "quiz-state",
      configureServer: mountLocalQuizApi,
      configurePreviewServer: mountLocalQuizApi,
    },
  ],
});
