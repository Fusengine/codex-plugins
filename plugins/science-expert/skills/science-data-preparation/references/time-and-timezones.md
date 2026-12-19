---
name: time-and-timezones
description: Parsing timestamps strictly, normalising to UTC, handling naive local times, daylight-saving gaps and overlaps, and measuring the time coverage of a dataset
when-to-use: Any column holding a date or an instant - orders, logins, log lines, sensor readings - before sorting, splitting by time or aggregating by day
keywords: timestamp, ISO 8601, UTC, offset, time zone, DST, zoneinfo, coverage
related: schema-and-types.md, loading.md, exploratory-profile.md
---

# Time and time zones

Verified: 2026-12-17 | Sources: https://docs.python.org/3.9/library/zoneinfo.html (new in 3.9, IANA database, `fold`); DST probe executed with python3 3.9.6 (output below); templates of this skill executed 2026-12-17. Time scales (UTC, TAI, leap seconds): [time-scales.md](../../science-units-geodesy/references/time-scales.md).

## Rules

1. **Store instants in UTC** (epoch seconds or ISO with `Z`), keep the original string and offset only when the local hour matters (opening hours, off-hours logins), and say which one each figure uses.
2. **Parse strictly.** One expected format, anchored; anything else is a drop reason (`bad_timestamp`), counted. A lenient parser can read `03/04/2026` as March or April depending on its locale guess, without a word.
3. **Check that the instant exists.** The templates rebuild the date and compare the parts: `2026-02-30` and hour `25` fail. JavaScript `Date.UTC` silently rolls them over; Python `datetime(...)` raises `ValueError`. Both behaviours are caught by the round-trip check.
4. **Naive timestamps need a stated zone**, from the export's documentation or its owner; never guess from the machine's zone. Report the assumption next to every daily figure.
5. **Sort and split by UTC instant**, then derive local calendar fields (hour, weekday) with the IANA zone of the user or site.

## Daylight-saving gaps and overlaps

A naive local time can name an instant that does not exist (spring gap) or two instants (autumn overlap). Python `zoneinfo` accepts both without error; detect them by round trip:

```text
gap 2026-03-29T02:30:00+01:00 -> round trip 2026-03-29T03:30:00+02:00
overlap fold 0 2026-10-25T02:30:00+02:00 2026-10-25T00:30:00+00:00
overlap fold 1 2026-10-25T02:30:00+01:00 2026-10-25T01:30:00+00:00
```

(python3 3.9.6, zone `Europe/Zurich`, executed 2026-12-17.) A local time whose UTC round trip changes is in a gap: drop it with reason `nonexistent_local_time` or shift it by a stated rule. A time inside an overlap is ambiguous: without the offset in the data, report the count and pick `fold=0` (first occurrence) or `fold=1` by a stated rule.

In Bun, `Intl.DateTimeFormat(..., { timeZone })` formats a UTC instant in a zone; converting a naive local time to UTC needs the zone's offset rules. Do that step in Python `zoneinfo` (tier 2) unless a verified npm library is used, and cross-check a few known transitions.

## Time coverage

Every profile states the first and last instant (UTC), the number of distinct days, and the gaps: days with zero rows where rows were expected. A model trained on January to June says nothing about December; the coverage line makes that visible ([exploratory-profile.md](exploratory-profile.md)).

| Check | Measure |
|-------|---------|
| Range | min and max UTC instant |
| Gaps | days (or hours) with no row, longest gap |
| Future or ancient values | rows after the export date or before the system existed |
| Clock skew | the same event logged by two sources with a constant offset |

## Durations and sessions

Subtract UTC instants only. A duration across a DST change computed on local times is off by an hour; across a leap second, UTC arithmetic in both runtimes ignores it (see [time-scales.md](../../science-units-geodesy/references/time-scales.md)).
