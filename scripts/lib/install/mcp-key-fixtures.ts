/**
 * mcp-key-fixtures.ts — shared by the key-conflict tests: fake keys and the tables that carry them.
 * Fake keys only.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

/** The key in config.toml. */
export const A = "FAKE-config-A";
/** The other key, in .env. */
export const B = "FAKE-env-B";
/** A key .env cannot store: a ` #` is cut by shells. */
export const ODD = "FAKE #odd";
export const EXA_URL = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,crawling_exa,company_research_exa,linkedin_search_exa,deep_researcher_start,deep_researcher_check";

/** Write `.env` with one line. */
export const setEnv = (home: string, line: string): void => writeFileSync(join(home, ".env"), `${line}\n`, { mode: 0o600 });

/** Old forms, key in args / url: [name, variable, table holding `value`]. */
export const oldForms = (value: string): Array<[string, string, string]> => [
	["context7", "CONTEXT7_API_KEY", `[mcp_servers.context7]\ncommand = "npx"\nargs = ["-y", "@upstash/context7-mcp", "--api-key", "${value}"]\n`],
	["magic", "MAGIC_API_KEY", `[mcp_servers.magic]\ncommand = "npx"\nargs = ["-y", "@21st-dev/magic@latest", "API_KEY=${value}"]\n`],
	["exa", "EXA_API_KEY", `[mcp_servers.exa]\nurl = "${EXA_URL}&exaApiKey=${value}"\n`],
];

/** exa with its key in `http_headers` (the clear form of the current definition). */
export const headerForm = (value: string): string => `[mcp_servers.exa]\nurl = "${EXA_URL}"\n[mcp_servers.exa.http_headers]\nx-api-key = "${value}"\n`;
