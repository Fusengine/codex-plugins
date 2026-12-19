/**
 * config-sanitize-log.ts — tell the owner what the config cleanup did and what it left.
 * Names and paths only: no key value ever reaches a log line.
 */
import * as p from "@clack/prompts";
import type { SanitizeReport } from "./config-sanitize";

/** Log a {@link SanitizeReport}. Silent when there is nothing to say. */
export function logSanitizeReport(report: SanitizeReport): void {
	if (report.removedUntrusted > 0) {
		p.log.info(`approval_policy = "untrusted" removed (${report.removedUntrusted}x): Codex 0.179 no longer supports it; the default is applied below`);
	}
	if (report.remainingUntrusted > 0) {
		p.log.warn(`approval_policy = "untrusted" still present ${report.remainingUntrusted}x (inline table): edit it by hand, Codex refuses to start on it`);
	}
	if (report.migrated.length > 0) {
		p.log.success(`API keys of ${report.migrated.join(", ")} moved to .env; config.toml now holds variable names only`);
	}
	for (const variable of report.conflicts) {
		p.log.warn(
			`${variable}: config.toml and .env hold DIFFERENT values (or the .env line is not read the same way by Codex and the shells), nothing was overwritten, and the MCP step leaves that table as it is while the server is checked. ` +
				"To use the config.toml value, put it in .env (replace the line, value between single quotes); to use the .env value, remove that server's table from config.toml; then run setup again. " +
				"If the server is left unchecked, its table is removed and the config.toml value survives only in the timestamped backup config.toml.bak.<date> (named then).",
		);
	}
	const others = report.leftInPlace.filter((name) => !report.userKeys.includes(name));
	if (report.userKeys.length > 0) {
		p.log.warn(`clear key left in config.toml for ${report.userKeys.join(", ")}: that table is yours (setup never rewrites a table it did not write). Move the key to .env and reference it yourself (env_vars, env_http_headers, bearer_token_env_var)`);
	}
	if (others.length > 0) {
		p.log.warn(`clear key left in config.toml for: ${others.join(", ")} (setup could not move it to .env: see the warnings above, or put it in .env by hand)`);
	}
	for (const backup of report.staleBackups) {
		if (backup.path.endsWith(".bak")) {
			p.log.info(`${backup.path} held a clear key (${backup.servers.join(", ")}); this run replaces it with a copy of the current config.toml`);
			continue;
		}
		p.log.warn(`${backup.path} still holds a clear key (${backup.servers.join(", ")}); the installer never deletes it — remove it yourself when you no longer need it`);
	}
}
