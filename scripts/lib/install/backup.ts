/**
 * backup.ts — Snapshot Codex config.toml before any mutation.
 * Writes `<codexHome>/config.toml.bak.<iso-timestamp>` (never overwritten: created exclusively, with a
 * `-1`, `-2`... suffix when the name is taken) and a stable `<codexHome>/config.toml.bak` overwritten
 * each run for quick rollback. Every copy is 0600: a config.toml can reference (or, in old installs,
 * hold) credentials.
 */
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as p from "@clack/prompts";

/** Write `data` to a file that does not exist yet (0600 from creation), trying `base`, `base-1`, `base-2`... */
function createExclusive(base: string, data: string | Buffer): string {
	for (let n = 0; ; n++) {
		const target = n === 0 ? base : `${base}-${n}`;
		try {
			writeFileSync(target, data, { mode: 0o600, flag: "wx" });
			chmodSync(target, 0o600); // the umask may have narrowed it, never widened
			return target;
		} catch (e) {
			if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
		}
	}
}

/**
 * Backup config.toml if it exists. No-op when absent.
 *
 * @param codexHome - Codex home directory
 * @param contents - text to store instead of a byte copy (used when the live file still holds
 *   a key that was just migrated: the backup must never hold a clear key the file no longer has)
 * @returns the timestamped file really written (the one to name to the user), or undefined when there
 *   is no config.toml or a copy could not be written (a warning says so)
 */
export async function backupConfig(codexHome: string, contents?: string): Promise<string | undefined> {
	const path = join(codexHome, "config.toml");
	if (!existsSync(path)) return undefined;

	const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
	try {
		const data = contents ?? readFileSync(path);
		const timestamped = createExclusive(`${path}.bak.${stamp}`, data);
		writeFileSync(`${path}.bak`, data, { mode: 0o600 }); // rolling copy: overwritten on purpose
		chmodSync(`${path}.bak`, 0o600);
		p.log.info(`config.toml backed up → ${timestamped}`);
		return timestamped;
	} catch (e) {
		p.log.warn(`config.toml backup failed: ${(e as Error).message}`);
		return undefined;
	}
}
