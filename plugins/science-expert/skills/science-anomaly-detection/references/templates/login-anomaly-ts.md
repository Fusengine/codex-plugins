---
name: login-anomaly-ts
description: Bun + TypeScript login anomaly detectors (password spraying, brute-force bursts, impossible travel by geodesic speed) with alert-budget thresholds, sealed test week, per-attack recall, precision@k, alerts/day and detection time, plus clean-week and tuned-on-test negative controls
keywords: login security, password spraying, brute force, impossible travel, alert budget, precision@k, detection time, split hash
---

# Template: Login Anomaly Detection (Bun + TypeScript)

Setup: `bun add --exact geographiclib-geodesic@2.2.0` in a scratch folder. Save [login-log-ts.md](login-log-ts.md) as `login-log.ts`, then run `bun run login-anomaly.ts`. Week 1 (clean) sets the thresholds from an alert budget ([alert-budget.md](../alert-budget.md)). Week 2 (clean, never tuned on) checks the budget: control (a). Week 3 holds the attacks; it is sealed by hash and scored once. Running with `--tune-on-test` must exit 1: control (c). The distance comes from `geographiclib-geodesic`, the library that [science-units-geodesy](../../../science-units-geodesy/references/geodesics.md) proves against a published geodesic. This page does not reimplement it.

An alert is evidence for an analyst, not a security verdict ([login-security.md](../login-security.md)).

```ts
// login-anomaly.ts
// Spraying, brute-force and impossible-travel detectors with thresholds set from an alert budget on clean history.
// Run: bun run login-anomaly.ts   (control (c): bun run login-anomaly.ts --tune-on-test, must exit 1)
import { createHash } from "node:crypto";
import { Geodesic } from "geographiclib-geodesic";
import { type Attack, cleanWeek, DAY, inject, type Login, WEEK } from "./login-log";

type Kind = Attack["kind"];
type Signal = { t: number; kind: Kind; key: string; value: number };
const SPEED_KMH = 1000; // faster than an airliner: physics, not tuned
const MIN_KM = 500; // IP geolocation error is large; shorter hops are never "impossible"
const BUDGET: Record<Kind, number> = { spray: 0.4, burst: 0.4, travel: 0.2 }; // alerts per day, total 1

/** Feature values at each event: distinct failing accounts per IP in 60 min, failures per account in 10 min, speed. */
export function signals(log: Login[]): Signal[] {
	const out: Signal[] = [];
	const lastOk = new Map<string, Login>();
	log.forEach((e, i) => {
		if (!e.ok) {
			const recent = log.slice(0, i + 1).filter((p) => !p.ok && p.t > e.t - 60);
			out.push({ t: e.t, kind: "spray", key: e.ip, value: new Set(recent.filter((p) => p.ip === e.ip).map((p) => p.user)).size });
			out.push({ t: e.t, kind: "burst", key: e.user, value: recent.filter((p) => p.user === e.user && p.t > e.t - 10).length });
			return;
		}
		const prev = lastOk.get(e.user);
		lastOk.set(e.user, e);
		if (!prev) return;
		const km = (Geodesic.WGS84.Inverse(prev.lat, prev.lon, e.lat, e.lon).s12 as number) / 1000; // see science-units-geodesy
		if (km > MIN_KM) out.push({ t: e.t, kind: "travel", key: e.user, value: km / Math.max((e.t - prev.t) / 60, 1 / 60) });
	});
	return out;
}

/** Alerts: value at or above the threshold, one per kind and key per hour. Score = value / threshold, for ranking. */
export function alerts(sig: Signal[], th: Record<Kind, number>) {
	const last = new Map<string, number>();
	return sig.filter((s) => {
		if (s.value < th[s.kind]) return false;
		const id = `${s.kind}:${s.key}`;
		if ((last.get(id) ?? -Infinity) > s.t - 60) return false;
		last.set(id, s.t);
		return true;
	}).map((s) => ({ ...s, score: s.value / th[s.kind] }));
}

/** Alert budget: the smallest integer threshold whose alerts per day on the tuning window stay within budget. */
export function tune(sig: Signal[], days: number): Record<Kind, number> {
	const th: Record<Kind, number> = { spray: 1, burst: 1, travel: SPEED_KMH };
	for (const kind of ["spray", "burst"] as const) {
		while (alerts(sig.filter((s) => s.kind === kind), th).length / days > BUDGET[kind]) th[kind]++;
	}
	return th;
}

const hash = (log: Login[]): string => createHash("sha256").update(JSON.stringify(log)).digest("hex").slice(0, 16);
function check(ok: boolean, what: string): void {
	if (!ok) {
		console.error(`FAILED: ${what}`);
		process.exit(1);
	}
}
/** Split guard: the tuning window must end before the sealed test window and hold none of its rows. */
const tunedOutsideTest = (fit: { to: number; hash: string }, test: { from: number; hash: string }): boolean => fit.to <= test.from && fit.hash !== test.hash;

const SEED = 2026;
const tuneLog = cleanWeek(0, SEED); // week 1: tuning
const holdout = cleanWeek(WEEK, SEED + 1); // week 2: clean, never used for tuning
const { log: test, attacks } = inject(cleanWeek(2 * WEEK, SEED + 2), 2 * WEEK, SEED + 3); // week 3: attacks
const sealed = { from: 2 * WEEK, hash: hash(test) };
console.log(`seed ${SEED}, events tune ${tuneLog.length}, holdout ${holdout.length}, test ${test.length} (sealed ${sealed.hash})`);

const onTest = process.argv.includes("--tune-on-test");
const fitLog = onTest ? test : tuneLog;
const fitRec = { to: onTest ? 3 * WEEK : WEEK, hash: hash(fitLog) };
if (!onTest) console.log(`control (c) tuning on the test week -> guard ${tunedOutsideTest({ to: 3 * WEEK, hash: sealed.hash }, sealed) ? "accepts (BUG)" : "rejects as intended"}`);
check(!tunedOutsideTest({ to: 3 * WEEK, hash: sealed.hash }, sealed), "control (c): the guard must reject a test-week tuning");
check(tunedOutsideTest(fitRec, sealed), "thresholds were tuned outside the sealed test week");
const th = tune(signals(fitLog), 7);
console.log(`thresholds: spray >= ${th.spray} accounts/IP/h, burst >= ${th.burst} failures/account/10 min, travel >= ${th.travel} km/h`);

const cleanRate = alerts(signals(holdout), th).length / 7;
console.log(`control (a) clean holdout week: ${cleanRate.toFixed(2)} alerts/day (budget 1)`);
check(cleanRate <= 1, "alerts per day on the clean holdout week within budget");

const found = alerts(signals(test), th);
const matches = (a: { t: number; kind: Kind; key: string }, k: Attack): boolean =>
	a.kind === k.kind && a.key === k.key && a.t >= k.start && a.t <= k.end + (k.kind === "travel" ? DAY : 60);
for (const kind of ["spray", "burst", "travel"] as const) {
	const mine = attacks.filter((k) => k.kind === kind);
	const delays = mine.map((k) => found.find((a) => matches(a, k))).map((a, i) => (a ? a.t - mine[i].start : NaN));
	const recall = delays.filter((d) => !Number.isNaN(d)).length / mine.length;
	console.log(`${kind.padEnd(6)} recall ${recall.toFixed(2)} (${mine.length} attacks), detection time min ${delays.join(", ")}`);
	check(recall === 1, `${kind}: every injected attack detected`);
}
const k = attacks.length;
const top = [...found].sort((a, b) => b.score - a.score).slice(0, k);
const pAtK = top.filter((a) => attacks.some((x) => matches(a, x))).length / k;
const falseAlerts = found.filter((a) => !attacks.some((x) => matches(a, x))).length;
console.log(`test week: ${found.length} alerts, ${falseAlerts} false, precision@${k} ${pAtK.toFixed(2)}`);
check(pAtK >= 0.75, "precision@k >= 0.75");
check(hash(test) === sealed.hash, "test week unchanged since it was sealed");
console.log("login-anomaly: OK");
```

