/**
 * Look for private data in a text. Findings carry a line and a kind, never the value.
 */
import type { Detector, Finding } from "../interfaces/private-check";

/** Names used in example paths. */
const EXAMPLE_USER =
	/^(?:you|user|username|me|name|someuser|alice|bob|(?:jane|john)-?doe|runner|ubuntu|vagrant|forge|node|app|deploy|shared|demo|x|sessions|\.+)$/i;

/**
 * `/Users/<name>`, `/home/<name>/` and `C:\Users\<name>\`. Left out: a route or folder
 * called `home` inside a longer path, and `/home/<page>` without a slash after it.
 */
export const HOME_PATH: Detector = {
	kind: "home path",
	regex:
		/(?:(?<![\w.})~-])|(?<=-[IL]|\\[nrt]))\/(?:Users\/([\p{L}\p{N}._-]+)(?![\p{L}\p{N}._-])|home\/([\p{L}\p{N}._-]+)\/)|[A-Z]:\\{1,2}Users\\{1,2}([\p{L}\p{N}._-]+)\\/gu,
	allowed: (match) => EXAMPLE_USER.test(match[1] ?? match[2] ?? match[3] ?? ""),
};

/**
 * Text without its accents, so that every spelling of a name matches. Lines are kept.
 *
 * @param text - Text or word
 */
export function withoutAccents(text: string): string {
	return text.normalize("NFD").replace(/\p{M}/gu, "");
}

/**
 * Findings of a text, one per line and kind, in line order.
 *
 * @param content - File content
 * @param detectors - What to look for
 */
export function scanText(content: string, detectors: Detector[]): Finding[] {
	const text = withoutAccents(content);
	const found = new Map<string, Finding>();
	for (const { kind, regex, allowed } of detectors) {
		for (const match of text.matchAll(regex)) {
			if (allowed?.(match)) continue;
			const line = text.slice(0, match.index).split("\n").length;
			found.set(`${line} ${kind}`, { line, kind });
		}
	}
	return [...found.values()].sort((a, b) => a.line - b.line);
}
