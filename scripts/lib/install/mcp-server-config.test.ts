/**
 * mcp-server-config.test.ts — a server definition with `${VAR}` placeholders becomes Codex
 * references (names only): `env_vars`, `env_http_headers`, or an `sh` wrapper when the server
 * wants the key under another name. No value ever appears in the output.
 */
import { expect, test } from "bun:test";
import { parse } from "smol-toml";
import { serverToToml, toReferenceCfg } from "./mcp-server-config";

const FAKE = "FAKE-never-written-0001";

test("env key with the same name is forwarded with env_vars", () => {
	const cfg = toReferenceCfg({ command: "npx", args: ["-y", "pkg"], env: { CONTEXT7_API_KEY: "${CONTEXT7_API_KEY}" } });
	expect(cfg.env_vars).toEqual(["CONTEXT7_API_KEY"]);
	expect(cfg.env).toBeUndefined();
	expect(cfg.command).toBe("npx");
	expect(cfg.args).toEqual(["-y", "pkg"]);
});

test("a renamed key goes through an sh wrapper that interpolates nothing", () => {
	const cfg = toReferenceCfg({ command: "npx", args: ["-y", "@21st-dev/magic@latest"], env: { API_KEY: "${MAGIC_API_KEY}" } });
	expect(cfg.env_vars).toEqual(["MAGIC_API_KEY"]);
	expect(cfg.command).toBe("sh");
	expect(cfg.args).toEqual(["-c", 'API_KEY="$MAGIC_API_KEY" exec "$@"', "sh", "npx", "-y", "@21st-dev/magic@latest"]);
	expect(cfg.env).toBeUndefined();
});

test("an HTTP header placeholder becomes env_http_headers (header -> variable name)", () => {
	const cfg = toReferenceCfg({ url: "https://mcp.exa.ai/mcp", env_http_headers: { "x-api-key": "${EXA_API_KEY}" } });
	expect(cfg.env_http_headers).toEqual({ "x-api-key": "EXA_API_KEY" });
	expect(cfg.http_headers).toBeUndefined();
});

test("static env and static headers are kept as they are", () => {
	const cfg = toReferenceCfg({ command: "x", env: { MODE: "fast" }, url: undefined, http_headers: { "x-client": "codex" } });
	expect(cfg.env).toEqual({ MODE: "fast" });
	expect(cfg.http_headers).toEqual({ "x-client": "codex" });
});

test("serverToToml emits valid TOML with names only", () => {
	const toml = serverToToml("exa", toReferenceCfg({ url: "https://mcp.exa.ai/mcp", env_http_headers: { "x-api-key": "${EXA_API_KEY}" } }));
	const tree = parse(toml) as { mcp_servers: Record<string, Record<string, unknown>> };
	expect(tree.mcp_servers.exa).toEqual({ url: "https://mcp.exa.ai/mcp", env_http_headers: { "x-api-key": "EXA_API_KEY" } });
	const wrapped = serverToToml("magic", toReferenceCfg({ command: "npx", args: ["-y", "m"], env: { API_KEY: "${MAGIC_API_KEY}" } }));
	const magic = (parse(wrapped) as { mcp_servers: Record<string, Record<string, unknown>> }).mcp_servers.magic;
	expect(magic?.env_vars).toEqual(["MAGIC_API_KEY"]);
	expect(magic?.command).toBe("sh");
	expect(`${toml}${wrapped}`).not.toContain(FAKE);
});

test("a variable or key that is not a shell identifier is rejected", () => {
	expect(() => toReferenceCfg({ command: "npx", env: { "BAD KEY": "${MAGIC_API_KEY}" } })).toThrow();
});
