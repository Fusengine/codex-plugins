# Template: geodesy with the Python standard library only

Verified: 2026-12-17 | Sources: https://www.movable-type.co.uk/scripts/latlong-vincenty.html (Geoscience Australia test case), https://docs.python.org/3.9/library/math.html

Runtime: `python3 -I geodesy_stdlib.py`, no package, valid on Python 3.9. Executed 2026-12-17 on Python 3.9.6 (output below). Use it when Bun is absent or the reference must be Python; the Bun template `geodesy-script.md` is the first choice.

```python
"""Vincenty inverse and haversine on WGS 84, proven against a published value."""
import math

A = 6378137.0
F = 1 / 298.257223563
B = (1 - F) * A
PUBLISHED_M = 54972.271  # Flinders Peak -> Buninyong, Geoscience Australia


def dms(d: float, m: float, s: float, negative: bool) -> float:
    """Degrees, minutes, seconds to signed decimal degrees."""
    return (-1 if negative else 1) * (d + m / 60 + s / 3600)


def vincenty(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Geodesic distance in metres. Raises ValueError when the iteration does not converge."""
    L = math.radians(lon2 - lon1)
    u1 = math.atan((1 - F) * math.tan(math.radians(lat1)))
    u2 = math.atan((1 - F) * math.tan(math.radians(lat2)))
    su1, cu1, su2, cu2 = math.sin(u1), math.cos(u1), math.sin(u2), math.cos(u2)
    lam = L
    for _ in range(200):
        sl, cl = math.sin(lam), math.cos(lam)
        ss = math.hypot(cu2 * sl, cu1 * su2 - su1 * cu2 * cl)
        if ss == 0:
            return 0.0
        cs = su1 * su2 + cu1 * cu2 * cl
        sig = math.atan2(ss, cs)
        sa = cu1 * cu2 * sl / ss
        c2a = 1 - sa * sa
        c2sm = cs - 2 * su1 * su2 / c2a if c2a != 0 else 0.0
        c = F / 16 * c2a * (4 + F * (4 - 3 * c2a))
        nxt = L + (1 - c) * F * sa * (sig + c * ss * (c2sm + c * cs * (-1 + 2 * c2sm ** 2)))
        if abs(nxt - lam) < 1e-12:
            lam = nxt
            break
        lam = nxt
    else:
        raise ValueError("no convergence: near-antipodal points, use a Karney implementation")
    uu = c2a * (A * A - B * B) / (B * B)
    big_a = 1 + uu / 16384 * (4096 + uu * (-768 + uu * (320 - 175 * uu)))
    big_b = uu / 1024 * (256 + uu * (-128 + uu * (74 - 47 * uu)))
    dsig = big_b * ss * (c2sm + big_b / 4 * (cs * (-1 + 2 * c2sm ** 2)
          - big_b / 6 * c2sm * (-3 + 4 * ss ** 2) * (-3 + 4 * c2sm ** 2)))
    return B * big_a * (sig - dsig)


def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance in metres on a sphere of radius 6 371 008.8 m."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    h = (math.sin((p2 - p1) / 2) ** 2
         + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lon2 - lon1) / 2) ** 2)
    return 2 * 6371008.8 * math.asin(math.sqrt(h))


p1 = (dms(37, 57, 3.7203, True), dms(144, 25, 29.5244, False))
p2 = (dms(37, 39, 10.1561, True), dms(143, 55, 35.3839, False))
exact = vincenty(*p1, *p2)
sphere = haversine(*p1, *p2)
print(f"vincenty  {exact:.4f} m (published {PUBLISHED_M} m)")
print(f"haversine {sphere:.4f} m (error {(sphere - exact) / exact * 100:.3f} %)")
ok = abs(exact - PUBLISHED_M) < 0.001
print("PASS" if ok else "FAIL", "matches the published value within 1 mm")
raise SystemExit(0 if ok else 1)
```

## Executed output (Python 3.9.6, 2026-12-17)

```text
vincenty  54972.2711 m (published 54972.271 m)
haversine 54925.5078 m (error -0.085 %)
PASS matches the published value within 1 mm
```

## Notes

- Python 3.9 has `math.dist` but no geodesic function: the formula above is the standard Vincenty iteration, proven by the published value, not trusted.
- Python prints floats in shortest round-trip form; when exchanging reference data with another language, send the string or the hex form (`float.hex()`), see `science-differential-testing`.
