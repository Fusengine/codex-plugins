/**
 * config-sanitize-fixtures.ts — shared fixtures of the config-sanitize tests (NOT a test file):
 * fake keys, the managed block exactly as the previous installer wrote it, temp CODEX_HOME helpers.
 */
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const CTX = "FAKE-ctx7-0001";
export const EXA = "FAKE-exa-0002";
export const MAGIC = "FAKE-magic-0003";
export const GEM = "FAKE-gemini-0004";
export const SERPER = "FAKE-serper-0005";
export const ALL = [CTX, EXA, MAGIC, GEM, SERPER];
/** The repository's own plugins folder (their `mcp.json.bak` hold the definitions setup writes). */
export const PLUGINS = join(import.meta.dir, "..", "..", "..", "plugins");
export const START = "# >>> fusengine-codex mcp servers >>>";
export const END = "# <<< fusengine-codex mcp servers <<<";

/** The managed block exactly as the previous installer wrote it (clear keys). */
export const OLD_BLOCK = `${START}
[mcp_servers.context7]
command = "npx"
args = ["-y", "@upstash/context7-mcp"]
[mcp_servers.context7.env]
CONTEXT7_API_KEY = "${CTX}"

[mcp_servers.exa]
url = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,crawling_exa,company_research_exa,linkedin_search_exa,deep_researcher_start,deep_researcher_check"
[mcp_servers.exa.http_headers]
"x-api-key" = "${EXA}"

[mcp_servers.magic]
command = "npx"
args = ["-y", "@21st-dev/magic@latest"]
[mcp_servers.magic.env]
API_KEY = "${MAGIC}"

[mcp_servers.gemini-design]
command = "npx"
args = ["-y", "gemini-design-mcp@latest"]
[mcp_servers.gemini-design.env]
API_KEY = "${GEM}"

[mcp_servers.serper-search]
command = "npx"
args = ["-y", "serper-search-scrape-mcp-server"]
[mcp_servers.serper-search.env]
SERPER_API_KEY = "${SERPER}"
${END}
`;

const dirs: string[] = [];

/** Creates a temp CODEX_HOME, optionally with a config.toml. Cleaned by {@link cleanHomes}. */
export function home(config?: string): string {
	const dir = mkdtempSync(join(tmpdir(), "codex-sanitize-"));
	dirs.push(dir);
	if (config !== undefined) writeFileSync(join(dir, "config.toml"), config);
	return dir;
}

/** Removes every temp home created by {@link home}. */
export function cleanHomes(): void {
	for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
}

/** Concatenated text of config.toml and every config.toml.bak* in a home. */
export function everything(dir: string): string {
	return readdirSync(dir).filter((f) => f.startsWith("config.toml")).map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
}
