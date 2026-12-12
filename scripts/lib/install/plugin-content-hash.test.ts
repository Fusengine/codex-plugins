import { afterEach, beforeEach, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pluginContentHash } from "./plugin-content-hash";

let root = "";

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "content-hash-"));
});

afterEach(() => {
	rmSync(root, { recursive: true, force: true });
});

const u64le = (n: number): Buffer => {
	const b = Buffer.alloc(8);
	b.writeBigUInt64LE(BigInt(n));
	return b;
};

test("empty bundle hashes the domain tag, the empty root name and 'directory'", () => {
	const expected = createHash("sha256")
		.update("codex-plugin-bundle-v1")
		.update(u64le(0))
		.update("directory")
		.digest("hex");
	expect(pluginContentHash(root)).toBe(`sha256:${expected}`);
});

test("one file: name, 'file', length and bytes follow the root entry in sorted preorder", () => {
	writeFileSync(join(root, "a.txt"), "hi");
	const expected = createHash("sha256")
		.update("codex-plugin-bundle-v1")
		.update(u64le(0))
		.update("directory")
		.update(u64le(5))
		.update("a.txt")
		.update("file")
		.update(u64le(2))
		.update("hi")
		.digest("hex");
	expect(pluginContentHash(root)).toBe(`sha256:${expected}`);
});

test("content change flips the hash; skipped names do not", () => {
	mkdirSync(join(root, "hooks"));
	writeFileSync(join(root, "hooks", "hooks.json"), "{}");
	const before = pluginContentHash(root);
	mkdirSync(join(root, "__pycache__"));
	writeFileSync(join(root, "mod.pyc"), "x");
	writeFileSync(join(root, "pkg.egg-info"), "x");
	expect(pluginContentHash(root)).toBe(before);
	writeFileSync(join(root, "hooks", "hooks.json"), '{"hooks":{}}');
	expect(pluginContentHash(root)).not.toBe(before);
});

test("symlinks are rejected like Codex does", () => {
	writeFileSync(join(root, "real"), "x");
	symlinkSync(join(root, "real"), join(root, "link"));
	expect(() => pluginContentHash(root)).toThrow("unsupported plugin entry type");
});
