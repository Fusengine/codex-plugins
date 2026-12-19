/**
 * config-valid-toml.test.ts — a config Codex accepts must never become one it refuses: granular
 * approval policies (table or inline) count as a set policy, dotted/inline `features` are left alone,
 * and any edit that would break the TOML is not written (the setting is named, the setup goes on).
 * The approval question pre-selects the CURRENT value when Codex accepts it.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "smol-toml";
import { clackPromptsMock } from "./clack-prompts-mock";

interface SelectCall { message: string; options: Array<{ value: string }>; initialValue?: string }
const calls: SelectCall[] = [];
const warnings: string[] = [];
let enter = false;
mock.module("@clack/prompts", () =>
	clackPromptsMock({
		select: async (...args: unknown[]) => {
			const o = args[0] as SelectCall;
			calls.push(o);
			return enter ? (o.initialValue ?? o.options[0]?.value) : "__skip";
		},
		confirm: async () => false,
		isCancel: (v: unknown) => v === undefined,
		log: { step() {}, info() {}, success() {}, error() {}, warn: (m: unknown) => void warnings.push(String(m)) },
	} as never),
);

const homes: string[] = [];
const home = (config: string): string => {
	const dir = mkdtempSync(join(tmpdir(), "codex-valid-"));
	homes.push(dir);
	writeFileSync(join(dir, "config.toml"), config);
	return dir;
};
const read = (h: string): string => readFileSync(join(h, "config.toml"), "utf8");
afterEach(() => {
	for (const h of homes.splice(0)) rmSync(h, { recursive: true, force: true });
	calls.length = 0;
	warnings.length = 0;
	enter = false;
});

const { ensureApprovalPolicy } = await import("./exec-policy-approval");
const { promptCodexConfig } = await import("./config-prompt");
const { ensureFeaturesEnabled } = await import("./features");

const GRANULAR_TABLE = 'model = "x"\n[approval_policy.granular]\nsandbox_approval = true\nrules = true\nmcp_elicitations = true\n';
const GRANULAR_INLINE = "approval_policy = { granular = { sandbox_approval = true, rules = true, mcp_elicitations = true } }\n";

for (const [label, src] of [["table", GRANULAR_TABLE], ["inline", GRANULAR_INLINE]] as const) {
	test(`ensureApprovalPolicy: a granular policy (${label}) counts as set and the file stays valid`, async () => {
		const h = home(src);
		await ensureApprovalPolicy(h);
		expect(read(h)).toBe(src);
		expect(() => parse(read(h))).not.toThrow();
	});

	test(`prompt: a granular policy (${label}) is not asked again and no second value is written`, async () => {
		const h = home(src);
		enter = true;
		await promptCodexConfig(h, async () => []);
		const after = parse(read(h)) as { approval_policy?: unknown };
		expect(typeof after.approval_policy).toBe("object");
		expect(calls.some((c) => c.message.startsWith("approval_policy"))).toBe(false);
	});
}

test("features: `features.multi_agent = false` as a dotted key keeps the file valid and its value", async () => {
	const h = home("features.multi_agent = false\n");
	await ensureFeaturesEnabled(h);
	const tree = parse(read(h)) as { features: { multi_agent?: boolean } };
	expect(tree.features.multi_agent).toBe(false);
	expect(warnings.join("\n")).toContain("features");
});

test("features: an inline `features = { ... }` is left as it is and named, the rest is still written", async () => {
	const h = home("features = { multi_agent = true, hooks = true }\n");
	await ensureFeaturesEnabled(h);
	const text = read(h);
	expect(() => parse(text)).not.toThrow();
	expect(text).toContain("features = { multi_agent = true, hooks = true }");
	expect(warnings.join("\n")).toContain("features");
	expect(text).toContain("suppress_unstable_features_warning");
});

test("prompt: Enter keeps `never` (the current accepted value is pre-selected), `on-failure` is not kept", async () => {
	enter = true;
	const h = home('approval_policy = "never"\nsandbox_mode = "read-only"\n');
	await promptCodexConfig(h, async () => []);
	expect(calls.find((c) => c.message.startsWith("approval_policy"))?.initialValue).toBe("never");
	expect(calls.find((c) => c.message.startsWith("sandbox_mode"))?.initialValue).toBe("read-only");
	expect(read(h)).toContain('approval_policy = "never"');
	const old = home('approval_policy = "on-failure"\n');
	calls.length = 0;
	await promptCodexConfig(old, async () => []);
	expect(calls.find((c) => c.message.startsWith("approval_policy"))?.initialValue).toBe("on-request");
});
