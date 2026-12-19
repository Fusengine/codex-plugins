# Template: pyproj and Pint with uv (optional tier)

Verified: 2026-12-17 | Sources: https://docs.astral.sh/uv/guides/scripts/, https://peps.python.org/pep-0723/, https://pyproj4.github.io/pyproj/stable/api/geod.html, https://pint.readthedocs.io/en/stable/

**Not executed: requires uv.** uv is not installed on the reference machine and this plugin never installs it. The syntax was checked with `python3 -m py_compile` only (imports were not resolved). Run it only where `command -v uv` succeeds:

```bash
uv run geodesy_pyproj.py
```

The block is fenced as `python uv-only` so no tool treats it as an executed template.

```python uv-only
# /// script
# requires-python = ">=3.12"
# dependencies = ["pyproj==3.8.0", "pint==0.26.2"]
#
# [tool.uv]
# exclude-newer = "2026-12-17T00:00:00Z"
# ///
"""pyproj geodesic and transformation proven against a published case; Pint conversion."""
from pint import UnitRegistry
from pyproj import Geod, Transformer


def dms(d: float, m: float, s: float, negative: bool) -> float:
    """Degrees, minutes, seconds to signed decimal degrees."""
    return (-1 if negative else 1) * (d + m / 60 + s / 3600)


lat1, lon1 = dms(37, 57, 3.7203, True), dms(144, 25, 29.5244, False)
lat2, lon2 = dms(37, 39, 10.1561, True), dms(143, 55, 35.3839, False)
PUBLISHED_M = 54972.271  # Geoscience Australia, via movable-type.co.uk/scripts/latlong-vincenty.html

geod = Geod(ellps="WGS84")
_az12, _az21, dist = geod.inv(lon1, lat1, lon2, lat2)  # pyproj order: lon, lat

to_utm = Transformer.from_crs("EPSG:4326", "EPSG:32755", always_xy=True)  # x=lon, y=lat
back = Transformer.from_crs("EPSG:32755", "EPSG:4326", always_xy=True)
e, n = to_utm.transform(lon1, lat1)
lon_b, lat_b = back.transform(e, n)

ureg = UnitRegistry()
miles = (dist * ureg.meter).to(ureg.mile)

print(f"pyproj {dist:.4f} m (published {PUBLISHED_M} m) = {miles.magnitude:.6f} mi")
print(f"UTM 55S {e:.3f} E {n:.3f} N, round trip {max(abs(lon_b - lon1), abs(lat_b - lat1)):.2e} deg")
ok = abs(dist - PUBLISHED_M) < 0.001 and max(abs(lon_b - lon1), abs(lat_b - lat1)) < 1e-9
print("PASS" if ok else "FAIL")
raise SystemExit(0 if ok else 1)
```

## Notes

- Expected values to compare with the Bun and stdlib templates: 54 972.271 m within 1 mm.
- `always_xy=True` makes the transformer take longitude then latitude; without it the EPSG:4326 axis order (latitude, longitude) applies.
- Report `pyproj.__version__` and the PROJ version string (`pyproj.proj_version_str`) with every result.
