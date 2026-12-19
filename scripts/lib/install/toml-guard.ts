/**
 * toml-guard.ts — never turn a config.toml Codex accepts into one it refuses.
 *
 * The line-based editors (features, config prompt, approval policy) assume the usual layout. On a valid
 * config written another way (dotted keys, inline tables, `[approval_policy.granular]`) an edit can make
 * the file invalid TOML. {@link guardedEdit} applies one edit, parses the result, and keeps the old text
 * (naming the setting) when the input parsed and the output no longer does.
 */
import * as p from "@clack/prompts";
import { parse } from "smol-toml";

/** Parsed config.toml, or undefined when it is not valid TOML. */
export function parseConfig(text: string): Record<string, unknown> | undefined {
	try {
		return parse(text) as Record<string, unknown>;
	} catch {
		return undefined;
	}
}

/** Whether `text` is valid TOML. */
export const parses = (text: string): boolean => parseConfig(text) !== undefined;

/**
 * Apply one edit of config.toml unless it would make a valid file invalid.
 *
 * @param current - config.toml text before the edit
 * @param setting - name shown to the owner when the edit is not written (`features.hooks`...)
 * @param edit - the edit, text in / text out
 * @returns the edited text, or `current` when the edit would break the TOML (a warning names the setting)
 */
export function guardedEdit(current: string, setting: string, edit: (text: string) => string): string {
	const next = edit(current);
	if (next === current || !parses(current) || parses(next)) return next;
	p.log.warn(`config.toml: ${setting} not written, it would make the file invalid TOML (your config declares that part with dotted keys or an inline table). Set it by hand if you want it`);
	return current;
}
