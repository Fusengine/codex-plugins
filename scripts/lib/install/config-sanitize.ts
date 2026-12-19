/**
 * config-sanitize.ts — first installer step on an EXISTING config.toml, before any Codex CLI call:
 *   1. remove the `approval_policy = "untrusted"` Codex 0.179 refuses (it would fail the install itself);
 *   2. move clear API keys of catalogue servers to $CODEX_HOME/.env and rewrite their tables as references.
 *
 * Order (nothing is written before the cleaned text is known): compute in memory → write .env →
 * read it back → back up → write config.toml atomically (temp file + rename). If the .env step
 * fails, config.toml and the backups stay untouched; errors carry a system code, never a value.
 * Old `config.toml.bak*` holding a clear key are only LISTED (the stable `.bak` is rotated by the
 * normal backup, as on every run; timestamped ones are never touched).
 */
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { removeUntrustedApproval } from "./approval-sanitize";
import { backupConfig } from "./backup";
import { listClearKeyServers, migrateClearKeys } from "./config-migrate-keys";
import { loadEnvFile, saveEnvFile, unreliableEnvNames } from "./env-file";

/** A backup file that still holds a catalogue key in clear. */
export interface StaleBackup {
	path: string;
	servers: string[];
}

/** What {@link sanitizeConfig} did and left behind (names and paths only, never a value). */
export interface SanitizeReport {
	changed: boolean;
	removedUntrusted: number;
	/** `untrusted` values a line removal cannot reach (inline tables): the owner must edit them. */
	remainingUntrusted: number;
	migrated: string[];
	/** Variable NAMES whose .env value differs from the one found in config.toml. */
	conflicts: string[];
	leftInPlace: string[];
	/** Variable NAMES saved to .env although their table was left in place. */
	copied: string[];
	staleBackups: StaleBackup[];
}

/** Servers with a clear key in one backup; a folder or an unreadable file must not stop the setup. */
function backupServers(path: string): string[] {
	try {
		return listClearKeyServers(readFileSync(path, "utf8"));
	} catch {
		return [];
	}
}

function staleBackups(codexHome: string): StaleBackup[] {
	return readdirSync(codexHome)
		.filter((name) => name.startsWith("config.toml.bak"))
		.sort()
		.map((name) => ({ path: join(codexHome, name), servers: backupServers(join(codexHome, name)) }))
		.filter((backup) => backup.servers.length > 0);
}

/** Error text for a failed file step: the system code only, never file content. */
function failure(step: string, error: unknown): Error {
	return new Error(`config sanitize aborted at ${step} (${(error as NodeJS.ErrnoException).code ?? "error"}); config.toml left untouched`);
}

/** Write `text` to `path` through a temp file in the same folder, keeping the file mode. */
function writeAtomic(link: string, text: string): void {
	// A symlinked config.toml (dotfiles folder): write beside the REAL file, so the link survives and its target is cleaned.
	const path = realpathSync(link);
	const tmp = `${path}.${process.pid}.tmp`;
	try {
		writeFileSync(tmp, text, { mode: statSync(path).mode & 0o777 });
		renameSync(tmp, path);
	} catch (error) {
		if (existsSync(tmp)) unlinkSync(tmp);
		throw failure("config.toml write", error);
	}
}

/**
 * Clean an existing config.toml (no-op when absent or already clean).
 *
 * @param codexHome - Codex home directory
 * @returns report of what changed and what was left in place
 * @throws Error when config.toml is a broken symbolic link, or when the .env step fails (before any
 *   config.toml write); the message holds no value
 */
export async function sanitizeConfig(codexHome: string): Promise<SanitizeReport> {
	const report: SanitizeReport = { changed: false, removedUntrusted: 0, remainingUntrusted: 0, migrated: [], conflicts: [], leftInPlace: [], copied: [], staleBackups: [] };
	const path = join(codexHome, "config.toml");
	if (!existsSync(path)) {
		if (!lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) return report;
		throw new Error(`${path} is a symbolic link to a file that does not exist: restore its target or remove the link, then run setup again`);
	}
	const original = readFileSync(path, "utf8");
	const approval = removeUntrustedApproval(original);
	let env: Record<string, string>;
	let unreliable: Set<string>;
	try {
		env = loadEnvFile(codexHome);
		unreliable = unreliableEnvNames(codexHome);
	} catch (error) {
		throw failure(".env read", error);
	}
	const keys = migrateClearKeys(approval.text, env, unreliable);
	Object.assign(report, {
		removedUntrusted: approval.removed,
		remainingUntrusted: approval.remaining,
		migrated: keys.migrated,
		conflicts: keys.conflicts,
		leftInPlace: keys.leftInPlace,
		copied: keys.copied,
		staleBackups: staleBackups(codexHome),
	});

	const updates = Object.entries(keys.envUpdates);
	if (updates.length > 0) {
		try {
			saveEnvFile(codexHome, { ...env, ...keys.envUpdates });
			const written = loadEnvFile(codexHome);
			const lost = updates.filter(([name, value]) => written[name] !== value).map(([name]) => name);
			if (lost.length > 0) throw Object.assign(new Error(lost.join(",")), { code: `unverified ${lost.join(",")}` });
		} catch (error) {
			throw failure(".env write", error);
		}
	}
	if (keys.text === original) return report;
	await backupConfig(codexHome, keys.migrated.length > 0 ? keys.text : original);
	writeAtomic(path, keys.text);
	report.changed = true;
	return report;
}
