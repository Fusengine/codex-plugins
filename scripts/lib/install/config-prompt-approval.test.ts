/**
 * config-prompt-approval.test.ts — the approval_policy question never offers `untrusted` and
 * pre-selects `on-request`, so a bare Enter writes a value Codex 0.179 accepts.
 */
import { afterEach, expect, mock, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { clackPromptsMock } from "./clack-prompts-mock";

interface SelectCall { message: string; options: Array<{ value: string }>; initialValue?: string }
const calls: SelectCall[] = [];
let accept = false;

mock.module("@clack/prompts", () =>
	clackPromptsMock({
		select: mock(async (...args: unknown[]) => {
			const opts = args[0] as SelectCall;
			calls.push(opts);
			// "accept the highlighted default" = answer with initialValue, else the first option
			return accept && opts.message.startsWith("approval_policy") ? (opts.initialValue ?? opts.options[0]?.value) : "__skip";
		}),
		isCancel: mock((value: unknown) => value === undefined),
	}),
);

afterEach(() => mock.restore());

const { promptCodexConfig } = await import("./config-prompt");

test("approval_policy: no `untrusted` option, `on-request` pre-selected", async () => {
	const home = mkdtempSync(join(tmpdir(), "codex-approval-"));
	calls.length = 0;
	await promptCodexConfig(home, async () => []);
	const approval = calls.find((c) => c.message.startsWith("approval_policy"));
	expect(approval).toBeDefined();
	expect(approval?.options.map((o) => o.value)).not.toContain("untrusted");
	expect(approval?.initialValue).toBe("on-request");
	rmSync(home, { recursive: true, force: true });
});

test("accepting the default writes on-request, never untrusted", async () => {
	const home = mkdtempSync(join(tmpdir(), "codex-approval-"));
	accept = true;
	await promptCodexConfig(home, async () => []);
	accept = false;
	expect(readFileSync(join(home, "config.toml"), "utf8")).toContain('approval_policy = "on-request"');
	rmSync(home, { recursive: true, force: true });
});
