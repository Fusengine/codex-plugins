#!/usr/bin/env bun
/**
 * three-way.ts - port Claude plugin updates into the Codex plugins as a
 * 3-way merge: base = Claude file at the last ported commit, theirs = Claude
 * file at head, ours = the Codex file. Base and theirs go through the repo's
 * Claude -> Codex text conversion first, so only the Claude delta is applied
 * and Codex-only lines are kept.
 *
 * Usage: bun run scripts/port/three-way.ts [--plugin seo] [--apply] ... (see --help)
 * Dry run by default; the Claude repo is only read through git plumbing.
 */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { applyPlan } from "./apply";
import { parseArgs, USAGE } from "./args";
import { compareBases, neighbourCommits } from "./bases";
import { GitRepo } from "./git-source";
import type { BaseComparison, Options, PluginPlan } from "./interfaces/port.types";
import { buildPlugin, claudePlugins, makeContext } from "./plan";
import { claudePluginName, codexPluginName } from "./plugin-map";
import { renderJson, renderMarkdown, renderTable, summarize } from "./report";
import { scanAdded } from "./scan-added";
import { verifyPlugins } from "./verify-run";

type Log = (line: string) => void;

function write(path: string, text: string): void {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}

/** Claude plugin folders to handle. Throws when a `--plugin` name is unknown or skipped: nothing read must not look like a success. */
function selected(all: string[], o: Options): string[] {
	const skip = new Set(o.skip.map(claudePluginName));
	const kept = all.filter((p) => !skip.has(p));
	if (o.plugins.length === 0) return kept;
	const wanted = new Set(o.plugins.map(claudePluginName));
	const absent = [...wanted].filter((p) => !kept.includes(p));
	if (absent.length > 0) throw new Error(`--plugin: unknown or skipped: ${absent.join(", ")}`);
	return kept.filter((p) => wanted.has(p));
}

function comparisons(ctx: ReturnType<typeof makeContext>, o: Options, plans: PluginPlan[], log: Log): Map<string, BaseComparison[]> {
	const out = new Map<string, BaseComparison[]>();
	if (o.compare === "off") return out;
	const candidates = o.compare === "auto" ? neighbourCommits(ctx.source, o.base, o.head, 4) : o.compare;
	for (const p of plans) {
		const rate = summarize(p).conflictRate;
		if (o.compare === "auto" && rate < 0.15) continue;
		log(`comparing ${candidates.length} bases for ${p.codexName} (conflict rate ${Math.round(rate * 100)}%)`);
		out.set(p.codexName, compareBases(ctx, p.claudeName, candidates));
	}
	return out;
}

/** Entry point; returns the process exit code. */
export async function run(argv: string[], repoDefault: string, log: Log = console.log): Promise<number> {
	if (argv.includes("--help")) return (log(USAGE), 0);
	const o = parseArgs(argv, repoDefault, process.env);
	const source = new GitRepo(o.source);
	const base = source.resolve(o.base).slice(0, 8);
	const head = source.resolve(o.head).slice(0, 8);
	const ctx = makeContext(source, o.repo, base, head);
	const names = selected(claudePlugins(source, base, head), o);
	if (o.verify) return runVerify(ctx, o, base, log);
	const plans = names.map((n) => buildPlugin(ctx, n, base));
	log(renderTable(plans.map(summarize)));
	const comps = comparisons(ctx, o, plans, log);
	const report = { base, head, plans, comparisons: comps, skipped: o.skip };
	if (o.json) write(o.json, renderJson(report));
	if (o.md) write(o.md, renderMarkdown(report));
	if (o.apply || o.conflictsDir) {
		for (const plan of plans) {
			const r = applyPlan(plan, { repo: o.repo, deleteSafe: o.deleteSafe, conflictsDir: o.conflictsDir, allowReviewOnly: o.allowReviewOnly, apply: o.apply });
			log(`${r.plugin}: wrote ${r.written.length}, deleted ${r.deleted.length}, conflict files ${r.conflictFiles.length}${r.skipped ? ` (${r.skipped})` : ""}`);
		}
	}
	return 0;
}

function runVerify(ctx: ReturnType<typeof makeContext>, o: Options, base: string, log: Log): number {
	const dirs = readdirSync(resolve(o.repo, "plugins"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
	const wanted = selected(dirs.map(claudePluginName), o).map(codexPluginName);
	const lost = verifyPlugins(ctx, wanted, base, o.verifyRef);
	for (const l of lost) log(`${l.file}:${l.line}: ${l.text}`);
	log(lost.length === 0 ? `verify: OK, no Codex-only line lost vs ${o.verifyRef}` : `verify: ${lost.length} Codex-only line(s) lost vs ${o.verifyRef}`);
	const altered = scanAdded(ctx, o.verifyRef, wanted);
	for (const a of altered) log(`${a.file}:${a.line}: ${a.bad} -> ${a.good}`);
	const per = new Map<string, number>();
	for (const a of altered) per.set(a.plugin, (per.get(a.plugin) ?? 0) + 1);
	log(altered.length === 0 ? "scan: OK, no URL/domain/package/model/env/vendor name altered" : `scan: ${altered.length} altered conversion(s): ${[...per].map(([p, n]) => `${p}=${n}`).join(" ")}`);
	return lost.length === 0 && altered.length === 0 ? 0 : 1;
}

if (import.meta.main) {
	try {
		process.exit(await run(process.argv.slice(2), resolve(import.meta.dir, "../..")));
	} catch (e) {
		console.error((e as Error).message);
		process.exit(2);
	}
}
