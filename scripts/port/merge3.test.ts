import { expect, test } from "bun:test";
import { decide } from "./decide";
import { merge3 } from "./merge3";

const BASE = "a\nb\nc\nd\ne\n";

test("merge3 keeps a Codex-only line and applies the Claude delta", () => {
	const ours = "a\nb\nCODEX-ONLY\nc\nd\ne\n";
	const theirs = "a\nb\nc\nd\nE-NEW\ne\n";
	const r = merge3(BASE, ours, theirs);
	expect(r.conflicts).toBe(0);
	expect(r.content).toBe("a\nb\nCODEX-ONLY\nc\nd\nE-NEW\ne\n");
});

test("merge3 reports a conflict with diff3 markers when both edit the same line", () => {
	const r = merge3(BASE, "a\nCODEX\nc\nd\ne\n", "a\nCLAUDE\nc\nd\ne\n");
	expect(r.conflicts).toBe(1);
	expect(r.content).toContain("<<<<<<< codex");
	expect(r.content).toContain("||||||| claude-base");
	expect(r.content).toContain(">>>>>>> claude-head");
});

test("decide: empty Claude delta is unchanged", () => {
	expect(decide(BASE, BASE, "whatever").status).toBe("unchanged");
});

test("decide: Codex already equals the new Claude text", () => {
	expect(decide(BASE, "a\nX\n", "a\nX\n").status).toBe("already-present");
});

test("decide: Codex untouched since base takes the Claude text as clean", () => {
	const r = decide(BASE, "a\nX\n", BASE);
	expect(r.status).toBe("clean");
	expect(r.merged).toBe("a\nX\n");
});

test("decide: Codex-only line survives a clean merge", () => {
	const r = decide(BASE, "a\nb\nc\nd\nE-NEW\ne\n", "a\nb\nTUNED\nc\nd\ne\n");
	expect(r.status).toBe("clean");
	expect(r.merged).toContain("TUNED");
	expect(r.merged).toContain("E-NEW");
});

test("decide: conflict carries the marker text", () => {
	const r = decide(BASE, "a\nCLAUDE\nc\nd\ne\n", "a\nCODEX\nc\nd\ne\n");
	expect(r.status).toBe("conflict");
	expect(r.conflicts).toBe(1);
});

test("decide: new / added-both / deleted-upstream / missing-in-codex", () => {
	expect(decide(null, "x\n", null).status).toBe("new");
	expect(decide(null, "x\n", "x\n").status).toBe("already-present");
	expect(decide(null, "x\n", "y\n").status).toBe("added-both");
	expect(decide(BASE, null, BASE)).toMatchObject({ status: "deleted-upstream", detail: "safe-delete" });
	expect(decide(BASE, null, "tuned\n")).toMatchObject({ status: "deleted-upstream", detail: "review" });
	expect(decide(BASE, null, null)).toMatchObject({ status: "deleted-upstream", detail: "absent" });
	expect(decide(BASE, "a\nX\n", null).status).toBe("missing-in-codex");
	expect(decide(BASE, BASE, null).status).toBe("unchanged");
});
