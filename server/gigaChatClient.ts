import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { getCACertificates } from "node:tls";
import { Agent } from "undici";

const tokenUrl = "https://ngw.devices.sberbank.ru:9443/api/v2/oauth";
const completionUrl = "https://api.giga.chat/v1/chat/completions";
let agent: Agent | undefined;

function post(url: string, headers: Record<string, string>, body: string, signal: AbortSignal) {
  // Trust the additional public CA only for these two Sber endpoints.
  agent ??= new Agent({ connect: { ca: [
    ...getCACertificates("default"),
    readFileSync(new URL("./russian-trusted-root.pem", import.meta.url), "utf8"),
  ] } });
  const options = { method: "POST", redirect: "error" as const, headers, body, signal, dispatcher: agent };
  return fetch(url, options);
}

export class GigaChatAuthError extends Error {
  readonly status: number;
  constructor(status: number) {
    super("GigaChat token request failed");
    this.status = status;
  }
}

export function createGigaChatClient(authKey: string, scope: string) {
  let token: { value: string; expiresAt: number } | undefined;
  let pendingToken: Promise<string> | undefined;

  async function requestToken() {
    const response = await post(tokenUrl, {
      Authorization: `Basic ${authKey}`,
      RqUID: randomUUID(),
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    }, new URLSearchParams({ scope }).toString(), AbortSignal.timeout(10_000));
    if (!response.ok) {
      await response.body?.cancel();
      throw new GigaChatAuthError(response.status);
    }
    const { access_token, expires_at } = await response.json();
    if (typeof access_token !== "string" || !access_token || !Number.isFinite(expires_at)) {
      throw new GigaChatAuthError(502);
    }
    token = { value: access_token, expiresAt: expires_at < 1e11 ? expires_at * 1000 : expires_at };
    return token.value;
  }

  function getToken() {
    if (token && token.expiresAt > Date.now() + 30_000) return token.value;
    return pendingToken ??= requestToken().finally(() => { pendingToken = undefined; });
  }

  return async function complete(body: string, signal: AbortSignal) {
    const send = (value: string) => post(completionUrl, {
      Authorization: `Bearer ${value}`,
      "Content-Type": "application/json",
    }, body, signal);
    const value = await getToken();
    const response = await send(value);
    if (response.status !== 401) return response;
    await response.body?.cancel();
    if (token?.value === value) token = undefined;
    return send(await getToken());
  };
}
