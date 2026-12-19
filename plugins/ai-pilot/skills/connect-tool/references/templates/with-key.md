---
name: with-key
description: What changes when the service needs a key, returns pages, or is changed by a command
when-to-use: Writing a tool for a service with a key or a tool that changes something
keywords: template, example, token, bearer, pagination, dry run, apply
priority: high
related: shared-files.md, shared-request.md, public-api.md
---

# With a Key

Same shared files, `lib/read-key.ts` included. "Acme tickets" is invented: take the address, header, page fields and permissions from the real documentation.

Compared with [public-api.md](public-api.md):

| Need | Change |
|---|---|
| A key | `key()` reads it, and every call passes `key: key()`; the help names the variable |
| Another header | `{ header: "X-Api-Key", prefix: "", secret: ... }` |
| Pages | The `do ... while` of `list`, which stops one row after `--limit` |
| A change | Its own command: reads the item, describes the change, acts only with `--apply`, reads the result back |
| A creation | Nothing to read first: the dry run returns the fields that would be sent, `--apply` returns the item the service created, with its id |
| A deletion | Reads the item before, and prints it after as the trace of what was removed |

```typescript
// scripts/connect/interfaces/acme.ts
/** A ticket, limited to the fields used. */
export interface Ticket {
  id: string;
  title: string;
  status: string;
}

/** Answer of `GET /tickets`; `next` is null on the last page. */
export interface TicketPage {
  tickets: Ticket[];
  next: string | null;
}
```

```typescript
// scripts/connect/acme.ts
/**
 * Read and close the tickets of Acme. Key: ACME_TOKEN.
 * API documentation: https://acme.example.com/docs/api
 *
 * Usage: bun scripts/connect/acme.ts --help
 */
import type { Ticket, TicketPage } from "./interfaces/acme";
import type { ApiKey, CommandInput, Row } from "./interfaces/connect";
import { ConnectError, EXIT } from "./lib/connect-error";
import { readKey } from "./lib/read-key";
import { requestJson } from "./lib/request";
import { runTool } from "./lib/run-tool";

const API = "https://acme.example.com/v1";
const KEY_PAGE = "https://acme.example.com/settings/tokens (permissions: read and close tickets)";
const HELP = `Acme tickets. Key: ACME_TOKEN, created at ${KEY_PAGE}.

  bun scripts/connect/acme.ts list [status]    tickets, newest first
  bun scripts/connect/acme.ts close <id>       close a ticket; shows the change only, unless --apply

  --apply       do the change
  --limit <n>   rows printed (default 20)
  --json        JSON instead of a table
  --help        this text

Exit code: 0 done, 1 refused or not found, 2 wrong usage or missing key, 3 service unavailable, try later.`;

/** Read when a command starts, so `--help` works without the key. */
function key(): ApiKey {
  return { header: "Authorization", prefix: "Bearer ", secret: readKey("ACME_TOKEN", KEY_PAGE) };
}

function row({ id, title, status }: Ticket): Row {
  return { id, title, status };
}

async function list({ args: [status], limit }: CommandInput): Promise<Row[]> {
  const rows: Row[] = [];
  let cursor: string | null = null;
  do {
    const query = new URLSearchParams({ size: String(limit + 1) });
    if (status) query.set("status", status);
    if (cursor) query.set("cursor", cursor);
    const page = (await requestJson(`${API}/tickets?${query}`, { key: key() })) as TicketPage;
    rows.push(...page.tickets.map(row));
    cursor = page.next;
  } while (cursor && rows.length <= limit);
  return rows;
}

async function close({ args: [id], apply }: CommandInput): Promise<Row[]> {
  if (!id) throw new ConnectError("Give the id of the ticket; `list` shows it.", EXIT.usage);
  const url = `${API}/tickets/${encodeURIComponent(id)}`;
  const ticket = (await requestJson(url, { key: key() })) as Ticket;
  if (!apply) {
    console.error("Dry run, nothing changed. This ticket would be closed; add --apply to do it.");
    return [row(ticket)];
  }
  await requestJson(url, { key: key(), method: "PATCH", body: { status: "closed" } });
  return [row((await requestJson(url, { key: key() })) as Ticket)];
}

await runTool(HELP, { list, close });
```

```ini
# .env.example
# scripts/connect/acme.ts, created at https://acme.example.com/settings/tokens (read and close tickets)
ACME_TOKEN=
```