## Output (bun 1.4.5, geographiclib-geodesic 2.2.0, seed 2026, executed 2026-12-17)

```text
seed 2026, events tune 664, holdout 636, test 798 (sealed 7dc5c18244de2962)
control (c) tuning on the test week -> guard rejects as intended
thresholds: spray >= 2 accounts/IP/h, burst >= 3 failures/account/10 min, travel >= 1000 km/h
control (a) clean holdout week: 0.00 alerts/day (budget 1)
spray  recall 1.00 (2 attacks), detection time min 0, 0
burst  recall 1.00 (3 attacks), detection time min 0, 0, 0
travel recall 1.00 (3 attacks), detection time min 0, 0, 0
test week: 13 alerts, 3 false, precision@8 0.88
login-anomaly: OK
```

`bun run login-anomaly.ts --tune-on-test` prints `FAILED: thresholds were tuned outside the sealed test week`, exit 1.

What the numbers say:
- Detection time 0 means within the same minute: the log has one-minute resolution, and the attacks here are loud.
- All 3 false alerts are `spray` on the shared office NAT `198.51.100.1`, where two users mistyped in the same hour. A threshold of 2, sitting at the edge of the budget, is fragile. Fixes, measured the same way: a per-IP baseline for known NAT addresses, or a ratio of failures to successes.
- Recall 1.00 on 8 synthetic attacks is a known-answer check of the wiring. It does not estimate performance on real attackers, who pace their attempts below the thresholds ([evaluation.md](../evaluation.md)).
