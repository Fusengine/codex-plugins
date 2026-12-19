/**
 * mcp-select-owned.test.ts — a server whose table the user wrote is shown as already configured by
 * them and is NOT pre-selected; every other default is unchanged.
 */
import { expect, mock, test } from "bun:test";
import { clackPromptsMock } from "./clack-prompts-mock";

interface Multi { options: Array<{ value: string; label: string }>; initialValues: string[] }
let seen: Multi | undefined;
mock.module("@clack/prompts", () =>
	clackPromptsMock({
		multiselect: async (...args: unknown[]) => {
			seen = args[0] as Multi;
			return seen.initialValues;
		},
		isCancel: () => false,
	}),
);
const { selectMcpServers } = await import("./mcp-select");

test("an own table is labelled and deselected by default", async () => {
	const picked = await selectMcpServers("/nonexistent-codex-home", ["context7", "exa", "memory"], new Set(["memory", "exa"]));
	expect(seen?.options.find((o) => o.value === "memory")?.label).toMatch(/your own|already configured/i);
	expect(seen?.initialValues).not.toContain("exa");
	expect(seen?.initialValues).not.toContain("memory");
	expect(seen?.initialValues).toContain("context7");
	expect([...picked]).not.toContain("exa");
});
