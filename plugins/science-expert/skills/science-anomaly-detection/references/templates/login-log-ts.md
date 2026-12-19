---
name: login-log-ts
description: Seeded synthetic login log in Bun + TypeScript - fictional users, RFC 5737 documentation IPs, typos, a shared office NAT, legitimate trips, and injected password spraying, brute-force bursts and impossible travel with ground truth
keywords: synthetic data, login log, password spraying, brute force, impossible travel, ground truth, RFC 5737
---

# Template: Synthetic Login Log (Bun + TypeScript)

This is the data side of [login-anomaly-ts.md](login-anomaly-ts.md): save it as `login-log.ts` next to `login-anomaly.ts`. Every user is fictional. Every IP sits in the documentation ranges of RFC 5737 (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, https://www.rfc-editor.org/rfc/rfc5737). The coordinates are city centres, not people. Time is in minutes since a Monday 00:00 UTC.

The clean weeks hold the usual sources of false alarms: typos before a success, ten users behind one office NAT address, and two legitimate train trips. Detectors must stay quiet on these. The injected attacks come with their ground truth (`Attack`), so recall and detection time can be measured. Never replace this with a real user export in a repository (see [login-security.md](../login-security.md)).

```ts
// login-log.ts
// Seeded synthetic login log: fictional users, documentation-range IPs (RFC 5737), minutes since a Monday 00:00 UTC.
export type Login = { t: number; user: string; ip: string; lat: number; lon: number; ok: boolean };
export type Attack = { kind: "spray" | "burst" | "travel"; key: string; start: number; end: number };
export const DAY = 1440;
export const WEEK = 7 * DAY;
const CITIES = [[48.857, 2.352], [45.764, 4.836], [46.204, 6.143], [50.85, 4.352], [43.296, 5.37]]; // home cities
const FAR = [35.68, 139.69]; // about 9,700 km from the home cities

/** Seeded PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** One clean week starting at `from`: 40 users, 1-3 sessions a day, typos, a shared office IP, two legitimate trips. */
export function cleanWeek(from: number, seed: number): Login[] {
	const r = mulberry32(seed);
	const out: Login[] = [];
	for (let u = 1; u <= 40; u++) {
		const user = `user${String(u).padStart(2, "0")}`;
		const [lat, lon] = CITIES[u % CITIES.length];
		const ip = u <= 10 ? "198.51.100.1" : `198.51.100.${u + 10}`; // users 1-10 share an office NAT address
		for (let d = 0; d < 7; d++) {
			for (let s = 0, n = 1 + Math.floor(r() * 3); s < n; s++) {
				const t = from + d * DAY + 420 + Math.floor(r() * 780); // 07:00-20:00
				for (let k = 0, typos = r() < 0.1 ? 1 + Math.floor(r() * 2) : 0; k < typos; k++) out.push({ t: t - typos + k, user, ip, lat, lon, ok: false });
				out.push({ t, user, ip, lat, lon, ok: true });
			}
		}
	}
	for (const [u, d] of [[12, 2], [27, 4]]) { // trips by train: home city to the next one, next morning
		const user = `user${u}`;
		const [lat, lon] = CITIES[(u + 1) % CITIES.length];
		out.push({ t: from + d * DAY + 1440 + 300, user, ip: `192.0.2.${u}`, lat, lon, ok: true });
	}
	return out.sort((a, b) => a.t - b.t);
}

/** Inject 2 spraying campaigns, 3 brute-force bursts and 3 impossible-travel logins into a week. */
export function inject(week: Login[], from: number, seed: number): { log: Login[]; attacks: Attack[] } {
	const r = mulberry32(seed);
	const log = [...week];
	const attacks: Attack[] = [];
	for (const [day, host] of [[1, 7], [4, 9]]) { // spraying: one IP, one try on each of 25 accounts, 40 s apart
		const ip = `203.0.113.${host}`;
		const start = from + day * DAY + 120 + Math.floor(r() * 600);
		for (let a = 0; a < 25; a++) log.push({ t: start + Math.floor((a * 40) / 60), user: `user${String(a + 11).padStart(2, "0")}`, ip, lat: FAR[0], lon: FAR[1], ok: false });
		attacks.push({ kind: "spray", key: ip, start, end: start + 17 });
	}
	for (const [day, u] of [[0, 15], [3, 33], [5, 8]]) { // brute force: 40 failures on one account within 8 minutes
		const user = `user${String(u).padStart(2, "0")}`;
		const start = from + day * DAY + 60 + Math.floor(r() * 1200);
		for (let k = 0; k < 40; k++) log.push({ t: start + Math.floor(k / 5), user, ip: `203.0.113.${50 + u}`, lat: FAR[0], lon: FAR[1], ok: false });
		attacks.push({ kind: "burst", key: user, start, end: start + 8 });
	}
	for (const [day, u] of [[2, 21], [5, 36], [6, 4]]) { // stolen password: success from far away, 90 min after a home login
		const user = `user${String(u).padStart(2, "0")}`;
		const [lat, lon] = CITIES[u % CITIES.length];
		const home = from + day * DAY + 480 + Math.floor(r() * 300);
		log.push({ t: home, user, ip: "198.51.100.200", lat, lon, ok: true });
		log.push({ t: home + 90, user, ip: `192.0.2.${100 + u}`, lat: FAR[0], lon: FAR[1], ok: true });
		attacks.push({ kind: "travel", key: user, start: home + 90, end: home + 90 });
	}
	return { log: log.sort((a, b) => a.t - b.t), attacks };
}
```

Measured with seed 2026 (bun 1.4.5, 2026-12-17, through `login-anomaly.ts`): 664 events in the tuning week, 636 in the clean holdout and 798 in the attacked test week. The test week holds 8 attacks: 2 spraying campaigns, 3 bursts and 3 impossible-travel logins.
