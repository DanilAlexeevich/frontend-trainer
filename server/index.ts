import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { createQuizStateApi } from "./quizState.ts";
import { createLocalQuizDatabase } from "./localQuizDatabase.ts";
import { checkTrainerAuth, installAssets } from "./trainerAuth.ts";
import { quizHistoryPath, quizStatePath } from "../src/features/quiz/quizStorage.ts";
import { createQuizEvaluationApi } from "./quizEvaluationApi.ts";
import { quizEvaluationPath } from "../src/features/quiz/quizEvaluation.ts";

const password = process.env.TRAINER_PASSWORD;
if (!password) throw new Error("Set TRAINER_PASSWORD before starting the server");

const dist = new URL("../dist/", import.meta.url);
await stat(new URL("index.html", dist));

const quizState = createQuizStateApi(createLocalQuizDatabase(process.env.TRAINER_DB ?? ".trainer/quiz.sqlite"));
const evaluateQuiz = createQuizEvaluationApi({ cache: quizState.evaluationCache });
const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".webmanifest", "application/manifest+json"],
]);
const server = createServer(async (request, response) => {
  const pathname = request.url?.split("?")[0] ?? "";
  const installAsset = installAssets.has(pathname);
  if (!installAsset) {
    const denied = checkTrainerAuth(request.headers.authorization, password);
    if (denied) {
      response.writeHead(denied.status, denied.headers).end();
      return;
    }
  }

  if (pathname === quizStatePath) {
    await quizState.handle(request, response);
    return;
  }
  if (pathname === quizHistoryPath) {
    await quizState.history(request, response);
    return;
  }
  if (pathname === quizEvaluationPath) {
    await evaluateQuiz(request, response);
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const asset = /^\/assets\/([\w.-]+)$/.exec(pathname)?.[1];
  const rootAsset = installAsset || pathname === "/icons.svg" || pathname === "/favicon.svg";
  const page = !pathname.startsWith("/api/") && request.headers.accept?.includes("text/html");
  const file = asset ? join("assets", asset) : rootAsset ? pathname.slice(1) : page ? "index.html" : null;
  const contentType = file && contentTypes.get(extname(file));

  if (!file || !contentType) {
    response.writeHead(404).end();
    return;
  }

  try {
    const body = await readFile(new URL(file.replaceAll("\\", "/"), dist));
    response.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": body.length,
      "Cache-Control": asset ? "private, max-age=31536000, immutable" : "no-cache",
      "X-Content-Type-Options": "nosniff",
    }).end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    const missing = error instanceof Error && "code" in error && error.code === "ENOENT";
    response.writeHead(missing ? 404 : 500).end();
  }
});

server.on("close", quizState.close);
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1", () => {
  console.log("Frontend Trainer listening", server.address());
});
