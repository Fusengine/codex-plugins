/**
 * Token formats, read from the security skill: `secrets-patterns.md` is the single
 * source of secret patterns, so no second list is kept here.
 */
import type { Detector } from "../interfaces/private-check";

/** Sections holding fixed formats; the generic assignments are heuristics, left out. */
const SECTIONS = /^## (?:Private keys|Cloud provider keys|Common token formats)/;
/** `| rule | `regex` |`: a cell with more than the regex needs a context, left out. */
const ROW = /^\|\s*([a-z][\w-]*)[^|]*\|\s*`((?:\\\||[^`|])+)`\s*\|/;
/** Tokens written as examples. */
const EXAMPLE = /example|your|x{4}|1234|0{6}/i;
/** Password of a database URL: `://user:<here>@`. */
const URL_PASSWORD = /:\/\/[^:]+:(.*)@$/;
/** Whole passwords written as examples: `mypassword42`, `<password>`, `$DB_PASSWORD`. */
const EXAMPLE_PASSWORD =
	/^(?:_*(?:(?:my|your|db|strong|random|some|sallys)[_-]?)*pass(?:word)?_*\d{0,2}|<[^>]*>|\[[^\]]*\]|\$\{[^}]*\}|\$[A-Z_]+|test|prisma|postgres|root|admin|user|secret|key|x+|\*+|\.+|janedoe)$/i;
/** Formats that match what comes before the secret. */
const HEADER = /^-----BEGIN|AccountKey=$/;

/** True for an example value, or a header without a key after it. */
function isExample(match: RegExpExecArray): boolean {
	const [value] = match;
	const end = match.index + value.length;
	if (HEADER.test(value)) return !/[A-Za-z0-9+/=]{32}/.test(match.input.slice(end, end + 300));
	const password = URL_PASSWORD.exec(value)?.[1];
	return password === undefined ? EXAMPLE.test(value) : EXAMPLE_PASSWORD.test(password);
}

/**
 * Detectors of the token formats listed in the security skill.
 *
 * @param markdown - Content of `secrets-patterns.md`
 */
export function readSecretPatterns(markdown: string): Detector[] {
	const sections = markdown.split(/^(?=## )/m).filter((section) => SECTIONS.test(section));
	const detectors = sections.flatMap((section) =>
		section.split("\n").flatMap((row): Detector[] => {
			const [, rule, cell = ""] = ROW.exec(row) ?? [];
			if (!rule) return [];
			const source = cell.replaceAll("\\|", "|");
			const regex = new RegExp(source.replace(/^\(\?i\)/, ""), source.startsWith("(?i)") ? "gi" : "g");
			return [{ kind: `token ${rule}`, regex, allowed: isExample }];
		}),
	);
	if (detectors.length === 0) throw new Error("no token format found in secrets-patterns.md");
	return detectors;
}
