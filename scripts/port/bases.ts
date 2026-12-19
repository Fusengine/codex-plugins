/**
 * Alternative-base comparison: which neighbouring Claude commit best fits the
 * Codex text of a plugin. Fit = fewest differing lines between the converted
 * base and Codex (Codex-only lines + Claude-only lines), conflicts as tie-break.
 */
import type { GitRepo } from "./git-source";
import type { BaseComparison, PluginPlan } from "./interfaces/port.types";
import { buildPlugin, type PlanContext } from "./plan";

/**
 * The requested base plus the first-parent commits within `radius` steps of
 * the merge that brought it in (the base itself may sit on a merged branch).
 */
export function neighbourCommits(source: GitRepo, base: string, head: string, radius: number): string[] {
	const own = source.resolve(base).slice(0, 8);
	const anchor = source.anchor(base, head);
	const history = source.history(head);
	const idx = anchor ? history.findIndex((s) => s.startsWith(anchor.slice(0, 7)) || anchor.startsWith(s)) : -1;
	if (idx < 0) return [own];
	return [own, ...history.slice(Math.max(0, idx - radius), idx + radius + 1).filter((s) => !own.startsWith(s.slice(0, 7)))];
}

/** Counts of one plan seen as a base candidate. */
export function compareOf(base: string, plan: PluginPlan): BaseComparison {
	const count = (s: string): number => plan.entries.filter((e) => e.status === s).length;
	const conflict = count("conflict");
	const clean = count("clean");
	return {
		base,
		conflict,
		clean,
		conflictRate: clean + conflict === 0 ? 0 : conflict / (clean + conflict),
		distance: plan.codexOnlyLines + plan.claudeOnlyLines,
	};
}

/** Evaluate every candidate base for one plugin; best (lowest distance) first. */
export function compareBases(ctx: PlanContext, plugin: string, candidates: string[]): BaseComparison[] {
	return candidates
		.map((c) => compareOf(c, buildPlugin(ctx, plugin, c)))
		.sort((a, b) => a.distance - b.distance || a.conflict - b.conflict);
}
