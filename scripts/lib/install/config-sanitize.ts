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
import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { removeUntrustedApproval } from "./approval-sanitize";
import { writeFileAtomic } from "./atomic-write";
import { backupConfig } from "./backup";
import { listClearKeyServers, migrateClearKeys } from "./config-migrate-keys";
import { loadEnvFile, saveEnvFile, unreliableEnvNames } from "./env-file";
import { type McpDefinition, readMcpDefinitions } from "./mcp-definitions";
import { variantsOf } from "./mcp-ownership";

/** The repository's own plugins folder: where the definitions setup writes live. */
const DEFAULT_PLUGINS = join(import.meta.dir, "..", "..", "..", "plugins");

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
	/** Servers whose key was taken out of config.toml (a table with an empty key is rewritten but moves nothing). */
	moved: string[];
	/** Variable NAMES whose .env value differs from the one found in config.toml. */
	conflicts: string[];
	leftInPlace: string[];
	/** The part of `leftInPlace` that is the user's own table (setup never rewrites it). */
	userKeys: string[];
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

/**
 * Clean an existing config.toml (no-op when absent or already clean).
 *
 * @param codexHome - Codex home directory
 * @param pluginsRoot - plugins folder holding the MCP definitions (decides which tables are setup's)
 * @returns report of what changed and what was left in place
 * @throws Error when config.toml is a broken symbolic link, or when the .env step fails (before any
 *   config.toml write); the message holds no value
 */
export async function sanitizeConfig(codexHome: string, pluginsRoot: string = DEFAULT_PLUGINS): Promise<SanitizeReport> {
	const report: SanitizeReport = { changed: false, removedUntrusted: 0, remainingUntrusted: 0, migrated: [], moved: [], conflicts: [], leftInPlace: [], userKeys: [], staleBackups: [] };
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
	const definitions = await readMcpDefinitions(pluginsRoot).catch(() => new Map<string, McpDefinition>());
	const keys = migrateClearKeys(approval.text, env, unreliable, (name) => variantsOf(definitions, name));
	Object.assign(report, {
		removedUntrusted: approval.removed,
		remainingUntrusted: approval.remaining,
		migrated: keys.migrated,
		moved: keys.moved,
		conflicts: keys.conflicts,
		leftInPlace: keys.leftInPlace,
		userKeys: keys.userKeys,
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
	try {
		writeFileAtomic(path, keys.text, { label: "config.toml" });
	} catch (error) {
		throw failure("config.toml write", error);
	}
	report.changed = true;
	return report;
}
