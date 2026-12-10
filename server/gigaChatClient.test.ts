import { afterEach, expect, it, vi } from "vitest";
import { createGigaChatClient } from "./gigaChatClient.ts";

afterEach(() => vi.unstubAllGlobals());

it("shares an OAuth request and refreshes a rejected bearer token once", async () => {
  const credentials: string[] = [];
  const ids = new Set<string>();
  const transport = vi.fn<typeof fetch>(async (url, init) => {
    const headers = new Headers(init?.headers);
    if (String(url).endsWith("/oauth")) {
      expect(init?.method).toBe("POST");
      expect(init?.body).toBe("scope=GIGACHAT_API_PERS");
      expect(headers.get("Authorization")).toBe("Basic test-key");
      const requestId = headers.get("RqUID")!;
      expect(requestId).toMatch(/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i);
      ids.add(requestId);
      return Response.json({ access_token: `token-${ids.size}`, expires_at: Date.now() + 1_800_000 });
    }
    expect(url).toBe("https://api.giga.chat/v1/chat/completions");
    const bearer = headers.get("Authorization")!;
    credentials.push(bearer);
    return new Response(null, { status: bearer === "Bearer token-1" ? 401 : 200 });
  });
  vi.stubGlobal("fetch", transport);
  const complete = createGigaChatClient("test-key", "GIGACHAT_API_PERS");
  const signal = AbortSignal.timeout(1000);
  const results = await Promise.all([complete("{}", signal), complete("{}", signal)]);
  expect(results.map(r => r.status)).toEqual([200, 200]);
  expect((await complete("{}", signal)).status).toBe(200);
  expect(ids.size).toBe(2);
  expect(credentials).toEqual(["Bearer token-1", "Bearer token-1", "Bearer token-2", "Bearer token-2", "Bearer token-2"]);
});
