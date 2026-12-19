/**
 * mcp-write-guard.ts — the last check before config.toml is written.
 *
 * The result is parsed and compared with the text it comes from: a server announced as removed must be
 * entirely absent, a server announced as written must be exactly the table that was meant, and every
 * other part of the file must be deeply equal to what it was. Whatever the spelling of a header or the
 * shape of a table, nothing is announced that did not happen.
 */
import { isDeepStrictEqual } from "node:util";
import { type Rec, isRec } from "./mcp-extras";
import { parseConfig } from "./toml-guard";

/** The `mcp_servers` table of a parsed config (empty when there is none). */
const serversOf = (tree: Rec): Rec => (isRec(tree.mcp_servers) ? tree.mcp_servers : {});

/**
 * Whether `out` is exactly `current` with `names` written as `texts` says and `drops` removed.
 *
 * @param current - config.toml text before
 * @param out - candidate text
 * @param texts - the table text meant for each written server
 * @param names - servers announced as written
 * @param drops - servers announced as removed
 */
export function settles(current: string, out: string, texts: ReadonlyMap<string, string>, names: readonly string[], drops: readonly string[]): boolean {
	const [before, after] = [parseConfig(current), parseConfig(out)];
	if (!before || !after) return false;
	const meant = (name: string): unknown => serversOf(parseConfig(texts.get(name) ?? "") ?? {})[name];
	if (names.some((name) => meant(name) === undefined || !isDeepStrictEqual(serversOf(after)[name], meant(name)))) return false;
	if (drops.some((name) => name in serversOf(after))) return false;
	for (const tree of [before, after]) {
		for (const name of [...names, ...drops]) delete serversOf(tree)[name];
		if (isRec(tree.mcp_servers) && Object.keys(tree.mcp_servers).length === 0) delete tree.mcp_servers;
	}
	return isDeepStrictEqual(before, after);
}
