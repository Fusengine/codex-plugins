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

function buildOptions(env: Record<string, string>, available: string[], owned: ReadonlySet<string>) {
	return available
		.filter((name) => MCP_CATALOG[name])
		.map((name) => {
			const meta = MCP_CATALOG[name];
			if (owned.has(name)) return { value: name, label: `${name} [already configured by you]`, hint: "your own table in config.toml: setup keeps it as it is" };
			if (meta.optionalApiKey) return { value: name, label: `${name} [optional key]`, hint: meta.description };
			const keyStatus = meta.requiresApiKey ? (hasKey(env, meta) ? "✓ key" : "⚠ no key") : "no key needed";
			return { value: name, label: `${name} [${keyStatus}]`, hint: meta.description };
		});
}

function buildDefaults(env: Record<string, string>, available: string[], owned: ReadonlySet<string>): string[] {
	return available.filter((name) => {
		const meta = MCP_CATALOG[name];
		if (!meta || owned.has(name)) return false;
		if (meta.default === true) return true;
		if (meta.default === false) return false;
		return !meta.requiresApiKey || hasKey(env, meta);
	});
}

/**
 * Ask which MCP servers to enable.
 *
 * @param codexHome - Codex home directory (its .env tells which keys are set)
 * @param available - servers setup can install
 * @param owned - servers whose table in config.toml is the user's: shown as already configured, never pre-selected
 */
export async function selectMcpServers(codexHome: string, available: string[], owned: ReadonlySet<string> = new Set()): Promise<Set<string>> {
	const env = loadEnvFile(codexHome);
	const options = buildOptions(env, available, owned);
	const defaults = buildDefaults(env, available, owned);
	if (options.length === 0) return new Set();
	const picked = await p.multiselect({
		message: "Select MCP servers to enable in ~/.codex/config.toml:",
		options,
		initialValues: defaults,
		required: false,
	});
	if (p.isCancel(picked)) {
		p.log.warn("Selection cancelled — enabling defaults only");
		return new Set(defaults);
	}
	return new Set(picked as string[]);
}
