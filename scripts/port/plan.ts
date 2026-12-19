/** Per-plugin plan: walks the Claude trees, merges, counts Codex-only lines. */
import { join } from "node:path";
import { buildCatalog, type Catalog } from "./catalog";
import { isBinary, readCodexFile, walkCodex } from "./codex-fs";
import { GitRepo } from "./git-source";
import type { FileEntry, PluginPlan, PlannedConflict, PlannedWrite } from "./interfaces/port.types";
import { planFile } from "./plan-file";
import { categorize, codexPluginName, codexRelPath, REVIEW_ONLY } from "./plugin-map";

export interface PlanContext {
	source: GitRepo;
	repo: string;
	head: string;
	catalog: Catalog;
}

/** Plugin folders present in Claude at `head` or `base`. */
export function claudePlugins(source: GitRepo, base: string, head: string): string[] {
	const all = new Set([...source.folders(head, "plugins"), ...source.folders(base, "plugins")]);
	return [...all].filter((n) => !n.startsWith("_") && !n.startsWith(".")).sort();
}

/** Catalog of skills/agents of `head` (names that exist now), merged with `base`. */
export function makeCatalog(source: GitRepo, base: string, head: string): Catalog {
	const names: Record<string, string> = {};
	const paths: string[] = [];
	for (const plugin of claudePlugins(source, base, head)) {
		for (const ref of [head, base]) {
			const tree = source.tree(ref, `plugins/${plugin}`);
			for (const p of tree.keys()) paths.push(`plugins/${plugin}/${p}`);
			const manifest = tree.get(".claude-plugin/plugin.json");
			if (manifest && !names[plugin]) {
				const text = source.blobs([manifest.sha]).get(manifest.sha)?.toString() ?? "{}";
				names[plugin] = (JSON.parse(text) as { name?: string }).name ?? plugin;
			}
		}
	}
	return buildCatalog(paths, names);
}

export function makeContext(source: GitRepo, repo: string, base: string, head: string): PlanContext {
	return { source, repo, head, catalog: makeCatalog(source, base, head) };
}

/** Build the plan of one plugin against `base`. */
export function buildPlugin(ctx: PlanContext, claudeName: string, base: string): PluginPlan {
	const src = `plugins/${claudeName}`;
	const codexName = codexPluginName(claudeName);
	const codexRoot = join(ctx.repo, "plugins", codexName);
	const baseTree = ctx.source.tree(base, src);
	const headTree = ctx.source.tree(ctx.head, src);
	const delta = ctx.source.numstat(base, ctx.head, src);
	const rels = [...new Set([...baseTree.keys(), ...headTree.keys()])].sort();
	const ours = new Map(rels.map((r) => [r, readCodexFile(codexRoot, codexRelPath(r))] as const));
	const need = rels.flatMap((r) => {
		if (categorize(r) !== "file") return [];
		const b = baseTree.get(r);
		const h = headTree.get(r);
		return [b && (ours.get(r) || b.sha !== h?.sha) ? b.sha : "", h && b?.sha !== h.sha ? h.sha : ""].filter(Boolean);
	});
	const blobs = ctx.source.blobs(need);
	const plan: PluginPlan = emptyPlan(claudeName, codexName, walkCodex(codexRoot).length === 0);
	const entries: FileEntry[] = [];
	const writes: PlannedWrite[] = [];
	const conflictFiles: PlannedConflict[] = [];
	for (const rel of rels) {
		const b = baseTree.get(rel);
		const h = headTree.get(rel);
		const out = planFile({
			rel,
			codexRoot,
			base: b,
			head: h,
			baseBuf: b ? blobs.get(b.sha) : undefined,
			headBuf: h ? blobs.get(h.sha) : undefined,
			ours: ours.get(rel) ?? null,
			delta: delta.get(rel),
			catalog: ctx.catalog,
		});
		entries.push(out.entry);
		if (out.write) writes.push(out.write);
		if (out.conflict) conflictFiles.push(out.conflict);
		if (out.deletePath) plan.deletes.push(out.deletePath);
		plan.codexOnlyLines += out.codexOnly;
		plan.claudeOnlyLines += out.claudeOnly;
	}
	plan.codexOnlyFileLines = countTwinless(codexRoot, new Set(rels.map(codexRelPath)));
	return { ...plan, entries, writes, conflictFiles };
}

function emptyPlan(claudeName: string, codexName: string, missing: boolean): PluginPlan {
	return {
		claudeName,
		codexName,
		missingInCodex: missing,
		entries: [],
		writes: [],
		conflictFiles: [],
		deletes: [],
		codexOnlyLines: 0,
		codexOnlyFileLines: 0,
		claudeOnlyLines: 0,
		reviewOnly: REVIEW_ONLY.includes(claudeName) || REVIEW_ONLY.includes(codexName),
	};
}

/** Lines of Codex text files that no Claude file maps to. */
function countTwinless(codexRoot: string, mapped: Set<string>): number {
	let lines = 0;
	for (const rel of walkCodex(codexRoot)) {
		if (mapped.has(rel)) continue;
		const f = readCodexFile(codexRoot, rel);
		if (f && !isBinary(f.content)) lines += f.content.toString("utf8").split("\n").filter((l) => l.trim()).length;
	}
	return lines;
}
