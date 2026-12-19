/**
 * Scan every line added in the Codex working tree since `ref` (tracked diff +
 * untracked files) for conversions that changed a URL, domain, package, model
 * id, env var or proper name compared to the Claude source of the same file.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isBinary } from "./codex-fs";
import { GitRepo } from "./git-source";
import { findAltered } from "./leaks";
import type { PlanContext } from "./plan";
import { claudePluginName, claudeRelPath } from "./plugin-map";

export interface AlteredHit {
	plugin: string;
	file: string;
	line: number;
	bad: string;
	good: string;
	text: string;
}

function claudeText(ctx: PlanContext, codexPlugin: string, rel: string): string | null {
	const tree = ctx.source.tree(ctx.head, `plugins/${claudePluginName(codexPlugin)}`);
	const entry = tree.get(claudeRelPath(rel));
	return entry ? (ctx.source.blobs([entry.sha]).get(entry.sha)?.toString("utf8") ?? null) : null;
}

/** Wrong conversions among the lines added since `ref`, optionally for some plugins. */
export function scanAdded(ctx: PlanContext, ref: string, only: string[] = []): AlteredHit[] {
	const repo = new GitRepo(ctx.repo);
	const added = repo.addedLines(ref, "plugins");
	for (const f of repo.untracked("plugins")) {
		try {
			const buf = readFileSync(join(ctx.repo, f));
			if (!isBinary(buf)) added.set(f, buf.toString("utf8").split("\n").map((text, i) => ({ line: i + 1, text })));
		} catch {
			/* unreadable: ignore */
		}
	}
	const hits: AlteredHit[] = [];
	const cache = new Map<string, string | null>();
	for (const [file, lines] of added) {
		const [, plugin = "", ...rest] = file.split("/");
		if (only.length > 0 && !only.includes(plugin)) continue;
		const rel = rest.join("/");
		if (!cache.has(file)) cache.set(file, claudeText(ctx, plugin, rel));
		const source = cache.get(file);
		if (!source) continue;
		for (const a of findAltered(source, lines)) {
			const text = lines.find((l) => l.line === a.line)?.text ?? "";
			hits.push({ plugin, file, line: a.line, bad: a.bad, good: a.good, text });
		}
	}
	return hits;
}
