/**
 * Who runs the check, and the detectors built from it. No name is written here:
 * this repository is public.
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir, userInfo } from "node:os";
import { basename, join } from "node:path";
import type { Detector, Identity } from "../interfaces/private-check";
import { git } from "./git-files";
import { withoutAccents } from "./private-scan";

/** Shorter words would match everywhere. */
const MIN_LENGTH = 4;
/** Account and mailbox names that identify nobody (CI, containers, shared mailboxes). */
const GENERIC = /^(?:root|user|admin|runner|ubuntu|debian|node|vagrant|guest|default|home|hello|info|contact|mail|support|security|git|github|noreply)$/i;

/** Marketplace manifest of the repository, relative to its root. */
const MANIFEST = ".agents/plugins/marketplace.json";

/** Company name and contact address of the marketplace manifest, if there is one. */
function companyWords(root: string): string[] {
	const manifest = join(root, MANIFEST);
	if (!existsSync(manifest)) return [];
	try {
		const { author = {} } = JSON.parse(readFileSync(manifest, "utf8")) as { author?: { name?: string; email?: string } };
		return [author.name, author.email].filter((word) => word !== undefined);
	} catch {
		// The parser message quotes the file: not repeated.
		throw new Error(`unreadable ${MANIFEST}`);
	}
}

/**
 * Read the identity from git (`user.*`, else `author.*`), the account, the home folder and PRIVATE_WORDS
 * (comma-separated).
 *
 * @param root - Repository root
 */
export function readIdentity(root: string): Identity {
	const config = (key: string) => git(root, ["config", "--get", key], [0, 1]).toString().trim();
	return {
		name: config("user.name") || config("author.name"),
		email: config("user.email") || config("author.email"),
		account: userInfo().username,
		home: homedir(),
		extra: (process.env.PRIVATE_WORDS ?? "").split(","),
		company: companyWords(root),
	};
}

/** Detector of a whole word, in any case. */
function wordDetector(kind: string, word: string): Detector {
	const source = withoutAccents(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
	return { kind, regex: new RegExp(`(?<![\\p{L}\\p{N}])${source}(?![\\p{L}\\p{N}])`, "giu") };
}

/** True for a word long and specific enough to identify somebody. */
function isPersonal(word: string): boolean {
	return word.length >= MIN_LENGTH && !GENERIC.test(word);
}

/**
 * Account and home folder names worth looking for in the bytes of a binary file.
 *
 * @param identity - Result of {@link readIdentity}
 */
export function folderNames({ account, home }: Identity): string[] {
	return [account, basename(home)].filter(isPersonal);
}

/**
 * Detectors of the identity: full name and its parts, email and its local part,
 * account, home folder, extra words. Company words are left out.
 *
 * @param identity - Result of {@link readIdentity}
 */
export function identityDetectors({ name, email, account, home, extra, company }: Identity): Detector[] {
	const isPublic = (word: string) => company.some((known) => known.toLowerCase() === word.toLowerCase());
	const mailbox = isPublic(email) ? "" : (email.split("@")[0] ?? "").replace(/^\d+\+/, "");
	const derived: [string, string][] = [
		["git name", name],
		...name.split(/\s+/).map((part): [string, string] => ["git name", part]),
		["git email", email],
		["git email", mailbox],
		["account name", account],
		["home folder", basename(home)],
	];
	const usable = derived.filter(([, word]) => isPersonal(word));
	const given = extra.map((word): [string, string] => ["extra word", word.trim()]).filter(([, word]) => word);
	const seen = new Set<string>();
	return [...usable, ...given]
		.filter(([, word]) => !isPublic(word) && !seen.has(word.toLowerCase()) && seen.add(word.toLowerCase()))
		.map(([kind, word]) => wordDetector(kind, word));
}
