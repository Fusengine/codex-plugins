/**
 * runner-finalize.ts — MCP installation step extracted from runner.ts.
 * SRP: interactive catalog selection + write-to-config.toml only.
 * Kept separate so runner.ts stays the pure orchestrator.
 */
import * as p from "@clack/prompts";
import { MCP_CATALOG } from "./mcp-catalog";
import { configureMcpServers } from "./mcp-configurator";
import { offeredMcpServers } from "./mcp-definitions";
import { promptMissingKeys } from "./mcp-key-prompt";
import { selectMcpServers } from "./mcp-select";
import { readMcpState } from "./mcp-state";

/**
 * Select MCP servers (only those with a real definition are offered), prompt ONLY for keys
 * needed by the selection, then wire the result into ~/.codex/config.toml (key names only).
 *
 * An unchecked server has no setup table in config.toml afterwards. Nothing is removed when the
 * question was not answered (cancel, no option) or when config.toml is not valid TOML. A table the
 * user wrote (or an inline / dotted one) is not offered and never touched.
 */
export async function runMcpStep(codexHome: string, pluginsDir: string): Promise<void> {
	const offered = (await offeredMcpServers(pluginsDir)).filter((name) => MCP_CATALOG[name]);
	const state = await readMcpState(codexHome, pluginsDir, offered);
	if (!state.valid) {
		p.log.warn("MCP step skipped: config.toml is not valid TOML. Fix it (Codex cannot read it either), then run setup again");
		return;
	}
	if (state.user.length > 0) p.log.info(`MCP servers already configured by you, kept as is: ${state.user.join(", ")}`);
	for (const name of state.unreachable) {
		p.log.warn(`MCP '${name}' is an inline table or dotted keys: kept as is, not offered. Turn it into a [mcp_servers.${name}] section by hand if you want setup to manage it`);
	}
	const hidden = new Set([...state.user, ...state.unreachable]);
	const choices = offered.filter((name) => !hidden.has(name));
	const selected = await selectMcpServers(codexHome, choices, state.later ? state.setup : undefined);
	if (!selected) return;
	if (selected.size > 0) await promptMissingKeys(codexHome, selected);
	await configureMcpServers(codexHome, pluginsDir, selected, new Set(choices.filter((name) => !selected.has(name))));
}
