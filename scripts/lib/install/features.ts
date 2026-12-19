/**
 * features.ts — Ensure required Codex features are enabled in config.toml.
 * Reference: developers.openai.com/codex/config-basic#feature-flags
 */
import { join } from "node:path";
import { mkdir } from "node:fs/promises";
import * as p from "@clack/prompts";
import { guardedEdit } from "./toml-guard";
import { hasKey } from "./toml-helpers";
import { getTableKey, hasTableKey, removeRootKey, removeTableKey, setTableKey } from "./toml-table-helpers";

function ensureRootKey(src: string, key: string, value: string): string {
	if (new RegExp(`^${key}\\s*=`, "m").test(src)) return src;
	return `${key} = ${value}\n${src}`;
}

export async function ensureFeaturesEnabled(codexHome: string): Promise<void> {
	await mkdir(codexHome, { recursive: true });
	const configPath = join(codexHome, "config.toml");
	const file = Bun.file(configPath);
	const existing = (await file.exists()) ? await file.text() : "";

	// Every edit goes through the guard: on a config that declares `features` with dotted keys or an inline
	// table, an edit that would make the TOML invalid is not written (the setting is named) and the rest goes on.
	let next = existing;
	const edit = (setting: string, change: (text: string) => string): void => {
		next = guardedEdit(next, setting, change);
	};
	edit("codex_hooks (deprecated, removal)", (t) => t.replace(/^\s*codex_hooks\s*=.*\n?/gm, ""));
	edit("features.multi_agent_v2 (legacy root key, removal)", (t) => removeRootKey(t, "features.multi_agent_v2"));
	edit("features.plugin_hooks (removal)", (t) => removeRootKey(removeTableKey(t, "features", "plugin_hooks"), "features.plugin_hooks"));
	edit("agents.max_threads (removal)", (t) => removeTableKey(removeRootKey(t, "agents.max_threads"), "agents", "max_threads"));
	edit("features.multi_agent_v2 (legacy value, removal)", (t) => removeTableKey(t, "features", "multi_agent_v2"));
	// `features.multi_agent` is deprecated in Codex 0.179 (default true): the old installer's `= true` is dropped,
	// an explicit `= false` is the owner's own choice and stays. Removed before `[features]` is written so a dotted
	// `features.multi_agent = true` does not block the write of `hooks` (and the next run changes nothing).
	edit("features.multi_agent (deprecated, removal)", (t) => {
		const table = getTableKey(t, "features", "multi_agent") === "true" ? removeTableKey(t, "features", "multi_agent") : t;
		return /^\s*features\.multi_agent\s*=\s*true\s*(?:#.*)?$/m.test(table.split(/^\s*\[/m)[0] ?? "") ? removeRootKey(table, "features.multi_agent") : table;
	});
	edit("features.hooks", (t) => setTableKey(t, "features", "hooks", "true"));
	edit("features.multi_agent_v2.enabled", (t) => setTableKey(t, "features.multi_agent_v2", "enabled", "true"));
	edit("features.multi_agent_v2.tool_namespace", (t) => setTableKey(t, "features.multi_agent_v2", "tool_namespace", '"fusengine_agents"'));
	edit("features.multi_agent_v2.hide_spawn_agent_metadata", (t) => setTableKey(t, "features.multi_agent_v2", "hide_spawn_agent_metadata", "false"));
	edit("features.multi_agent_v2.max_concurrent_threads_per_session", (t) =>
		hasTableKey(t, "features.multi_agent_v2", "max_concurrent_threads_per_session") ? t : setTableKey(t, "features.multi_agent_v2", "max_concurrent_threads_per_session", "4"),
	);
	edit("suppress_unstable_features_warning", (t) => ensureRootKey(t, "suppress_unstable_features_warning", "true"));
	if (!hasKey(next, "bypass_hook_trust")) {
		const wants = await p.confirm({
			message: "Skip Codex's native re-confirmation prompt whenever a plugin hook changes? (writes bypass_hook_trust = true — disables that safety check)",
			initialValue: false,
		});
		if (!p.isCancel(wants) && wants) edit("bypass_hook_trust", (t) => ensureRootKey(t, "bypass_hook_trust", "true"));
	}
	if (next !== existing) await Bun.write(configPath, next);
}
