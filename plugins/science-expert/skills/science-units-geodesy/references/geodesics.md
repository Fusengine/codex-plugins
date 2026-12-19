# Geodesics on the ellipsoid

Verified: 2026-12-17 | Sources: https://www.movable-type.co.uk/scripts/latlong-vincenty.html (Vincenty accurate to 0.5 mm on the ellipsoid; haversine spherical accuracy about 0.3 %; inverse can fail for antipodal points beyond about 19 936 km; Geoscience Australia test case Flinders Peak to Buninyong 54 972.271 m), https://registry.npmjs.org/geographiclib-geodesic (2.2.0), executed in [templates/geodesy-script.md](templates/geodesy-script.md) and [templates/geodesy-stdlib.md](templates/geodesy-stdlib.md)

## Why this matters

The shortest path on the ellipsoid is a geodesic. A sphere is a model with its own error; whether that error matters is a number to measure on your points, not an assumption.

## Two problems

| Problem | Given | Returns | Library call (Bun) |
|---------|-------|---------|--------------------|
| Inverse | two points | distance `s12`, azimuths `azi1`, `azi2` | `Geodesic.WGS84.Inverse(lat1, lon1, lat2, lon2)` |
| Direct | point, azimuth, distance | end point `lat2`, `lon2` | `Geodesic.WGS84.Direct(lat1, lon1, azi1, s12)` |

Both exist in `geographiclib-geodesic` 2.2.0 (the types ship in the package, `types/geographiclib-geodesic.d.ts`). The result fields are optional in the types: cast with a runtime check, never `!`.

## Choosing the method

| Need | Method | Notes |
|------|--------|-------|
| Any production figure | Karney (geographiclib) | converges everywhere, including near-antipodal |
| Reference you can read in one page | Vincenty (templates) | fails near antipodal points; keep as an independent cross-check |
| Order-of-magnitude, short range | haversine | measure the error first |

Measured in the executed templates: on the 55 km Flinders Peak to Buninyong pair haversine is 0.085 % below the ellipsoidal value (54 925.5078 m against 54 972.2711 m). The error varies with latitude and bearing: re-measure on the real data and keep the number in the report; do not copy this one.

## Rules

- **Prove against a published case.** The Flinders Peak / Buninyong value (54 972.271 m, quoted to 1 mm) fixes the tolerance at 1 mm.
- **Round trip.** Direct from the inverse azimuth and distance must land on the second point; the residual is a regression test.
- **Two independent implementations.** Library plus own Vincenty (or reverse) agreeing within the tolerance is the cheapest defence against an input mix-up such as swapped latitude and longitude.
- **Area.** Polygon area on the ellipsoid uses the geographiclib `PolygonArea` class (present in the 2.2.0 types); test it on a shape with a known area (for instance a one-degree square at the equator against an independent computation) before trusting a polygon.
- **State the ellipsoid.** WGS 84: a = 6378137 m, 1/f = 298.257223563 (EPSG:7030, https://epsg.io/4326).
- **Azimuth conventions.** Degrees clockwise from north; `azi2` is the forward azimuth at the second point, not the back azimuth.

## Pitfalls

- Longitude wrap: points on either side of 180 deg need no special code in the library; own code must normalise.
- Zero-length and antipodal inputs are the edge cases to include in tests.
- A distance in a projected CRS is not a geodesic distance ([projections.md](projections.md)).

## Not verified

The polygon-area claim above names the class from the package types only; no area was computed in this skill. Run a test before use.
