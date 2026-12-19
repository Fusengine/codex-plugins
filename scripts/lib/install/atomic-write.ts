/**
 * atomic-write.ts — replace a file without ever leaving it half written.
 *
 * The text goes to a temp file BESIDE the real target (a symbolic link is resolved first, so a
 * dotfiles-managed file stays a link and its target is the file replaced), gets its mode, then is
 * renamed over the target. On any failure the temp file is removed and the old file is untouched.
 */
import { chmodSync, existsSync, lstatSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";

/** Options of {@link writeFileAtomic}. */
export interface AtomicWriteOptions {
	/** File mode to give the new file; default: the current mode of the target (0600 for a new file). */
	mode?: number;
	/** Name used in the error message (`.env`, `config.toml`). */
	label: string;
}

/**
 * Atomically write `text` to `path`.
 *
 * @param path - file to replace (may be a symbolic link or not exist yet)
 * @param text - new content
 * @param options - mode and label
 * @throws Error naming `label` and the system code only (never the content); `code` is kept on the error
 */
export function writeFileAtomic(path: string, text: string, options: AtomicWriteOptions): void {
	const fail = (error: unknown): never => {
		const code = (error as NodeJS.ErrnoException).code ?? "error";
		throw Object.assign(new Error(`${options.label} write failed (${code}); ${options.label} left untouched`), { code });
	};
	let tmp = "";
	try {
		if (!existsSync(path) && lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) throw Object.assign(new Error("dangling link"), { code: "ENOENT" });
		const real = existsSync(path) ? realpathSync(path) : path;
		const mode = options.mode ?? (existsSync(real) ? statSync(real).mode & 0o777 : 0o600);
		tmp = `${real}.${process.pid}.tmp`;
		writeFileSync(tmp, text, { mode });
		chmodSync(tmp, mode); // the umask may have narrowed it
		renameSync(tmp, real);
	} catch (error) {
		if (tmp !== "" && existsSync(tmp)) {
			try {
				unlinkSync(tmp);
			} catch {
				// the original error is the one worth reporting
			}
		}
		fail(error);
	}
}
