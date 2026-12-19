/**
 * Read files through git. Read-only commands.
 */
import { existsSync, lstatSync, readFileSync, readlinkSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * Run a git command and return its output. Throws when the exit code is not accepted.
 *
 * @param cwd - Folder to run in
 * @param args - Arguments
 * @param accepted - Accepted exit codes
 */
export function git(cwd: string, args: string[], accepted = [0]): Buffer {
	const run = Bun.spawnSync(["git", "--literal-pathspecs", ...args], { cwd });
	if (!accepted.includes(run.exitCode)) throw new Error(`git ${args[0]} failed: ${run.stderr.toString().trim()}`);
	return run.stdout;
}

/** Root of the repository holding the current folder. */
export function repositoryRoot(): string {
	return git(process.cwd(), ["rev-parse", "--show-toplevel"]).toString().trim();
}

/**
 * Files to read: tracked and untracked ones that are not ignored (like
 * `git grep --untracked`), or the staged ones.
 *
 * @param root - Repository root
 * @param paths - Files or folders to keep, from the current folder; none = all
 * @param staged - Staged files only
 * @returns Paths relative to the root
 */
export function repositoryFiles(root: string, paths: string[], staged: boolean): string[] {
	const unknown = paths.filter((path) => !existsSync(path));
	if (unknown.length > 0) throw new Error(`no such path: ${unknown.join(", ")}`);
	const list = staged
		? ["diff", "--cached", "--name-only", "-z", "--diff-filter=d"]
		: ["ls-files", "-z", "--cached", "--others", "--exclude-standard"];
	const only = paths.map((path) => realpathSync(resolve(path)));
	const files = git(root, [...list, "--", ...only]).toString().split("\0").filter(Boolean);
	return [...new Set(files)].sort();
}

/**
 * Content of a file: from the index when staged, else from the disk. For a link, its
 * target, which git publishes. Undefined for a deleted file or a submodule.
 *
 * @param root - Repository root
 * @param file - Path relative to the root
 * @param staged - Read the staged content
 */
export function fileContent(root: string, file: string, staged: boolean): Buffer | undefined {
	if (staged) {
		const mode = git(root, ["ls-files", "-s", "--", file]).toString();
		return /^1[02]0/.test(mode) ? git(root, ["cat-file", "blob", `:${file}`]) : undefined;
	}
	const path = join(root, file);
	const stat = lstatSync(path, { throwIfNoEntry: false });
	if (stat?.isSymbolicLink()) return Buffer.from(readlinkSync(path));
	return stat?.isFile() ? readFileSync(path) : undefined;
}
