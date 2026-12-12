import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { validateHooksConfig } from "./hooks-validation";

test("accepts a valid hook with a CODEX_HOME fallback", () => {
	const config = { hooks: { SessionStart: [{ hooks: [{
		type: "command",
		command: 'bun "${CODEX_HOME:-$HOME/.codex}/node_modules/hook.js"',
	}] }] } };
	expect(validateHooksConfig("hooks.json", config)).toEqual([]);
});

test("rejects legacy metadata and unsafe braced CODEX_HOME paths", () => {
	const config = {
		_description: "legacy",
		hooks: { SessionStart: [{ _description: "legacy", hooks: [{
			type: "command",
			command: "bun ${CODEX_HOME}/node_modules/hook.js",
		}] }] },
	};
	const errors = validateHooksConfig("hooks.json", config).join("\n");
	expect(errors).toContain("_description");
	expect(errors).toContain("CODEX_HOME");
});

test("rejects unsafe unbraced CODEX_HOME paths", () => {
	const config = { hooks: { SessionStart: [{ hooks: [{
		type: "command",
		command: "bun $CODEX_HOME/node_modules/hook.js",
	}] }] } };
	expect(validateHooksConfig("hooks.json", config).join("\n")).toContain("CODEX_HOME");
});

test("accepts additionalContextLimit on context-producing events", () => {
	const config = { hooks: {
		SessionStart: [{ hooks: [{ type: "command", command: "bun a.js", additionalContextLimit: 6000 }] }],
		SubagentStart: [{ hooks: [{ type: "command", command: "bun b.js", additionalContextLimit: 6000 }] }],
		UserPromptSubmit: [{ hooks: [{ type: "command", command: "bun c.js", additionalContextLimit: 6000 }] }],
		PreToolUse: [{ hooks: [{ type: "command", command: "bun d.js", additionalContextLimit: 0 }] }],
	} };
	expect(validateHooksConfig("hooks.json", config)).toEqual([]);
});

test("rejects malformed or misplaced additionalContextLimit", () => {
	const config = { hooks: {
		SessionStart: [
			{ hooks: [{ type: "command", command: "bun a.js", additionalContextLimit: -1 }] },
			{ hooks: [{ type: "command", command: "bun b.js", additionalContextLimit: 1.5 }] },
			{ hooks: [{ type: "command", command: "bun c.js", additionalContextLimit: "6000" }] },
		],
		Stop: [{ hooks: [{ type: "command", command: "bun d.js", additionalContextLimit: 6000 }] }],
	} };
	const errors = validateHooksConfig("hooks.json", config).join("\n");
	expect(errors.match(/non-negative integer/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
	expect(errors).toContain("only supported on");
});

/** Codex spills any additionalContext above 2500 tokens unless the handler sets 0 (output_spill.rs). */
test("every plugin command hook on a context-producing event disables Codex output spilling", () => {
	const events = new Set(["SessionStart", "SubagentStart", "UserPromptSubmit", "PreToolUse", "PostToolUse"]);
	const pluginsDir = join(import.meta.dir, "..", "..", "plugins");
	const missing: string[] = [];
	for (const plugin of readdirSync(pluginsDir)) {
		const file = join(pluginsDir, plugin, "hooks", "hooks.json");
		if (!existsSync(file)) continue;
		const config = JSON.parse(readFileSync(file, "utf8")) as {
			hooks: Record<string, { hooks: { type: string; additionalContextLimit?: number }[] }[]>;
		};
		for (const [event, groups] of Object.entries(config.hooks)) {
			if (!events.has(event)) continue;
			groups.forEach((group, g) =>
				group.hooks.forEach((handler, h) => {
					if (handler.type === "command" && handler.additionalContextLimit !== 0) {
						missing.push(`${plugin} ${event}[${g}].hooks[${h}]`);
					}
				}),
			);
		}
	}
	expect(missing).toEqual([]);
});
