/** Command-line parsing of `three-way.ts`. */
import { resolve } from "node:path";
import type { Options } from "./interfaces/port.types";
import { DEFAULT_SKIP } from "./plugin-map";

export const DEFAULT_BASE = "8784799b";
export const DEFAULT_HEAD = "cc4420c5";

export const USAGE = `three-way.ts - 3-way merge of Claude plugin updates into the Codex plugins.

Dry run by default. Options:
  --source <dir>        Claude repo (git) [env CLAUDE_PLUGINS_SRC, default ../claude-plugins]
  --repo <dir>          Codex repo [default: this repo]
  --base <ref>          last ported Claude commit [${DEFAULT_BASE}]
  --head <ref>          Claude commit to port [${DEFAULT_HEAD}]
  --plugin <a,b>        limit to these plugins (claude or codex name); required with --apply
  --skip <a,b>          plugins to skip [${DEFAULT_SKIP.join(",")}]
  --apply               write clean + new files of the --plugin plugins
  --delete-safe         with --apply: delete files removed upstream and unmodified in Codex
  --allow-review-only   with --apply: allow ai-pilot and design-expert (never by default)
  --conflicts-dir <d>   write conflict files (diff3 markers) here, outside the repo
  --json <file>  --md <file>   write the dry-run report
  --compare auto|off|<refs>    compare alternative bases per plugin [auto]
  --verify              prove no Codex-only line of --verify-ref was lost (exit 1 if any)
  --verify-ref <ref>    Codex ref for --verify [origin/main]
`;

const list = (v: string | undefined): string[] => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/** Parse argv (without the runtime and script). Throws on unknown flags. */
export function parseArgs(argv: string[], repoDefault: string, env: Record<string, string | undefined>): Options {
	const o: Options = {
		repo: repoDefault,
		source: "",
		base: DEFAULT_BASE,
		head: DEFAULT_HEAD,
		plugins: [],
		skip: [...DEFAULT_SKIP],
		apply: false,
		deleteSafe: false,
		conflictsDir: null,
		json: null,
		md: null,
		verify: false,
		verifyRef: "origin/main",
		compare: "auto",
		allowReviewOnly: false,
	};
	const val = (i: number): string => {
		const v = argv[i + 1];
		if (v === undefined) throw new Error(`missing value for ${argv[i]}`);
		return v;
	};
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i] ?? "";
		const flags: Record<string, () => void> = {
			"--apply": () => (o.apply = true),
			"--delete-safe": () => (o.deleteSafe = true),
			"--allow-review-only": () => (o.allowReviewOnly = true),
			"--verify": () => (o.verify = true),
		};
		const valued: Record<string, (v: string) => void> = {
			"--source": (v) => (o.source = v),
			"--repo": (v) => (o.repo = resolve(v)),
			"--base": (v) => (o.base = v),
			"--head": (v) => (o.head = v),
			"--plugin": (v) => o.plugins.push(...list(v)),
			"--skip": (v) => (o.skip = list(v)),
			"--conflicts-dir": (v) => (o.conflictsDir = resolve(v)),
			"--json": (v) => (o.json = resolve(v)),
			"--md": (v) => (o.md = resolve(v)),
			"--verify-ref": (v) => (o.verifyRef = v),
			"--compare": (v) => (o.compare = v === "auto" || v === "off" ? v : list(v)),
		};
		if (flags[a]) flags[a]();
		else if (valued[a]) valued[a](val(i++));
		else throw new Error(`unknown option ${a}`);
	}
	o.source = resolve(o.source || env.CLAUDE_PLUGINS_SRC || resolve(o.repo, "../claude-plugins"));
	if (o.apply && o.plugins.length === 0) throw new Error("--apply requires --plugin <name>");
	return o;
}
