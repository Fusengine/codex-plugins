/**
 * approval-sanitize.test.ts — Codex 0.179 refuses `approval_policy = "untrusted"` (config fails
 * to load). The cleaner removes that value wherever the TOML scanner says it is a real key —
 * root, [profiles.*], project tables, dotted keys — and never touches `trust_level`.
 */
import { expect, test } from "bun:test";
import { parse } from "smol-toml";
import { APPROVALS } from "./config-options";
import { removeUntrustedApproval } from "./approval-sanitize";

test("untrusted is no longer offered, on-request comes first", () => {
	const values = APPROVALS.map((choice) => choice.value);
	expect(values).not.toContain("untrusted");
	expect(values[0]).toBe("on-request");
	expect(values).toContain("never");
	expect(values).not.toContain("on-failure");
});

test("removes a root untrusted value and keeps the other keys", () => {
	const { text, removed } = removeUntrustedApproval('model = "m"\napproval_policy = "untrusted"\nsandbox_mode = "read-only"\n');
	expect(removed).toBe(1);
	expect(text).toBe('model = "m"\nsandbox_mode = "read-only"\n');
});

test("removes untrusted inside [profiles.*] and project tables, keeps trust_level", () => {
	const src = [
		'approval_policy = "never"',
		"[profiles.safe]",
		'approval_policy = "untrusted"',
		'model = "x"',
		'[projects."/work/repo"]',
		'trust_level = "untrusted"',
		"approval_policy = 'untrusted'",
		"",
	].join("\n");
	const { text, removed } = removeUntrustedApproval(src);
	expect(removed).toBe(2);
	const tree = parse(text) as Record<string, Record<string, Record<string, unknown>>>;
	expect(tree.profiles?.safe).toEqual({ model: "x" });
	expect(tree.projects?.["/work/repo"]).toEqual({ trust_level: "untrusted" });
	expect(text).toContain('approval_policy = "never"');
});

test("removes a dotted-key untrusted and tolerates a trailing comment", () => {
	const { text, removed } = removeUntrustedApproval('profiles.p.approval_policy = "untrusted" # old\nmodel = "m"\n');
	expect(removed).toBe(1);
	expect(text).toBe('model = "m"\n');
});

test("never reads multi-line string or comment content as a key", () => {
	const src = ['note = """', 'approval_policy = "untrusted"', '"""', '# approval_policy = "untrusted"', "model = 'm'", ""].join("\n");
	const { text, removed } = removeUntrustedApproval(src);
	expect(removed).toBe(0);
	expect(text).toBe(src);
});

test("on-request, never, granular tables and a file without the key are untouched", () => {
	const src = 'approval_policy = "on-request"\n[profiles.a]\napproval_policy = "never"\n';
	expect(removeUntrustedApproval(src)).toEqual({ text: src, removed: 0, remaining: 0 });
	expect(removeUntrustedApproval("")).toEqual({ text: "", removed: 0, remaining: 0 });
});

test("an inline-table untrusted that cannot be removed line-wise is reported, not mangled", () => {
	const src = 'profiles = { p = { approval_policy = "untrusted" } }\n';
	const result = removeUntrustedApproval(src);
	expect(result.text).toBe(src);
	expect(result.removed).toBe(0);
	expect(result.remaining).toBe(1);
});
