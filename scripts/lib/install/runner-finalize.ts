/**
 * runner-finalize.ts — MCP installation step extracted from runner.ts.
 * SRP: interactive catalog selection + write-to-config.toml only.
 * Kept separate so runner.ts stays the pure orchestrator.
 */
import { selectMcpServers } from "./mcp-select";
import { configureMcpServers } from "./mcp-configurator";
import { offeredMcpServers } from "./mcp-definitions";
import { promptMissingKeys } from "./mcp-key-prompt";
import { type Ownership, serverOwnership } from "./mcp-ownership";

/**
 * Select MCP servers (only those with a real definition are offered), prompt ONLY for keys
 * needed by the selection, then wire the result into ~/.codex/config.toml (key names only).
 */
export async function runMcpStep(codexHome: string, pluginsDir: string): Promise<void> {
	const available = await offeredMcpServers(pluginsDir);
	const ownership = (await serverOwnership(codexHome, pluginsDir, available)) ?? new Map<string, Ownership>();
	const owned = new Set([...ownership].filter(([, owner]) => owner === "user" || owner === "unreachable").map(([name]) => name));
	const selected = await selectMcpServers(codexHome, available, owned);
	if (selected.size === 0) return;
	await promptMissingKeys(codexHome, selected);
	await configureMcpServers(codexHome, pluginsDir, selected);
}
