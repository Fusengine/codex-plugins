/**
 * mcp-select.ts — Interactive multi-select for MCP servers.
 */
import * as p from "@clack/prompts";
import { MCP_CATALOG, type McpMeta } from "./mcp-catalog";
import { loadEnvFile } from "./env-file";

function hasKey(env: Record<string, string>, meta: McpMeta): boolean {
	if (!meta.requiresApiKey || !meta.apiKeyEnv) return true;
	return !!env[meta.apiKeyEnv];
}

function buildOptions(env: Record<string, string>, available: string[]) {
	return available
		.filter((name) => MCP_CATALOG[name])
		.map((name) => {
			const meta = MCP_CATALOG[name];
			if (meta.optionalApiKey) return { value: name, label: `${name} [optional key]`, hint: meta.description };
			const keyStatus = meta.requiresApiKey ? (hasKey(env, meta) ? "✓ key" : "⚠ no key") : "no key needed";
			return { value: name, label: `${name} [${keyStatus}]`, hint: meta.description };
		});
}

function buildDefaults(env: Record<string, string>, available: string[]): string[] {
	return available.filter((name) => {
		const meta = MCP_CATALOG[name];
		if (!meta) return false;
		if (meta.default === true) return true;
		if (meta.default === false) return false;
		return !meta.requiresApiKey || hasKey(env, meta);
	});
}

/**
 * Ask which MCP servers to enable.
 *
 * @param codexHome - Codex home directory (its .env tells which keys are set)
 * @param available - servers to offer (a server whose table the user wrote is not one of them)
 * @param current - servers whose setup table is in config.toml on a later run: exactly these are
 *   pre-selected. Omitted on a first install: the defaults are pre-selected.
 * @returns the checked servers, or undefined when nothing was answered (no option, or cancelled): the
 *   caller then leaves config.toml as it is
 */
export async function selectMcpServers(codexHome: string, available: string[], current?: ReadonlySet<string>): Promise<Set<string> | undefined> {
	const env = loadEnvFile(codexHome);
	const options = buildOptions(env, available);
	if (options.length === 0) return undefined;
	const initialValues = current ? options.map((o) => o.value).filter((name) => current.has(name)) : buildDefaults(env, available);
	const picked = await p.multiselect({
		message: current
			? "Select MCP servers (the current state of ~/.codex/config.toml is pre-selected; an unchecked server is removed from it):"
			: "Select MCP servers to enable in ~/.codex/config.toml:",
		options,
		initialValues,
		required: false,
	});
	if (p.isCancel(picked)) {
		p.log.warn("Selection cancelled — MCP servers left exactly as they are in config.toml");
		return undefined;
	}
	return new Set(picked as string[]);
}
