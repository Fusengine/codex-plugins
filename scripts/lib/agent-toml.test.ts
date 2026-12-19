import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { buildAgentToml } from "./agent-toml";
import { agentRoleViolations } from "./agent-role-validation";

import {
	DEFAULT_NAMES as DEFAULT_TIER,
	DESIGN_NAMES as DESIGN_TIER,
	EXPECTED_AGENT_TOTAL,
	JUDGE_NAMES as JUDGE_TIER,
	NON_CORE_NAMES as NON_CORE_TIER,
	SECURITY_NAMES as SECURITY_TIER,
} from "./agent-tier-fixture";

// Literal expected matrix: the name lists live in `agent-tier-fixture.ts`, independent of `agent-toml.ts`.

const EXPECTED_PROFILES: Record<string, readonly [string, string]> = Object.fromEntries([
	...DEFAULT_TIER.map((name) => [name, ["gpt-6.2-sol", "medium"]]),
	...JUDGE_TIER.map((name) => [name, ["gpt-6.2-sol", "high"]]),
	...DESIGN_TIER.map((name) => [name, ["gpt-6.3-astra", "medium"]]),
	...NON_CORE_TIER.map((name) => [name, ["gpt-6.1-terra", "medium"]]),
	...SECURITY_TIER.map((name) => [name, ["gpt-6.1-terra", "high"]]),
]);

function agentSource(name: string, model?: string): string {
	const metadata = [`name: ${name}`, "description: Test agent"];
	if (model) metadata.push(`model: ${model}`);
	return `---\n${metadata.join("\n")}\n---\nTest instructions.`;
}

test("selects name-specific profiles over Claude source model tiers", () => {
	const scenarios = [
		{ name: "design-expert", input: "sonnet", expectedModel: "gpt-6.3-astra", expectedEffort: "medium" },
		{ name: "challenger", input: "opus", expectedModel: "gpt-6.2-sol", expectedEffort: "high" },
		{ name: "sniper", input: "opus", expectedModel: "gpt-6.2-sol", expectedEffort: "high" },
		{ name: "security-expert", input: "opus", expectedModel: "gpt-6.1-terra", expectedEffort: "high" },
		{ name: "commit", input: "opus", expectedModel: "gpt-6.2-sol", expectedEffort: "medium" },
		{ name: "sniper-faster", input: "haiku", expectedModel: "gpt-6.1-terra", expectedEffort: "medium" },
		{ name: "typescript-expert", input: "sonnet", expectedModel: "gpt-6.2-sol", expectedEffort: "medium" },
		{ name: "future-agent", input: "opus", expectedModel: "gpt-6.2-sol", expectedEffort: "medium" },
	];

	for (const scenario of scenarios) {
		const toml = buildAgentToml(agentSource(scenario.name, scenario.input));
		expect(toml).toContain(`model = "${scenario.expectedModel}"`);
		expect(toml).toContain(`model_reasoning_effort = "${scenario.expectedEffort}"`);
	}
});

/** Every agent TOML the repo ships, keyed by the `name` it declares. */
function shippedAgentConfigs(): Map<string, Record<string, unknown>> {
	const configs = new Map<string, Record<string, unknown>>();
	for (const plugin of readdirSync("plugins")) {
		const agentsDir = join("plugins", plugin, "agents");
		try {
			for (const file of readdirSync(agentsDir).filter((name) => name.endsWith(".toml"))) {
				const config = parse(readFileSync(join(agentsDir, file), "utf8"));
				configs.set(String(config.name), config);
			}
		} catch { /* plugin has no agents */ }
	}
	return configs;
}

test("ships the exact per-tier agent set (see agent-tier-fixture.ts) with its model and reasoning-effort matrix", () => {
	const configs = shippedAgentConfigs();

	expect(configs.size).toBe(EXPECTED_AGENT_TOTAL);
	expect([...configs.keys()].sort()).toEqual(Object.keys(EXPECTED_PROFILES).sort());
	for (const [name, [model, effort]] of Object.entries(EXPECTED_PROFILES)) {
		expect(configs.get(name)?.model).toBe(model);
		expect(configs.get(name)?.model_reasoning_effort).toBe(effort);
	}

	const listed = [...DEFAULT_TIER, ...JUDGE_TIER, ...DESIGN_TIER, ...NON_CORE_TIER, ...SECURITY_TIER];
	expect(listed).toHaveLength(EXPECTED_AGENT_TOTAL);
	expect(new Set(listed).size).toBe(EXPECTED_AGENT_TOTAL);
	expect(DESIGN_TIER).toHaveLength(1);
	expect(SECURITY_TIER).toHaveLength(1);
	expect([...configs.values()].filter((config) => !["gpt-6.2-sol", "gpt-6.3-astra", "gpt-6.1-terra"].includes(String(config.model)))).toEqual([]);
	expect([...configs.values()].filter((config) => !["medium", "high"].includes(String(config.model_reasoning_effort)))).toEqual([]);
	expect([...configs.values()].filter((config) => String(config.model_reasoning_effort) === "ultra")).toEqual([]);
	// `max` retired for every agent (owner decision 2026-12-06); design-expert is Astra 6.3/medium (owner decision 2026-12-19).
	expect([...configs].filter(([, config]) => String(config.model_reasoning_effort) === "max").map(([name]) => name)).toEqual([]);
});

test("every shipped agent survives Codex agent role validation", () => {
	const violations = [...shippedAgentConfigs()].flatMap(([agent, config]) => agentRoleViolations(agent, config));

	expect(violations).toEqual([]);
});
