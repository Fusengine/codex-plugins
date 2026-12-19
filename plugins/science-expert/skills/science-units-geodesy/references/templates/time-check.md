# Template: time scales and time zones with the Python standard library

Verified: 2026-12-17 | Sources: https://datacenter.iers.org/data/latestVersion/bulletinC.txt (Bulletin C 72, 6 July 2026: no leap second at the end of December 2026; UTC-TAI = -37 s from 2017-01-01 until further notice), https://docs.python.org/3.9/library/zoneinfo.html

Runtime: `python3 -I time_check.py`, Python 3.9+ (`zoneinfo` is new in 3.9 and reads the system tz database, falling back to the `tzdata` package). Executed 2026-12-17 on Python 3.9.6 (output below).

What it proves: a local time is converted through UTC, a daylight-saving gap and overlap are detected, and TAI is derived from UTC with the sourced offset. The 37 s offset is valid from 2017-01-01 only until a new leap second is announced: re-read Bulletin C before relying on it.

```python
"""Time zone and TAI checks. Time stored in UTC; zone applied only for display."""
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

NY = ZoneInfo("America/New_York")
UTC = timezone.utc
TAI_MINUS_UTC_S = 37  # IERS Bulletin C 72, valid from 2017-01-01 until further notice


def to_utc(local: datetime) -> datetime:
    """Convert an aware local datetime to UTC."""
    return local.astimezone(UTC)


def is_ambiguous(naive: datetime, zone: ZoneInfo) -> bool:
    """True when the wall-clock time occurs twice (clocks go back)."""
    return naive.replace(tzinfo=zone, fold=0).utcoffset() != naive.replace(tzinfo=zone, fold=1).utcoffset()


def is_missing(naive: datetime, zone: ZoneInfo) -> bool:
    """True when the wall-clock time never occurs (clocks go forward)."""
    t = naive.replace(tzinfo=zone)
    return t.astimezone(UTC).astimezone(zone).replace(tzinfo=None) != naive


def tai(utc: datetime) -> datetime:
    """UTC to TAI for instants on or after 2017-01-01 (naive result, TAI scale)."""
    if utc < datetime(2017, 1, 1, tzinfo=UTC):
        raise ValueError("offset below is valid from 2017-01-01 only")
    return (utc + timedelta(seconds=TAI_MINUS_UTC_S)).replace(tzinfo=None)


checks = []
# Winter: New York is UTC-5; summer: UTC-4
w = to_utc(datetime(2026, 1, 15, 12, 0, tzinfo=NY))
s = to_utc(datetime(2026, 7, 15, 12, 0, tzinfo=NY))
checks.append(("winter noon NY = 17:00 UTC", w.hour == 17))
checks.append(("summer noon NY = 16:00 UTC", s.hour == 16))
# 2026 US clocks go forward on 8 March at 02:00 and back on 1 November at 02:00
checks.append(("2026-03-08 02:30 NY does not exist", is_missing(datetime(2026, 3, 8, 2, 30), NY)))
checks.append(("2026-11-01 01:30 NY occurs twice", is_ambiguous(datetime(2026, 11, 1, 1, 30), NY)))
checks.append(("2026-06-01 12:00 NY is ordinary", not is_missing(datetime(2026, 6, 1, 12, 0), NY)
              and not is_ambiguous(datetime(2026, 6, 1, 12, 0), NY)))
t = tai(datetime(2026, 12, 17, 0, 0, 0, tzinfo=UTC))
checks.append(("TAI = UTC + 37 s", t == datetime(2026, 12, 17, 0, 0, 37)))
for name, ok in checks:
    print("PASS" if ok else "FAIL", name)
raise SystemExit(0 if all(ok for _, ok in checks) else 1)
```

## Executed output (Python 3.9.6, 2026-12-17)

```text
PASS winter noon NY = 17:00 UTC
PASS summer noon NY = 16:00 UTC
PASS 2026-03-08 02:30 NY does not exist
PASS 2026-11-01 01:30 NY occurs twice
PASS 2026-06-01 12:00 NY is ordinary
PASS TAI = UTC + 37 s
```

## Notes

- Python `datetime` cannot represent a leap second (second 60): store instants as UTC, and use a TAI or POSIX-seconds representation when leap seconds matter.
- The dates of the 2026 daylight-saving changes are rules of the tz database at the version installed on the machine: report that version with the result.
