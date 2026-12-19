# Coordinate reference systems and datums

Verified: 2026-12-17 | Sources: https://epsg.io/4326 (EPSG:4326: ellipsoidal 2D, axes latitude then longitude, spheroid 6378137 m / 1/f 298.257223563 = EPSG:7030, datum is the WGS 84 ensemble), https://epsg.io/32755 (UTM zone 55S, metres, axes easting then northing, 144 deg E to 150 deg E), https://github.com/proj4js/proj4js (README "Axis order"), https://epsg.org/home.html

## Why this matters

A coordinate is meaningless without its CRS. Mixing two datums shifts a point by metres to hundreds of metres; swapping latitude and longitude puts it in another hemisphere and often passes every range check.

## What a CRS fixes

| Part | Example | Failure if omitted |
|------|---------|--------------------|
| Datum / ellipsoid | WGS 84: a = 6378137 m, 1/f = 298.257223563 | metre-level offsets between datums |
| Coordinate system and axis order | EPSG:4326 = latitude, longitude (degrees) | swapped coordinates |
| Unit | degree, metre, US survey foot | scale errors |
| Projection (projected CRS only) | UTM zone 55S = EPSG:32755 | wrong grid |

## Rules

- **Always carry the EPSG code** (or a full definition string) next to the numbers, in the variable name or a field.
- **Axis order.** The EPSG definition of EPSG:4326 lists latitude first. proj4js uses `[x, y]` for projected systems and `[longitude, latitude]` for geographic ones by default and has an `enforceAxis` argument to follow the definition's order (proj4js README). geographiclib-geodesic functions take (lat, lon). Write the order in a comment at every call and test with a point where lat and lon differ in sign and magnitude.
- **Datum shifts are approximations of a model.** The EPSG:4326 datum is an ensemble of WGS 84 realizations (epsg.io lists it as "World Geodetic System 1984 ensemble"), so it hides small differences between them; a high-accuracy shift between two named realizations needs a grid or a time-dependent transformation from the PROJ database (uv tier) or the national agency, and the report states the transformation used.
- **Do not hand-roll a datum shift** with a remembered 3- or 7-parameter set; take the parameters from the authority (EPSG registry, national mapping agency) and cite them with the date.
- **Heights.** Ellipsoidal height and height above a geoid are different quantities; never add them.

## Procedure

1. Identify the source CRS from the data's documentation, not from the value range.
2. Choose the working CRS for the computation (geographic for geodesics, a local projected one for planar geometry).
3. Transform once at the boundaries; keep the working CRS inside.
4. Round-trip test every transformation (forward then inverse) and report the residual; the template [geodesy-script.md](templates/geodesy-script.md) does it for UTM 55S.

## Not verified

Accuracy figures of specific datum transformations, and PROJ behaviour: they need the PROJ database (uv tier, [uv-tier.md](uv-tier.md)) or the authority's documentation.
