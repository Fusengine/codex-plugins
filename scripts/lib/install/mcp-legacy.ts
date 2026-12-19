/**
 * mcp-legacy.ts — definitions an older release wrote that today's `mcp.json.bak` files no longer hold.
 *
 * A table of an older release is still setup's (it is rewritten, migrated or removed like any other), so
 * each old form is listed here as data, one entry per form, with `${VAR}` placeholders as in the old
 * plugin files: the old installer resolved them to the key in clear, in `args` or `url` (never a
 * reference), which a placeholder matches as any text. Found by reading every `.mcp.json` and
 * `mcp.json.bak` in the git history of `plugins/` (55 distinct files, 7 old forms of 4 servers not
 * covered by the current definitions; the other 9 offered servers never changed shape).
 */
import type { ServerCfg } from "./mcp-server-config";

const EXA_FULL = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,crawling_exa,company_research_exa,linkedin_search_exa,deep_researcher_start,deep_researcher_check";
const EXA_SHORT = "https://mcp.exa.ai/mcp?tools=web_search_exa,get_code_context_exa,deep_researcher_start,deep_researcher_check";

/** Old definitions by server name. */
export const LEGACY_DEFINITIONS: Readonly<Record<string, readonly ServerCfg[]>> = {
	context7: [{ command: "npx", args: ["-y", "@upstash/context7-mcp", "--api-key", "${CONTEXT7_API_KEY}"] }],
	exa: [{ url: `${EXA_FULL}&exaApiKey=\${EXA_API_KEY}` }, { url: `${EXA_SHORT}&exaApiKey=\${EXA_API_KEY}` }],
	magic: [{ command: "npx", args: ["-y", "@21st-dev/magic@latest", "API_KEY=${MAGIC_API_KEY}"] }],
	"gemini-design": [{ command: "npx", args: ["-y", "gemini-design-mcp@latest"], env: { GEMINI_API_KEY: "${GEMINI_API_KEY}" } }],
};

/**
 * Names under which an `env` / header entry of server `name` carries its key, in today's form or an old one
 * (none for a server without a key: such an entry is then the user's).
 */
export function keyNames(name: string, apiKeyEnv: string | undefined): ReadonlySet<string> {
	if (!apiKeyEnv) return new Set();
	return new Set([apiKeyEnv, "API_KEY", "x-api-key", ...(LEGACY_DEFINITIONS[name] ?? []).flatMap((def) => Object.keys(def.env ?? {}))]);
}
