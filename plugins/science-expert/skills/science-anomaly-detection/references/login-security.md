---
name: login-security
description: Login and authentication anomaly features - failed-login bursts, password spraying, impossible travel by geodesic speed, off-hours against the user's own history, first-seen device/country/ASN, per-user baselines, cold start, privacy, and the boundary with security-expert
when-to-use: Detecting suspicious logins or account takeover patterns in an application's own authentication log
---

# Login Security Features

Verified: 2026-12-17 | Sources: detectors executed in [login-anomaly-ts.md](templates/login-anomaly-ts.md) on the seeded log of [login-log-ts.md](templates/login-log-ts.md) (bun 1.4.5, geographiclib-geodesic 2.2.0); documentation IP ranges RFC 5737 (https://www.rfc-editor.org/rfc/rfc5737); geodesic distance per [geodesics.md](../../science-units-geodesy/references/geodesics.md).

## The rule

**An anomaly score is not a security verdict.** A detector says "this is unusual for this user, IP or hour, measured against history". It does not say "this is an attack". Whether an account is compromised, whether to lock it, and what the incident was are decisions for `security-expert` and the people running the app. Write alerts as evidence: what was observed, the baseline, the score, and the threshold with its expected false alarms per day.

## Feature catalogue

| Pattern | Feature (per event, trailing window) | Key | Typical false alarms |
|---------|--------------------------------------|-----|----------------------|
| Brute force | failed logins in 10 min | account | forgotten password after a reset, scripted clients with stale credentials |
| Password spraying | distinct accounts with a failure in 60 min | source IP | shared NAT, VPN exits, campus or office egress (all 3 false alerts in the template) |
| Credential stuffing | failures across many accounts with many distinct passwords and a low success ratio | source IP or ASN | same as spraying |
| Impossible travel | geodesic distance / elapsed time between consecutive successful logins | user | IP geolocation error, VPNs, mobile carrier gateways |
| Off-hours | hour of the login against this user's own hour histogram | user | travel, on-call staff |
| New context | first-seen country, device fingerprint or ASN for this user | user | new phone, travel |
| Success after failures | success following a burst of failures | account | the real user typing slowly |

Impossible travel in the template uses a speed above 1000 km/h (faster than an airliner). Hops under 500 km are ignored, because IP geolocation is often off by hundreds of kilometres. Both values are physical assumptions, stated in the code, not tuned. Distances come from `Geodesic.WGS84.Inverse` (geographiclib-geodesic 2.2.0). The haversine shortcut has its own error, measured in science-units-geodesy. Where IP-to-location data comes from is the user's choice: their own database or provider. This skill neither ships nor fetches one.

## Per-user baselines and cold start

- Baselines per user (hours, countries, devices) catch contextual anomalies that a global threshold misses. They need history: a new user has none.
- Cold start: for the first N logins (say 10, or 14 days), suppress "new context" alerts, or score against the population of similar users, and say so in the alert.
- Store the history window and its end date with the model. A baseline that keeps learning absorbs a slow takeover, so freeze it, or learn only from logins with no alert.

## Thresholds and evaluation

Counting features get their thresholds from an alert budget on clean history ([alert-budget.md](alert-budget.md)). Evaluate with injected attacks of each kind, reporting per-attack recall, detection time, precision@k and alerts per day on a clean week ([evaluation.md](evaluation.md)). Make the injected attacks harder over time: slow spraying (one try per account per hour), and travel to a nearby country. A detector that only catches loud attacks has been tested on loud attacks.

## Privacy

Login logs are personal data. Keep the analysis local. Show aggregates and pseudonymised identifiers in reports (keyed hash of user and IP, method in science-data-preparation). Never commit a raw export. Every example in this skill uses fictional users and RFC 5737 addresses.

## Hand-offs

| Need | Owner |
|------|-------|
| Incident verdict, account lockout policy, forensic timeline | `security-expert` |
| Alert rule in Prometheus/Loki/SIEM and its routing | `$devops-expert:devops-observability` (hand it expression, threshold, expected alerts/day) |
| Scoring code inside the app (TS, Go, PHP...) | the app's language expert via the lead, with this skill's reference implementation and test vectors for a differential test |
