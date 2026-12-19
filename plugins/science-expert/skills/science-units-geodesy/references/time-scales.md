# Time scales and time zones

Verified: 2026-12-17 | Sources: https://datacenter.iers.org/data/latestVersion/bulletinC.txt (Bulletin C 72, Paris, 6 July 2026: no leap second at the end of December 2026; UTC-TAI = -37 s from 2017 January 1 until further notice; leap seconds may be introduced at the end of June or December), https://docs.python.org/3.9/library/zoneinfo.html (zoneinfo new in 3.9, system tz data, falls back to the `tzdata` package), executed in [templates/time-check.md](templates/time-check.md)

## Why this matters

Time bugs are rare, hard to reproduce and expensive: a missing local hour, an hour that happens twice, a leap second that makes a day 86 401 s long. Most are avoided by one convention: store instants in UTC and apply a zone only when displaying.

## Scales

| Scale | Property | Use |
|-------|----------|-----|
| UTC | civil time, has leap seconds | storage and interchange |
| TAI | continuous atomic time, no leap seconds | measuring intervals across leap seconds |
| Local time | UTC plus a zone rule that changes (DST, law) | display only |

TAI - UTC = 37 s since 2017-01-01 (Bulletin C 72). The value changes only when IERS announces a leap second: read the latest Bulletin C and state its number and date in the result. The template refuses instants before 2017.

## Rules

- **Store UTC, display local.** Keep the IANA zone name (`America/New_York`), never a fixed offset, when the future local time matters (a meeting next year follows the future rules).
- **Gaps and overlaps.** On the day clocks go forward a wall time does not exist; on the day they go back one occurs twice. The template detects both (2026-03-08 02:30 and 2026-11-01 01:30 in New York, with the tz data of the machine). Decide the policy (reject, first, second) in the spec.
- **Report the tz database version.** Rules are data and change by law; the same code gives different answers with a different database.
- **Leap seconds.** Python `datetime` has no second 60. When a computation spans a leap second, convert to TAI or to a continuous count of seconds and convert back at the edge.
- **Durations are not calendar differences.** "24 hours later" and "tomorrow at the same time" differ across a DST change: use the right one and test across a change date.
- **Do not hard-code the 37.** Put it in a named constant with its source, so the day it changes the fix is one line.

## Procedure

1. Write the spec: what is stored, what is displayed, the zone policy for gaps and overlaps.
2. Implement with `zoneinfo` (route B). Route A has no verified tz library in this skill.
3. Test across the next and the previous DST change and a year boundary.
4. Report tz database source and the Bulletin C number used.

## Not verified

GPS time, UT1 and Julian dates were not exercised; astropy-class tools are not verified here.
