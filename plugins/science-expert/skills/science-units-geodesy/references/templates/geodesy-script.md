# Template: geodesy script (Bun + TypeScript)

Verified: 2026-12-17 | Sources: https://www.movable-type.co.uk/scripts/latlong-vincenty.html (test case from Geoscience Australia), https://registry.npmjs.org/geographiclib-geodesic (2.2.0), https://registry.npmjs.org/proj4 (2.23.0)

Runtime: `bun add geographiclib-geodesic@2.2.0 proj4@2.23.0` in the scratch folder, then `bun run geodesy.ts`. Executed 2026-12-17 on bun 1.4.5 (output below).

What it proves: the library result equals a published geodesic test value, an independent Vincenty implementation agrees, the spherical shortcut error is measured (not assumed), the direct problem inverts the inverse problem, and a projection round-trips.

```ts
// geodesy.ts: geodesic distance proven against a published test case
import { Geodesic } from "geographiclib-geodesic";
import proj4 from "proj4";

const dms = (d: number, m: number, s: number, neg: boolean): number =>
	(neg ? -1 : 1) * (d + m / 60 + s / 3600);

// Flinders Peak -> Buninyong, WGS 84. Published s = 54 972.271 m (Geoscience Australia).
const p1 = { lat: dms(37, 57, 3.7203, true), lon: dms(144, 25, 29.5244, false) };
const p2 = { lat: dms(37, 39, 10.1561, true), lon: dms(143, 55, 35.3839, false) };
const PUBLISHED_M = 54972.271;

const a = 6378137;
const f = 1 / 298.257223563;
const rad = Math.PI / 180;

/** Vincenty inverse formula on WGS 84; returns metres. Fails near antipodal points. */
function vincenty(lat1: number, lon1: number, lat2: number, lon2: number): number {
	const b = (1 - f) * a;
	const L = (lon2 - lon1) * rad;
	const U1 = Math.atan((1 - f) * Math.tan(lat1 * rad));
	const U2 = Math.atan((1 - f) * Math.tan(lat2 * rad));
	const [sU1, cU1, sU2, cU2] = [Math.sin(U1), Math.cos(U1), Math.sin(U2), Math.cos(U2)];
	let lambda = L;
	let sSig = 0, cSig = 0, sig = 0, cos2a = 0, c2sm = 0;
	for (let i = 0; i < 200; i++) {
		const sL = Math.sin(lambda), cL = Math.cos(lambda);
		sSig = Math.hypot(cU2 * sL, cU1 * sU2 - sU1 * cU2 * cL);
		if (sSig === 0) return 0;
		cSig = sU1 * sU2 + cU1 * cU2 * cL;
		sig = Math.atan2(sSig, cSig);
		const sAlpha = (cU1 * cU2 * sL) / sSig;
		cos2a = 1 - sAlpha * sAlpha;
		c2sm = cos2a !== 0 ? cSig - (2 * sU1 * sU2) / cos2a : 0;
		const C = (f / 16) * cos2a * (4 + f * (4 - 3 * cos2a));
		const next = L + (1 - C) * f * sAlpha * (sig + C * sSig * (c2sm + C * cSig * (-1 + 2 * c2sm * c2sm)));
		const done = Math.abs(next - lambda) < 1e-12;
		lambda = next;
		if (done) break;
	}
	const u2 = (cos2a * (a * a - b * b)) / (b * b);
	const A = 1 + (u2 / 16384) * (4096 + u2 * (-768 + u2 * (320 - 175 * u2)));
	const B = (u2 / 1024) * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
	const dSig = B * sSig * (c2sm + (B / 4) * (cSig * (-1 + 2 * c2sm * c2sm) -
		(B / 6) * c2sm * (-3 + 4 * sSig * sSig) * (-3 + 4 * c2sm * c2sm)));
	return b * A * (sig - dSig);
}

/** Great-circle distance on a sphere of mean radius 6 371 008.8 m (the shortcut to measure, not trust). */
function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
	const h = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
		Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
	return 2 * 6371008.8 * Math.asin(Math.sqrt(h));
}

const inv = Geodesic.WGS84.Inverse(p1.lat, p1.lon, p2.lat, p2.lon);
const karney = inv.s12 as number;
const own = vincenty(p1.lat, p1.lon, p2.lat, p2.lon);
const sphere = haversine(p1.lat, p1.lon, p2.lat, p2.lon);
const dir = Geodesic.WGS84.Direct(p1.lat, p1.lon, inv.azi1 as number, karney);
const back = Geodesic.WGS84.Inverse(dir.lat2 as number, dir.lon2 as number, p2.lat, p2.lon).s12 as number;

console.log(`geographiclib  ${karney.toFixed(4)} m   (published ${PUBLISHED_M} m)`);
console.log(`own Vincenty   ${own.toFixed(4)} m`);
console.log(`haversine      ${sphere.toFixed(4)} m   (error ${(((sphere - karney) / karney) * 100).toFixed(3)} %)`);
console.log(`direct->inverse residual ${back.toExponential(2)} m`);

// Projection round trip: WGS 84 lon/lat -> UTM zone 55 south -> lon/lat
const utm = "+proj=utm +zone=55 +south +datum=WGS84 +units=m +no_defs";
const xy = proj4("EPSG:4326", utm, [p1.lon, p1.lat]);
const ll = proj4(utm, "EPSG:4326", xy);
const dLon = Math.abs(ll[0] - p1.lon), dLat = Math.abs(ll[1] - p1.lat);
console.log(`UTM 55S ${xy[0].toFixed(3)} E ${xy[1].toFixed(3)} N, round trip ${Math.max(dLon, dLat).toExponential(2)} deg`);

const checks: [string, boolean][] = [
	["geographiclib matches published value within 1 mm", Math.abs(karney - PUBLISHED_M) < 0.001],
	["own Vincenty matches geographiclib within 1 mm", Math.abs(own - karney) < 0.001],
	["direct problem inverts inverse problem within 1 micron", back < 1e-6],
	["projection round trip within 1e-9 degree", Math.max(dLon, dLat) < 1e-9],
];
for (const [name, ok] of checks) console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
if (checks.some(([, ok]) => !ok)) process.exit(1);
```

## Executed output (bun 1.4.5, 2026-12-17)

```text
geographiclib  54972.2711 m   (published 54972.271 m)
own Vincenty   54972.2711 m
haversine      54925.5078 m   (error -0.085 %)
direct->inverse residual 0.00e+0 m
UTM 55S 273741.297 E 5796489.777 N, round trip 0.00e+0 deg
PASS  geographiclib matches published value within 1 mm
PASS  own Vincenty matches geographiclib within 1 mm
PASS  direct problem inverts inverse problem within 1 micron
PASS  projection round trip within 1e-9 degree
```

## Notes

- The published value is quoted to 1 mm; the check tolerance is therefore 1 mm, not tighter.
- Vincenty can fail near antipodal points (distances above about 19 936 km): use geographiclib there.
- The haversine line exists to measure the shortcut on your own points; see `../geodesics.md`.
- `proj4` has no bundled types: if the compiler reports implicit any, add `declare module "proj4";` in a `.d.ts` file.
