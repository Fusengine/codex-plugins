/**
 * backup.ts — Snapshot Codex config.toml before any mutation.
 * Writes `<codexHome>/config.toml.bak.<iso-timestamp>` and a stable
 * `<codexHome>/config.toml.bak` overwritten each run for quick rollback.
 * Every copy is 0600: a config.toml can reference (or, in old installs, hold) credentials.
 */
import { chmodSync, copyFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as p from "@clack/prompts";

/**
 * Backup config.toml if it exists. No-op when absent.
 *
 * @param codexHome - Codex home directory
 * @param contents - text to store instead of a byte copy (used when the live file still holds
 *   a key that was just migrated: the backup must never hold a clear key the file no longer has)
 */
export async function backupConfig(codexHome: string, contents?: string): Promise<void> {
	const path = join(codexHome, "config.toml");
	if (!existsSync(path)) return;

	const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
	const stableBak = `${path}.bak`;
	const timestampedBak = `${path}.bak.${stamp}`;

	try {
		for (const target of [stableBak, timestampedBak]) {
			if (contents === undefined) copyFileSync(path, target);
			else writeFileSync(target, contents, { mode: 0o600 }); // 0600 from creation: never readable by others, even briefly
			chmodSync(target, 0o600);
		}
		p.log.info(`config.toml backed up → ${timestampedBak}`);
	} catch (e) {
		p.log.warn(`config.toml backup failed: ${(e as Error).message}`);
	}
}
