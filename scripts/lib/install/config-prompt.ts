/**
 * config-prompt.ts — Interactive prompt for top-level Codex config keys.
 */
import * as p from "@clack/prompts";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";
import { isPlainApprovalPolicy } from "./exec-policy-approval";
import { guardedEdit } from "./toml-guard";
import { getRootKey, hasKey, setRootKey } from "./toml-helpers";
import { hasTableKey, setTableKey } from "./toml-table-helpers";
import { APPROVALS, PERSONALITIES, SANDBOXES, V2_CONCURRENCY, type Choice } from "./config-options";
import { effortChoices, modelChoices } from "./config-model-options";
import { listCodexModels, type CodexModel } from "./model-catalog";

export type ModelLoader = (codexHome: string) => Promise<CodexModel[]>;

async function pick(label: string, options: Choice[], current: boolean, initialValue?: string): Promise<string | null> {
	const message = current ? `${label} (set — pick to override or skip)` : label;
	const choice = await p.select({ message, options: [...options, { value: "__skip", label: "(skip)" }], initialValue });
	if (p.isCancel(choice) || choice === "__skip") return null;
	return choice as string;
}

export async function promptCodexConfig(codexHome: string, loadModels: ModelLoader = listCodexModels): Promise<void> {
	await mkdir(codexHome, { recursive: true });
	const path = join(codexHome, "config.toml");
	const file = Bun.file(path);
	const existing = (await file.exists()) ? await file.text() : "";
	let next = existing;

	p.log.step("Codex CLI base config");
	const models = await loadModels(codexHome);
	const choices = modelChoices(models, getRootKey(next, "model"));
	if (choices.length > 0) {
		const model = await pick("model", choices, hasKey(next, "model"));
		if (model !== null) next = guardedEdit(next, "model", (t) => setRootKey(t, "model", model));
	} else {
		p.log.warn("Codex model catalog unavailable — model selection skipped");
	}

	// Third item: the answer pre-selected when the current value is not one Codex accepts (a bare Enter must
	// land on a value Codex accepts). When the current value IS accepted, it is the pre-selected one: Enter keeps it.
	const fields: Array<[string, Choice[], string?]> = [
		["model_reasoning_effort", effortChoices(models, getRootKey(next, "model"))],
		["personality", PERSONALITIES],
		["approval_policy", APPROVALS, APPROVALS[0]?.value],
		["sandbox_mode", SANDBOXES],
	];

	let changes = next === existing ? 0 : 1;
	for (const [key, options, fallback] of fields) {
		if (key === "approval_policy" && !isPlainApprovalPolicy(next)) {
			p.log.info("approval_policy is set as a table (granular): kept as it is, not asked again");
			continue;
		}
		const current = getRootKey(next, key);
		const initial = options.some((option) => option.value === current) ? current : fallback;
		const value = await pick(key, options, hasKey(next, key), initial);
		if (value !== null) {
			const edited = guardedEdit(next, key, (t) => setRootKey(t, key, value));
			if (edited !== next) changes++;
			next = edited;
		}
	}
	const concurrency = await pick(
		"features.multi_agent_v2.max_concurrent_threads_per_session",
		V2_CONCURRENCY,
		hasTableKey(next, "features.multi_agent_v2", "max_concurrent_threads_per_session"),
	);
	if (concurrency !== null) {
		const edited = guardedEdit(next, "features.multi_agent_v2.max_concurrent_threads_per_session", (t) => setTableKey(t, "features.multi_agent_v2", "max_concurrent_threads_per_session", concurrency));
		if (edited !== next) changes++;
		next = edited;
	}

	if (getRootKey(next, "sandbox_mode") === "danger-full-access" && getRootKey(next, "approval_policy") === "never") {
		p.log.warn("sandbox_mode=danger-full-access + approval_policy=never: Codex will run anything, unsandboxed, with no confirmation ever.");
		const proceed = await p.confirm({ message: "Write this configuration anyway?", initialValue: false });
		if (p.isCancel(proceed) || !proceed) {
			p.log.info("Config write aborted — dangerous combo not confirmed");
			return;
		}
	}

	if (!hasKey(next, "suppress_unstable_features_warning")) {
		next = guardedEdit(next, "suppress_unstable_features_warning", (t) => setRootKey(t, "suppress_unstable_features_warning", "true", false));
		changes++;
	}

	if (next !== existing) {
		await Bun.write(path, next);
		p.log.success(`Wrote ${changes} config key(s) to ${path}`);
	} else {
		p.log.info("Config unchanged");
	}
}
