import { createHash, timingSafeEqual } from "node:crypto";

export const installAssets = new Set([
  "/manifest.webmanifest",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
]);

export function checkTrainerAuth(
  authorization: string | null | undefined,
  password = process.env.TRAINER_PASSWORD,
): { status: number; headers: Record<string, string> } | null {
  if (!password) return { status: 503, headers: { "Cache-Control": "no-store" } };

  const credentials = /^Basic (\S+)$/i.exec(authorization ?? "")?.[1];
  const expected = Buffer.from(`trainer:${password}`, "utf8").toString("base64");
  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (credentials && timingSafeEqual(digest(credentials), digest(expected))) return null;

  return {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Frontend Trainer", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  };
}
