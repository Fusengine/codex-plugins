/**
 * plugin-content-hash.ts — bit-exact port of codex-rs `plugin_content_hash`
 * (hooks/src/engine/plugin_fingerprint.rs). Codex fingerprints the whole plugin bundle and a
 * hook runs only when `[hooks.state."<key>"].trusted_content_hash` equals it (or, for legacy
 * approvals, the immutable `.hook-trust/<id>` baseline). Without this hash any content change
 * of a cached plugin makes every hook of that plugin fail with "plugin contents changed".
 */
import { createHash } from "node:crypto";
import { lstatSync, openSync, closeSync, readSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DOMAIN_TAG = "codex-plugin-bundle-v1";
const SKIPPED_NAMES = new Set(["__pycache__", ".venv"]);

function isSkipped(name: string): boolean {
	return SKIPPED_NAMES.has(name) || name.endsWith(".pyc") || name.endsWith(".egg-info");
}

function u64le(value: number): Buffer {
	const buffer = Buffer.alloc(8);
	buffer.writeBigUInt64LE(BigInt(value));
	return buffer;
}

function hashFileBytes(hash: ReturnType<typeof createHash>, path: string, length: number): void {
	const fd = openSync(path, "r");
	try {
		const chunk = Buffer.alloc(64 * 1024);
		let total = 0;
		for (;;) {
			const count = readSync(fd, chunk, 0, chunk.length, null);
			if (count === 0) break;
			total += count;
			hash.update(chunk.subarray(0, count));
		}
		if (total !== length) throw new Error(`plugin file changed while fingerprinting: ${path}`);
	} finally {
		closeSync(fd);
	}
}

/**
 * Fingerprints a plugin bundle exactly like Codex (`sha256:<hex>`): depth-first preorder,
 * children sorted by raw file name bytes, each entry hashed as `len(relPath) | relPath |
 * "directory" | "file" len content`. Python bytecode, `.venv` and `.egg-info` are skipped.
 *
 * @param root - Absolute path of the installed plugin root (cache/<marketplace>/<name>/<version>).
 * @returns The `sha256:<hex>` content hash Codex stores as `trusted_content_hash`.
 * @throws When the root is not a directory or a symlink/special entry is found (Codex rejects those too).
 */
export function pluginContentHash(root: string): string {
	if (!lstatSync(root).isDirectory()) throw new Error("plugin root is not a directory");
	const hash = createHash("sha256");
	hash.update(DOMAIN_TAG);
	const pending: string[] = [root];
	for (let path = pending.pop(); path !== undefined; path = pending.pop()) {
		const relative = path === root ? "" : path.slice(root.length + 1);
		const base = relative.slice(relative.lastIndexOf("/") + 1);
		if (relative !== "" && isSkipped(base)) continue;
		const name = Buffer.from(relative);
		hash.update(u64le(name.length));
		hash.update(name);
		const stat = lstatSync(path);
		if (stat.isDirectory()) {
			hash.update("directory");
			const children = readdirSync(path)
				.map((child) => Buffer.from(child))
				.sort(Buffer.compare)
				.map((child) => join(path, child.toString()));
			pending.push(...children.reverse());
		} else if (stat.isFile()) {
			hash.update("file");
			hash.update(u64le(stat.size));
			hashFileBytes(hash, path, stat.size);
		} else {
			throw new Error(`unsupported plugin entry type: ${path}`);
		}
	}
	return `sha256:${hash.digest("hex")}`;
}
