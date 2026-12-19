/** Summaries and renderers: console table, JSON and Markdown. */
import type { BaseComparison, FileEntry, PluginPlan, PluginSummary, Status } from "./interfaces/port.types";

/** Counts per status plus conflict rate of one plugin. */
export function summarize(plan: PluginPlan): PluginSummary {
	const counts: Partial<Record<Status, number>> = {};
	for (const e of plan.entries) counts[e.status] = (counts[e.status] ?? 0) + 1;
	const clean = counts.clean ?? 0;
	const conflict = counts.conflict ?? 0;
	return {
		claudeName: plan.claudeName,
		codexName: plan.codexName,
		missingInCodex: plan.missingInCodex,
		reviewOnly: plan.reviewOnly,
		counts,
		files: plan.entries.length,
		mergeable: clean + conflict + (counts["already-present"] ?? 0),
		conflictRate: clean + conflict === 0 ? 0 : Math.round((conflict / (clean + conflict)) * 1000) / 1000,
		codexOnlyLines: plan.codexOnlyLines,
		codexOnlyFileLines: plan.codexOnlyFileLines,
		claudeOnlyLines: plan.claudeOnlyLines,
	};
}

const pad = (v: string | number, n: number): string => String(v).padEnd(n);

/** Fixed-width table for the terminal. */
export function renderTable(summaries: PluginSummary[]): string {
	const cols: Status[] = ["unchanged", "already-present", "clean", "conflict", "new", "added-both", "deleted-upstream", "missing-in-codex", "binary", "listed"];
	const head = ["plugin", ...cols.map((c) => c.slice(0, 9)), "rate", "cxOnly"];
	const lines = [head.map((h, i) => pad(h, i === 0 ? 22 : 10)).join("")];
	for (const s of summaries) {
		const tag = s.reviewOnly ? " (review-only)" : s.missingInCodex ? " (no codex dir)" : "";
		const row = [s.codexName + tag, ...cols.map((c) => s.counts[c] ?? 0), `${Math.round(s.conflictRate * 100)}%`, s.codexOnlyLines];
		lines.push(row.map((v, i) => pad(v, i === 0 ? 22 : 10)).join(""));
	}
	return lines.join("\n");
}

const fmtDelta = (e: FileEntry): string => (e.delta ? ` (+${e.delta.added}/-${e.delta.removed})` : "");

function section(title: string, rows: string[]): string[] {
	return rows.length === 0 ? [] : [`### ${title} (${rows.length})`, "", ...rows.map((r) => `- ${r}`), ""];
}

function pluginDetails(plan: PluginPlan): string[] {
	const by = (f: (e: FileEntry) => boolean): FileEntry[] => plan.entries.filter(f);
	const path = (e: FileEntry): string => `\`${e.codexPath}\`${fmtDelta(e)}${e.detail ? ` [${e.detail}]` : ""}`;
	return [
		...section("Leaked Claude-only terms in merged text", by((e) => (e.leaks?.length ?? 0) > 0).map((e) => `${path(e)}: ${e.leaks?.join(", ")}`)),
		...section("Conflicts",by((e) => e.status === "conflict").map((e) => `${path(e)} x${e.conflicts}`)),
		...section("Deleted upstream", by((e) => e.status === "deleted-upstream" && e.detail !== "absent").map(path)),
		...section("Agents (md -> toml, manual)", by((e) => e.category === "agent" && e.status === "listed").map(path)),
		...section("Commands", by((e) => e.category === "command" && e.status === "listed").map(path)),
		...section("Hooks config", by((e) => e.category === "hook-config" && e.status === "listed").map(path)),
		...section("Manifest", by((e) => e.category === "manifest" && e.status === "listed").map(path)),
		...section("Added in both, differ", by((e) => e.status === "added-both").map(path)),
		...section("Binary", by((e) => e.status === "binary").map(path)),
		...section("Missing in Codex (claude changed)", by((e) => e.status === "missing-in-codex").map(path)),
	];
}

export interface ReportInput {
	base: string;
	head: string;
	plans: PluginPlan[];
	comparisons: Map<string, BaseComparison[]>;
	skipped: string[];
}

/** Markdown report: counts per plugin/status, then the per-plugin lists. */
export function renderMarkdown(r: ReportInput): string {
	const out = [`# Claude -> Codex 3-way dry run`, "", `base \`${r.base}\`, head \`${r.head}\`. Skipped plugins: ${r.skipped.join(", ") || "none"}.`, ""];
	out.push("| plugin | files | unchanged | present | clean | conflict | new | both | del-up | missing | binary | listed | rate | codex-only lines |");
	out.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
	for (const p of r.plans) {
		const s = summarize(p);
		const c = (k: Status): number => s.counts[k] ?? 0;
		const tag = p.reviewOnly ? " **review-only**" : "";
		out.push(`| ${p.codexName}${tag} | ${s.files} | ${c("unchanged")} | ${c("already-present")} | ${c("clean")} | ${c("conflict")} | ${c("new")} | ${c("added-both")} | ${c("deleted-upstream")} | ${c("missing-in-codex")} | ${c("binary")} | ${c("listed")} | ${Math.round(s.conflictRate * 100)}% | ${s.codexOnlyLines} (+${s.codexOnlyFileLines} in codex-only files) |`);
	}
	out.push("");
	if (r.comparisons.size > 0) out.push(...renderComparisons(r.comparisons, r.base));
	for (const p of r.plans) {
		const details = pluginDetails(p);
		if (details.length > 0) out.push(`## ${p.codexName}${p.reviewOnly ? " (review-only)" : ""}`, "", ...details);
	}
	return out.join("\n");
}

function renderComparisons(comparisons: Map<string, BaseComparison[]>, base: string): string[] {
	const out = ["## Best base per plugin", "", "distance = Codex-only lines + converted-Claude lines missing from Codex (lower = base fits Codex better).", ""];
	out.push("| plugin | best base | distance | conflicts | vs requested base (distance / conflicts) |", "|---|---|---|---|---|");
	for (const [plugin, list] of comparisons) {
		const best = list[0];
		const cur = list.find((c) => base.startsWith(c.base) || c.base.startsWith(base.slice(0, 8)));
		if (best) out.push(`| ${plugin} | \`${best.base}\` | ${best.distance} | ${best.conflict} | ${cur ? `${cur.distance} / ${cur.conflict}` : "n/a"} |`);
	}
	return [...out, ""];
}

/** JSON document: summaries, comparisons and every non-trivial entry. */
export function renderJson(r: ReportInput): string {
	const plugins = r.plans.map((p) => ({
		...summarize(p),
		entries: p.entries.filter((e) => e.status !== "unchanged"),
		bases: r.comparisons.get(p.codexName) ?? undefined,
	}));
	return JSON.stringify({ base: r.base, head: r.head, skipped: r.skipped, plugins }, null, 2);
}
