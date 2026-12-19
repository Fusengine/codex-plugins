/**
 * mcp-config-write.ts — write the managed MCP block: what is announced is what happens.
 *
 * Every server is first tried on its own and the result of each attempt is checked against what was meant
 * (see mcp-write-guard.ts): a server whose change does not come out exactly as planned is left out and
 * named, the others go on. A removal needs a backup holding the removed table (and the key it may hold):
 * without one nothing is removed. The messages name servers, variables and files, never a value.
 */
import { basename, join } from "node:path";
import * as p from "@clack/prompts";
import { writeFileAtomic } from "./atomic-write";
import { backupConfig } from "./backup";
import type { ConfigureResult } from "./mcp-configurator";
import { MCP_BLOCK_END, MCP_BLOCK_START, hasMcpMarkers } from "./mcp-server-config";
import { settles } from "./mcp-write-guard";
import { upsertManagedBlock } from "./toml-helpers";

/** What the MCP step intends for config.toml. */
export interface McpWrite {
	/** Table text of each server to write. */
	texts: ReadonlyMap<string, string>;
	/** Unchecked servers whose setup table goes. */
	remove: readonly string[];
	/** Of those, the ones whose key is not in .env: it survives only in the backup. */
	lossy: ReadonlyArray<{ name: string; variable: string }>;
}

/**
 * Write the block and fill `result` (`written`, `removed`, and `skipped` for what was left out).
 *
 * @param codexHome - Codex home directory
 * @param current - config.toml text before
 * @param plan - the servers to write and to remove
 * @param result - outcome to complete
 */
export async function writeMcpBlock(codexHome: string, current: string, plan: McpWrite, result: ConfigureResult): Promise<void> {
	const { texts } = plan;
	const build = (names: string[], drops: string[]): string | undefined => {
		try {
			const out = upsertManagedBlock(current, MCP_BLOCK_START, MCP_BLOCK_END, names.map((n) => texts.get(n)).join("\n\n"), [...names, ...drops].map((n) => `mcp_servers.${n}`));
			return settles(current, out, texts, names, drops) ? out : undefined;
		} catch {
			return undefined; // the guard in upsertManagedBlock refused: same as a result that does not match
		}
	};
	const names = [...texts.keys()].filter((n) => build([n], []) !== undefined);
	let drops = plan.remove.filter((n) => build([], [n]) !== undefined);
	for (const n of texts.keys()) if (!names.includes(n)) p.log.warn(`MCP '${n}' not written: its table in config.toml cannot be rewritten so that the result is exactly what was meant, so it is left as it is`);
	for (const n of plan.remove) if (!drops.includes(n)) p.log.warn(`MCP '${n}' not removed: its table cannot be removed cleanly (the result would not be exactly the file without it), so it is kept`);
	result.skipped.push(...[...texts.keys()].filter((n) => !names.includes(n)), ...plan.remove.filter((n) => !drops.includes(n)));
	// The markers are how a later run tells "everything was unchecked" from a first install: written once even when nothing changes.
	const changes = (d: string[]): boolean => names.length > 0 || d.length > 0 || !hasMcpMarkers(current);
	let next = changes(drops) ? build(names, drops) : undefined;
	if (changes(drops) && next === undefined) {
		p.log.warn(`MCP ${[...names, ...drops].join(", ")} not changed: together, their changes would not give exactly the intended file, so config.toml is left as it is`);
		result.skipped.push(...names, ...drops);
		return;
	}
	let backup: string | undefined;
	if (drops.length > 0) {
		// a copy holding the removed tables (and any key in them) must exist before the write; without it nothing is removed
		backup = await backupConfig(codexHome);
		if (backup === undefined) {
			p.log.warn(`MCP ${drops.join(", ")} not removed: config.toml could not be saved to a backup first (see the warning above), so the table is kept`);
			result.skipped.push(...drops);
			drops = [];
			next = changes(drops) ? build(names, drops) : undefined;
		}
	}
	if (next === undefined) return;
	writeFileAtomic(join(codexHome, "config.toml"), next, { label: "config.toml" });
	result.written = names;
	result.removed = drops;
	if (names.length > 0) p.log.success(`Wrote ${names.length} [mcp_servers.*] blocks → ${join(codexHome, "config.toml")}`);
	if (drops.length > 0) p.log.info(`Removed from config.toml (unchecked; a key already moved to .env stays there): ${drops.join(", ")}`);
	for (const { name, variable } of plan.lossy.filter((l) => drops.includes(l.name))) {
		p.log.warn(`MCP '${name}' removed: its table held an API key (${variable}) that .env does not hold; it is no longer in config.toml and survives only in the backup ${basename(backup ?? "")} (nothing was written to .env)`);
	}
}
