---
name: shared-files
description: Files every Bun connection tool shares - types, errors, command line, key
when-to-use: First connection tool of a Bun or TypeScript project; later tools import these files
keywords: bun, parseArgs, exit code, key, template
priority: high
related: shared-request.md, public-api.md, with-key.md
---

# Shared Files

Copy them once, as they are, with the file of [shared-request.md](shared-request.md): the first line of each block is its path. No dependency beyond Bun. `lib/read-key.ts` is needed only by a tool with a key.

Documentation: [parseArgs](https://nodejs.org/api/util.html#utilparseargsconfig).

## Types

```typescript
// scripts/connect/interfaces/connect.ts
/** One line of output: only the fields the task needs. */
export type Row = Record<string, string | number | boolean | null>;

/** What a command receives from the command line. */
export interface CommandInput {
  /** Words after the command name. */
  args: string[];
  /** Rows wanted; a paginated command stops reading once it has one more. */
  limit: number;
  /** False means dry run: a command that changes something only says what it would do. */
  apply: boolean;
}

/** One action of a tool; it returns the rows to print. */
export type Command = (input: CommandInput) => Promise<Row[]>;

/** A key and the header that carries it, such as `Authorization: Bearer <secret>`. */
export interface ApiKey {
  header: string;
  prefix: string;
  secret: string;
}

/** Options of a request. Without them: a GET with no key. */
export interface RequestOptions {
  key?: ApiKey;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}
```

## Errors and exit codes

```typescript
// scripts/connect/lib/connect-error.ts
/** Exit codes shared by every connection tool. */
export const EXIT = { refused: 1, usage: 2, later: 3 } as const;

/** An error the user can act on; its message never holds a key. */
export class ConnectError extends Error {
  /**
   * @param message - What happened and what to do next
   * @param exitCode - One of `EXIT`
   */
  constructor(
    message: string,
    readonly exitCode: number,
  ) {
    super(message);
  }
}
```

## Command line

```typescript
// scripts/connect/lib/run-tool.ts
import { parseArgs } from "node:util";
import type { Command, Row } from "../interfaces/connect";
import { ConnectError, EXIT } from "./connect-error";

/** Rows as a table: one header line, one line per row, tabs between columns. */
function table(rows: Row[]): string {
  const columns = Object.keys(rows[0] ?? {});
  const lines = rows.map((row) => columns.map((column) => String(row[column] ?? "-").replace(/\s+/g, " ")));
  return [columns, ...lines].map((cells) => cells.join("\t")).join("\n");
}

/**
 * Run the command named on the command line and print its rows. Data goes to the standard
 * output, notes and errors to the error output.
 *
 * @param help - Text of `--help`
 * @param commands - Commands by name
 */
export async function runTool(help: string, commands: Record<string, Command>): Promise<void> {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        help: { type: "boolean", default: false },
        json: { type: "boolean", default: false },
        apply: { type: "boolean", default: false },
        limit: { type: "string", default: "20" },
      },
    });
    if (values.help) return console.log(help);

    const [name = "", ...args] = positionals;
    const limit = Number(values.limit);
    if (!Object.hasOwn(commands, name)) throw new ConnectError(`Commands: ${Object.keys(commands).join(", ")}. See --help.`, EXIT.usage);
    if (!Number.isInteger(limit) || limit < 1) throw new ConnectError("--limit takes a number from 1.", EXIT.usage);

    const rows = await commands[name]!({ args, limit, apply: values.apply });
    const shown = rows.slice(0, limit);
    if (values.json) console.log(JSON.stringify(shown));
    else if (shown.length > 0) console.log(table(shown));
    if (rows.length === 0) console.error("No result.");
    if (rows.length > limit) console.error(`First ${limit} rows only: raise --limit for more.`);
  } catch (error) {
    const { message, code } = error as Error & { code?: unknown };
    console.error(message);
    const usage = String(code).startsWith("ERR_PARSE_ARGS");
    process.exitCode = error instanceof ConnectError ? error.exitCode : usage ? EXIT.usage : EXIT.refused;
  }
}
```

## Key

```typescript
// scripts/connect/lib/read-key.ts
import { ConnectError, EXIT } from "./connect-error";

/**
 * Read a key from the environment.
 *
 * @param name - Variable name, such as `ACME_TOKEN`
 * @param createAt - Page where the user creates the key
 * @returns The key, checked so that it fits in a header
 * @throws ConnectError when the key is missing or malformed, before any request
 */
export function readKey(name: string, createAt: string): string {
  const secret = process.env[name]?.trim();
  if (!secret) {
    throw new ConnectError(
      `Missing key ${name}. Create it at ${createAt}, then add the line ${name}=<value> to ~/.codex/.env ` +
        "(every project, then restart Codex) or to this project's git-ignored .env. Do not paste it in the chat.",
      EXIT.usage,
    );
  }
  if (!/^[\x21-\x7e]+$/.test(secret)) {
    throw new ConnectError(`${name} holds a space, a line break or an unexpected character: copy it again.`, EXIT.usage);
  }
  return secret;
}
```
