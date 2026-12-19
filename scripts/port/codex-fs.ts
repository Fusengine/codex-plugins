/** Read-only view of a plugin folder in the Codex working tree. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export interface CodexFile {
	content: Buffer;
	mode: string;
}

const SKIP = new Set(["node_modules", ".git", ".cartographer"]);

/** Read one file; `null` when absent. */
export function readCodexFile(root: string, rel: string): CodexFile | null {
	try {
		const path = join(root, rel);
		const st = statSync(path);
		if (!st.isFile()) return null;
		return { content: readFileSync(path), mode: st.mode & 0o111 ? "100755" : "100644" };
	} catch {
		return null;
	}
}

/** Relative paths of every file under `root` (skips node_modules and .cartographer). */
export function walkCodex(root: string, rel = ""): string[] {
	const out: string[] = [];
	let names: string[];
	try {
		names = readdirSync(join(root, rel));
	} catch {
		return out;
	}
	for (const name of names) {
		if (SKIP.has(name)) continue;
		const sub = rel ? `${rel}/${name}` : name;
		const st = statSync(join(root, sub));
		if (st.isDirectory()) out.push(...walkCodex(root, sub));
		else if (st.isFile()) out.push(sub);
	}
	return out;
}

/** True when the buffer looks binary (NUL byte in the first 8 KB). */
export function isBinary(buf: Buffer): boolean {
	return buf.subarray(0, 8000).includes(0);
}
