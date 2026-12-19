/**
 * `--verify` over the working tree: every Codex-only line of the Codex file at
 * `ref` (absent from the converted Claude base) must still be in the working
 * tree file. Binary files, manifests and .cartographer are out of scope.
 */
import { join } from "node:path";
import { isBinary, readCodexFile } from "./codex-fs";
import { convertText } from "./convert";
import { GitRepo } from "./git-source";
import type { LostLine } from "./interfaces/port.types";
import type { PlanContext } from "./plan";
import { categorize, claudePluginName, claudeRelPath } from "./plugin-map";
import { findLostLines } from "./verify";

/** Lost Codex-only lines for the given Codex plugin folders. */
export function verifyPlugins(ctx: PlanContext, codexPlugins: string[], base: string, ref: string): LostLine[] {
	const repo = new GitRepo(ctx.repo);
	const lost: LostLine[] = [];
	for (const codex of codexPlugins) {
		const tree = repo.tree(ref, `plugins/${codex}`);
		const claude = claudePluginName(codex);
		const baseTree = ctx.source.tree(base, `plugins/${claude}`);
		const rels = [...tree.keys()].filter((r) => !r.startsWith(".cartographer/") && categorize(r) !== "manifest");
		const refBlobs = repo.blobs(rels.map((r) => tree.get(r)?.sha ?? ""));
		const twin = (r: string) => baseTree.get(claudeRelPath(r));
		const baseBlobs = ctx.source.blobs(rels.flatMap((r) => (twin(r) ? [twin(r)?.sha ?? ""] : [])));
		for (const rel of rels) {
			const refBuf = refBlobs.get(tree.get(rel)?.sha ?? "");
			if (!refBuf || isBinary(refBuf)) continue;
			const refText = refBuf.toString("utf8");
			const t = twin(rel);
			const baseRaw = t ? baseBlobs.get(t.sha)?.toString("utf8") : undefined;
			const quote = /^description:\s*"/m.test(refText.slice(0, 2000));
			const baseText = baseRaw === undefined ? null : convertText(baseRaw, claudeRelPath(rel), ctx.catalog, { quoteDescription: quote });
			const working = readCodexFile(join(ctx.repo, "plugins", codex), rel);
			lost.push(
				...findLostLines(`plugins/${codex}/${rel}`, baseText, refText, working ? working.content.toString("utf8") : null),
			);
		}
	}
	return lost;
}
