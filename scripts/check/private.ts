#!/usr/bin/env bun
/**
 * Look for private data before a commit: your name, email, account and home folder
 * (read at run time, none is written here), `/Users/<name>/` and `/home/<name>/` paths
 * (generic example names such as demo, forge, user are allowed) and token formats.
 * Binary files are not read as text: only the account and home folder names are looked
 * for in their bytes. Third-party docs under VENDORED skip the path and token detectors.
 * Prints file:line and the kind of finding, never the value. Read-only.
 *
 * Usage (from the repo):
 *   bun scripts/check/private.ts                  tracked, untracked and staged content
 *   bun scripts/check/private.ts docs README.md   given files or folders
 *   bun scripts/check/private.ts --staged         staged content only
 *   PRIVATE_WORDS="team name, page" bun scripts/check/private.ts
 *
 * Exit code: 0 clean (or nothing staged with --staged), 1 at least one finding,
 * 2 the check could not run or read nothing.
 */
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { readArguments, stop } from "./lib/arguments";
import { fileContent, repositoryFiles, repositoryRoot } from "./lib/git-files";
import { identityDetectors, readIdentity } from "./lib/identity";
import { HOME_PATH, scanText } from "./lib/private-scan";
import { readSecretPatterns } from "./lib/secret-patterns";

const PATTERNS = join(import.meta.dir, "../../plugins/security-expert/skills/security-scan/references/secrets-patterns.md");
/** Third-party documentation copied as is: its example paths and tokens are not ours, its text is still checked for the identity. */
const VENDORED = /^plugins\/nextjs-expert\/skills\/prisma-7\//;

const { values, options } = readArguments(["--staged"]);
const onlyStaged = options.has("--staged");
const findings = new Set<string>();
const read = new Set<string>();
const binary = new Set<string>();
try {
	const root = repositoryRoot();
	const identity = readIdentity(root);
	const words = identityDetectors(identity);
	const generic = [HOME_PATH, ...readSecretPatterns(readFileSync(PATTERNS, "utf8"))];
	// Binary files cannot be read as text: only the account and home folder names are looked for in their bytes.
	const binaryNames = [identity.account, basename(identity.home)].filter((name) => name.length >= 4);
	for (const staged of onlyStaged ? [true] : [false, true]) {
		for (const file of repositoryFiles(root, values, staged)) {
			const content = fileContent(root, file, staged);
			if (!content) continue;
			(content.includes(0) ? binary : read).add(file);
			if (content.includes(0)) {
				if (binaryNames.some((name) => content.includes(name))) findings.add(`${"home folder".padEnd(14)} ${file} (binary)`);
				continue;
			}
			const detectors = VENDORED.test(file) ? words : [...words, ...generic];
			for (const { line, kind } of scanText(content.toString("utf8"), detectors)) findings.add(`${kind.padEnd(14)} ${file}:${line}`);
		}
	}
	if (read.size === 0 && !onlyStaged) stop("Check not done: no text file to read there");
	for (const finding of findings) console.log(finding);
	console.log(`Private data: ${findings.size} (${read.size} files read, ${binary.size} binary not read, ${words.length} personal words)`);
} catch (error) {
	stop(`Check not done: ${(error as Error).message.replaceAll(homedir(), "~")}`);
}
process.exit(findings.size > 0 ? 1 : 0);
