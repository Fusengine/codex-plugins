import { expect, test } from "bun:test";
import { codexOnlyLineCount, findLostLines } from "./verify";

const BASE = "a\nb\nc\n";
const REF = "a\nKEEP-ME\nb\nLOST-ME\nc\n";

test("a Codex-only line absent from the working tree is reported with file:line", () => {
	const working = "a\nKEEP-ME\nb\nc\nnew claude line\n";
	const lost = findLostLines("x/y.md", BASE, REF, working);
	expect(lost).toEqual([{ file: "x/y.md", line: 4, text: "LOST-ME" }]);
});

test("nothing is reported when every Codex-only line is kept", () => {
	expect(findLostLines("x/y.md", BASE, REF, "a\nKEEP-ME\nb\nLOST-ME\nc\n")).toEqual([]);
});

test("lines of the converted base are never Codex-only, blank lines ignored", () => {
	expect(findLostLines("f", BASE, "a\n\nb\n", "c\n")).toEqual([]);
	expect(codexOnlyLineCount(BASE, REF)).toBe(2);
});

test("a file with no Claude counterpart is entirely Codex-only", () => {
	expect(codexOnlyLineCount(null, "x\ny\n")).toBe(2);
	expect(findLostLines("f", null, "x\ny\n", null).map((l) => l.text)).toEqual(["x", "y"]);
});
