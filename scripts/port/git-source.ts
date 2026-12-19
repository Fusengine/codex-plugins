/**
 * Read-only access to a git repo through plumbing commands (never writes).
 * Used for the Claude source repo and, for `--verify`, for a Codex ref.
 */
import type { LineDelta } from "./interfaces/port.types";

export interface TreeEntry {
	sha: string;
	mode: string;
}

export class GitRepo {
	constructor(readonly dir: string) {}

	private run(args: string[], input?: Buffer): Buffer {
		const r = Bun.spawnSync(["git", "-C", this.dir, ...args], { stdin: input, maxBuffer: 1 << 30 });
		if (r.exitCode !== 0) throw new Error(`git ${args.join(" ")} failed: ${r.stderr.toString().trim()}`);
		return Buffer.from(r.stdout);
	}

	/** Full SHA of a ref (throws when unknown). */
	resolve(ref: string): string {
		return this.run(["rev-parse", "--verify", `${ref}^{commit}`]).toString().trim();
	}

	/** Files under `path` at `ref`: relative path -> blob. Empty map when absent. */
	tree(ref: string, path: string): Map<string, TreeEntry> {
		const out = new Map<string, TreeEntry>();
		const r = Bun.spawnSync(["git", "-C", this.dir, "ls-tree", "-r", "-z", ref, "--", path], { maxBuffer: 1 << 30 });
		if (r.exitCode !== 0) return out;
		const prefix = `${path}/`;
		for (const rec of r.stdout.toString().split("\0")) {
			const m = rec.match(/^(\d+) blob ([0-9a-f]+)\t(.*)$/);
			if (m?.[3]?.startsWith(prefix)) out.set(m[3].slice(prefix.length), { mode: m[1] ?? "", sha: m[2] ?? "" });
		}
		return out;
	}

	/** Names of the immediate sub-folders of `path` at `ref`. */
	folders(ref: string, path: string): string[] {
		const r = Bun.spawnSync(["git", "-C", this.dir, "ls-tree", "-d", "--name-only", ref, `${path}/`]);
		if (r.exitCode !== 0) return [];
		return r.stdout
			.toString()
			.split("\n")
			.filter(Boolean)
			.map((p) => p.slice(path.length + 1));
	}

	/** Blob contents for a list of SHAs (one `cat-file --batch` process). */
	blobs(shas: string[]): Map<string, Buffer> {
		const out = new Map<string, Buffer>();
		const unique = [...new Set(shas)];
		if (unique.length === 0) return out;
		const buf = this.run(["cat-file", "--batch"], Buffer.from(`${unique.join("\n")}\n`));
		let pos = 0;
		while (pos < buf.length) {
			const nl = buf.indexOf(10, pos);
			const header = buf.subarray(pos, nl).toString().split(" ");
			const size = Number(header[2]);
			if (header[1] !== "blob" || Number.isNaN(size)) throw new Error(`unexpected cat-file header: ${header.join(" ")}`);
			out.set(header[0] ?? "", buf.subarray(nl + 1, nl + 1 + size));
			pos = nl + 1 + size + 1;
		}
		return out;
	}

	/** Line counts of the raw delta between two refs, per file (relative to `path`). */
	numstat(a: string, b: string, path: string): Map<string, LineDelta> {
		const out = new Map<string, LineDelta>();
		const text = this.run(["diff", "--numstat", "--no-renames", "-z", a, b, "--", path]).toString();
		for (const rec of text.split("\0")) {
			const m = rec.match(/^(\d+|-)\t(\d+|-)\t(.*)$/);
			if (m?.[3]) out.set(m[3].slice(path.length + 1), { added: Number(m[1]) || 0, removed: Number(m[2]) || 0 });
		}
		return out;
	}

	/**
	 * Lines added in the working tree vs `ref` under `path`: file -> [{line, text}]. Read-only.
	 * The options pin the header format, which the user's git configuration can change.
	 */
	addedLines(ref: string, path: string): Map<string, { line: number; text: string }[]> {
		const out = new Map<string, { line: number; text: string }[]>();
		const format = ["-U0", "--no-color", "--no-ext-diff", "--no-renames", "--src-prefix=a/", "--dst-prefix=b/"];
		const diff = this.run(["-c", "core.quotePath=false", "diff", ...format, ref, "--", path]).toString();
		let added: { line: number; text: string }[] = [];
		let next = 0;
		let left = 0;
		for (const raw of diff.split("\n")) {
			if (left > 0 && raw.startsWith("+")) {
				added.push({ line: next++, text: raw.slice(1) });
				left--;
				continue;
			}
			// git ends the header with a tab when the name holds a space.
			const f = raw.match(/^\+\+\+ b\/(.*?)\t?$/);
			const h = raw.match(/^@@ -\S+ \+(\d+)(?:,(\d+))?/);
			if (f) out.set(f[1] ?? "", (added = []));
			else if (h) [next, left] = [Number(h[1]), Number(h[2] ?? 1)];
			else if (raw.startsWith('+++ "')) throw new Error(`unsupported file name in git diff: ${raw.slice(4)}`);
		}
		return out;
	}

	/** Untracked, non-ignored files under `path`. */
	untracked(path: string): string[] {
		return this.run(["ls-files", "-z", "--others", "--exclude-standard", "--", path]).toString().split("\0").filter(Boolean);
	}

	/** First first-parent commit of `head` that contains `base` (the merge that brought it in), or null. */
	anchor(base: string, head: string): string | null {
		const list = this.run(["rev-list", "--first-parent", "--ancestry-path", "--abbrev-commit", `${base}..${head}`])
			.toString()
			.split("\n")
			.filter(Boolean);
		return list.at(-1) ?? null;
	}

	/** First-parent history of `ref`, newest first (short SHAs). */
	history(ref: string): string[] {
		return this.run(["rev-list", "--first-parent", "--abbrev-commit", ref]).toString().split("\n").filter(Boolean);
	}
}
