# Map projections

Verified: 2026-12-17 | Sources: https://en.wikipedia.org/wiki/Universal_Transverse_Mercator_coordinate_system (60 zones of 6 degrees of longitude, 84 N to 80 S, a zone and hemisphere are part of the coordinate), https://epsg.io/32755 (EPSG:32755, UTM 55S), executed round trip in [templates/geodesy-script.md](templates/geodesy-script.md)

## Why this matters

A projection flattens an ellipsoid and must distort something. Choosing the property that is preserved for the question at hand, and measuring the distortion, keeps planar formulas honest.

## Choosing

| Need | Preserve | Typical choice |
|------|----------|----------------|
| Local distances, small area (survey, site plan) | scale nearly constant | UTM zone or a national grid |
| Angles and directions (navigation charts) | conformality | transverse or oblique Mercator, Lambert conformal conic |
| Areas (statistics, land cover) | equal area | an equal-area projection for the region |
| Any distance or area across a large extent | nothing planar works | do not project: use geodesics on the ellipsoid ([geodesics.md](geodesics.md)) |

## Rules

- **Do not compute long distances on a projection.** Planar distance in a projected CRS is exact only along special lines; for a figure that matters, use the ellipsoidal inverse problem.
- **A UTM coordinate is incomplete without zone and hemisphere.** EPSG:32755 is zone 55 south; the same easting/northing in zone 56 is another place.
- **Stay in-zone.** UTM covers 84 N to 80 S; near and beyond that, and across a zone boundary, scale and grid-convergence corrections grow: pick a zone covering the whole area or compute geodesically.
- **Web Mercator (EPSG:3857) is for display.** It inflates area away from the equator; never use it for area or distance results.
- **Measure the distortion.** Compute a planar distance between two points in the chosen projection and compare it with the geodesic distance; report the ratio. Accept the projection only if that ratio meets the spec tolerance.

## Procedure

1. State the question (distance, area, angle, display).
2. Pick the projection by the table; write its EPSG code or proj string.
3. Project, compute, project back if needed; round-trip test.
4. Compare with the ellipsoidal result at two or three sample points and report the discrepancy.

## Not verified

Scale factors and convergence formulas of specific projections were not re-derived here; use the library, and test against a published point of the authority.
