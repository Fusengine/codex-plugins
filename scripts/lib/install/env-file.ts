/**
 * env-file.ts — Read/write ~/.codex/.env (export KEY="value" format).
 * Single Responsibility: persistence layer for API keys catalog.
 *
 * `saveEnvFile` is a targeted UPSERT against the file on disk, never a wholesale rewrite:
 * comments, blank lines, non-`export` assignments, and line order are all preserved. A key
 * present in `env` (even with an empty string) is kept/updated in place; a key ABSENT from
 * `env` (because a caller did `delete env[KEY]`) has its line removed. New keys are appended
 * at the end as `export KEY="value"`. A line whose value does not change is never rewritten, and
 * an updated line keeps its own form (no `export`, no quotes...) as long as that form can hold the
 * new value: the line may be hand-written and its shape is not ours to change.
 *
 * Quoting: the file has several readers with different rules. Between double quotes Codex expands
 * `$` (measured on 0.179) and bash/zsh expand `$`, `\` and backticks; all take single quotes
 * literally; our fish/PowerShell loaders and {@link loadEnvFile} only strip the outer quotes and
 * unescape nothing. So no escape sequence is ever written: plain double quotes, else single quotes.
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { writeFileAtomic } from "./atomic-write";

type Quote = '"' | "'" | "";

/** Matches an optionally-`export`-prefixed `KEY=value` assignment line. */
const ASSIGNMENT_RE = /^(export\s+)?([A-Z_][A-Z0-9_]*)=(.*)$/;
/** Any assignment Codex reads, including forms {@link ASSIGNMENT_RE} skips (indented, spaces around `=`). */
const LOOSE_ASSIGNMENT_RE = /^\s*(?:export\s+)?([A-Za-z_][\w.]*)\s*=/;
/** Characters Codex or a shell interprets between double quotes. */
const ACTIVE_IN_DOUBLE = /[$\\`"]/;
/** Values every reader takes literally without quotes. */
const BARE_SAFE = /^[\w.,:/@%+=-]*$/;
const CONTROL = /\p{Cc}/u;

export function envFilePath(codexHome: string): string {
	return `${codexHome}/.env`;
}

/** Match an assignment line; the `\r` of a CRLF file is not part of the value. */
function matchAssignment(line: string): RegExpMatchArray | null {
	return line.replace(/\r$/, "").match(ASSIGNMENT_RE);
}

/** Strip a matching pair of surrounding quotes, recording which quote char (if any) was used. */
function parseValue(raw: string): { value: string; quote: Quote } {
	if (raw.length >= 2 && raw[0] === '"' && raw.at(-1) === '"') return { value: raw.slice(1, -1), quote: '"' };
	if (raw.length >= 2 && raw[0] === "'" && raw.at(-1) === "'") return { value: raw.slice(1, -1), quote: "'" };
	return { value: raw, quote: "" };
}

/** Read raw file lines, dropping the single trailing empty line produced by a final `\n`. */
function readRawLines(file: string): string[] {
	if (!existsSync(file)) return [];
	const lines = readFileSync(file, "utf8").split("\n");
	if (lines.length > 0 && lines.at(-1) === "") lines.pop();
	return lines;
}

export function loadEnvFile(codexHome: string): Record<string, string> {
	const env: Record<string, string> = {};
	for (const line of readRawLines(envFilePath(codexHome))) {
		const m = matchAssignment(line);
		if (m) env[m[2]] = parseValue(m[3]).value;
	}
	return env;
}

/** Whether `value` written in this quote style is read back unchanged by Codex, bash and zsh. */
function isLiteral(value: string, quote: Quote): boolean {
	if (CONTROL.test(value)) return false;
	// an odd number of trailing backslashes escapes the closing quote or the newline for Codex's reader
	if ((/\\+$/.exec(value)?.[0].length ?? 0) % 2 === 1) return false;
	if (quote === "") return BARE_SAFE.test(value);
	return quote === "'" ? !value.includes("'") : !ACTIVE_IN_DOUBLE.test(value);
}

/**
 * Write `value` in the line's own quote style when that keeps it intact, else double, else single quotes.
 * @throws Error naming the variable (never the value) when no style keeps the value intact
 */
function formatValue(key: string, value: string, quote: Quote): string {
	const style = ([quote, '"', "'"] as const).find((candidate) => isLiteral(value, candidate));
	if (style === undefined) throw new Error(`${key} holds characters .env cannot store unchanged; file left untouched`);
	return `${style}${value}${style}`;
}

/**
 * Whether EVERY reader of .env gets `value` back: Codex, bash, zsh, {@link loadEnvFile}, and our
 * fish/PowerShell loaders, which also cut at a `#` preceded by a space and trim quotes at both ends.
 */
export function isEnvStorable(value: string): boolean {
	if (/\s#/.test(value)) return false;
	return isLiteral(value, "'") || (isLiteral(value, '"') && !/^'|'$/.test(value));
}

/**
 * Names whose .env line Codex or a shell may read differently from {@link loadEnvFile}: an old double-quoted
 * value holding `$` or `\`, spaces around `=`, an indented line... The last line of a name wins.
 */
export function unreliableEnvNames(codexHome: string): Set<string> {
	const names = new Set<string>();
	for (const line of readRawLines(envFilePath(codexHome))) {
		const name = line.match(LOOSE_ASSIGNMENT_RE)?.[1];
		if (name === undefined) continue;
		const raw = matchAssignment(line)?.[3];
		const parsed = raw === undefined ? undefined : parseValue(raw);
		if (parsed && isLiteral(parsed.value, parsed.quote)) names.delete(name);
		else names.add(name);
	}
	return names;
}

/**
 * Upsert `env` into `${codexHome}/.env` on disk, preserving comments, blank lines, non-
 * `export` lines, and ordering. Keys present in `env` are updated in place (or appended if
 * new); keys absent from `env` but present on disk are removed. The file is replaced atomically
 * (temp file beside the real target, symbolic link resolved, mode 0o600, then rename): a failed
 * write leaves the previous file whole and its error names `.env`.
 * @throws Error before any write when a new value cannot be stored unchanged (see {@link formatValue})
 */
export function saveEnvFile(codexHome: string, env: Record<string, string>): void {
	const file = envFilePath(codexHome);
	mkdirSync(dirname(file), { recursive: true });
	const before = loadEnvFile(codexHome);
	const handled = new Set<string>();
	const lines: string[] = [];
	for (const line of readRawLines(file)) {
		const m = matchAssignment(line);
		if (!m) {
			lines.push(line);
			continue;
		}
		const [, prefix = "", key] = m;
		if (!Object.hasOwn(env, key)) continue; // deleted key → drop the line
		handled.add(key);
		if (before[key] === env[key]) {
			lines.push(line);
			continue;
		}
		const { quote } = parseValue(m[3]);
		lines.push(`${prefix}${key}=${formatValue(key, env[key] as string, quote)}`);
	}
	for (const [key, value] of Object.entries(env)) {
		if (!handled.has(key)) lines.push(`export ${key}=${formatValue(key, value, '"')}`);
	}
	writeFileAtomic(file, `${lines.join("\n")}\n`, { mode: 0o600, label: ".env" });
}
