---
name: shared-request
description: The shared request of Bun connection tools - time limit, retries, masked key, clear errors
when-to-use: First connection tool of a Bun or TypeScript project that calls an HTTP service
keywords: bun, fetch, timeout, retry, rate limit, redact, template
priority: high
related: shared-files.md, public-api.md, with-key.md
---

# Shared Request

Goes with [shared-files.md](shared-files.md), which holds the types and errors it imports.

Documentation: [fetch in Bun](https://bun.com/docs/runtime/networking/fetch), [Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After), [why a change is not retried](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods).

```typescript
// scripts/connect/lib/request.ts
import type { RequestOptions } from "../interfaces/connect";
import { ConnectError, EXIT } from "./connect-error";

const ATTEMPTS = 3;
const TIMEOUT_MS = 15_000;
const LONGEST_WAIT_MS = 30_000;
const RETRIED = [429, 502, 503, 504];
const UNKNOWN_RESULT = " The change may have been applied: check with a read command before sending it again.";

/** Wait asked by `Retry-After` (seconds or a date), else 1 s, 2 s... */
function waitBefore(retryAfter: string | null, attempt: number): number {
  const asked = Number(retryAfter ?? NaN) * 1000;
  const wait = Number.isNaN(asked) ? Date.parse(retryAfter ?? "") - Date.now() : asked;
  return Number.isNaN(wait) ? 1000 * 2 ** (attempt - 1) : Math.max(wait, 0);
}

/**
 * Send a request and read its JSON answer. A read is tried again after a network failure,
 * a rate limit or an overloaded service; a change is sent once. The key is masked in
 * everything that comes back, and never follows a redirect.
 *
 * @param url - Full address, without any key in it
 * @param options - Key, method and body
 * @returns The parsed answer, or null when the body is empty
 * @throws ConnectError when the service refuses or cannot be reached
 */
export async function requestJson(url: string, { key, method = "GET", body }: RequestOptions = {}): Promise<unknown> {
  const reading = method === "GET";
  const { host, pathname } = new URL(url);
  const place = `${method} ${host}${pathname}`;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (key) headers[key.header] = key.prefix + key.secret;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  for (let attempt = 1; ; attempt++) {
    const last = !reading || attempt === ATTEMPTS;
    let response: Response;
    let text: string;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: reading && !key ? "follow" : "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      text = await response.text();
    } catch (error) {
      if (!last) {
        await Bun.sleep(waitBefore(null, attempt));
        continue;
      }
      const { code, name } = error as Error & { code?: string | number };
      throw new ConnectError(`${place}: no answer (${typeof code === "string" ? code : name}).${reading ? "" : UNKNOWN_RESULT}`, EXIT.later);
    }
    if (key) text = text.replaceAll(key.secret, "***");
    if (response.ok) return parse(text, place);

    const retryAfter = response.headers.get("retry-after");
    const wait = waitBefore(retryAfter, attempt);
    if (!last && RETRIED.includes(response.status) && wait <= LONGEST_WAIT_MS) {
      await Bun.sleep(wait);
      continue;
    }
    const later = response.status === 429 || response.status >= 500;
    const json = response.headers.get("content-type")?.includes("json");
    throw new ConnectError(
      `${place}: refused with status ${response.status}.` +
        (retryAfter ? ` Retry-After: ${retryAfter}.` : "") +
        (json ? ` Service message: ${text.slice(0, 200)}` : "") +
        (!reading && response.status >= 500 ? UNKNOWN_RESULT : ""),
      later ? EXIT.later : EXIT.refused,
    );
  }
}

function parse(text: string, place: string): unknown {
  if (text === "") return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new ConnectError(`${place}: the answer is not JSON.`, EXIT.refused);
  }
}
```
