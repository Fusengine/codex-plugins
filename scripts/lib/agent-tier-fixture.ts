/**
 * agent-tier-fixture.ts — The ONE literal table of shipped agents per role tier,
 * shared by the contract tests (`agent-toml.test.ts`, `agent-tier-matrix.test.ts`).
 * Deliberately NOT derived from `agent-toml.ts`: a changed tier or an added agent
 * in the source turns the tests red until this table is updated on purpose.
 * Totals are derived from the lists below, except `EXPECTED_AGENT_TOTAL`, the
 * one literal that must be edited together with them.
 */

export const DEFAULT_NAMES = [
	"astro-expert", "commit", "devops-expert", "explore-codebase", "go-expert", "hermes-expert", "laravel-expert",
	"lessons-compactor", "nextjs-expert", "php-expert", "react-expert", "research-expert", "rust-expert",
	"seo-cluster", "seo-content", "seo-expert", "seo-geo", "seo-local", "seo-schema", "seo-technical",
	"shadcn-ui-expert", "swift-expert", "tailwindcss-expert", "tanstack-start-expert", "typescript-expert",
	"math-physics-expert", "data-scientist", "marketing-expert", "motion-expert",
];
export const JUDGE_NAMES = ["sniper", "challenger", "brainstorming", "prompt-engineer", "skill-creator", "solid-orchestrator", "motion-critic"];
export const DESIGN_NAMES = ["design-expert"];
export const NON_CORE_NAMES = ["commit-detector", "cartographer", "seo-images", "seo-sitemap", "sniper-faster", "websearch", "changelog-watcher", "cleaner"];
export const SECURITY_NAMES = ["security-expert"];

/** Total shipped agents (1.40.21 port: 40 + 6). Edit together with the lists above. */
export const EXPECTED_AGENT_TOTAL = 46;
