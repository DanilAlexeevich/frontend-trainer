import { next } from "@vercel/functions";
import { checkTrainerAuth, installAssets } from "./server/trainerAuth.ts";

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api/).*)"],
};

export default function middleware(request: Request) {
  if (installAssets.has(new URL(request.url).pathname)) return next();

  const denied = checkTrainerAuth(request.headers.get("authorization"));
  return denied ? new Response(null, denied) : next();
}
