---
name: alert-budget
description: Choosing detector thresholds from a target number of alerts per day on clean history, splitting the budget between detectors, checking it on a separate clean week, and handing the rule spec to the alerting owner
when-to-use: Setting or reviewing any anomaly threshold that will page or notify someone
---

# Alert Budget

Verified: 2026-12-17 | Sources: method executed in [login-anomaly-ts.md](templates/login-anomaly-ts.md) and [robust-detector-ts.md](templates/robust-detector-ts.md) (bun 1.4.5, 2026-12-17).

## Why a budget

A textbook threshold (|M| > 3.5, 3 sd) says nothing about how many times a day it fires on your data. Real logs are bursty and dependent, not normal. A detector that pages 40 times a day gets muted, and then it detects nothing. So start from the cost: how many alerts per day can someone actually read? Then choose the threshold that meets that number on clean history.

## Procedure

1. **Budget:** a number of alerts per day for the whole system (the template uses 1). Split it between detectors (spray 0.4, burst 0.4, travel 0.2).
2. **Tuning window:** clean history strictly before anything you evaluate on. "Clean" means inspected: look at its top-scored events first ([methods.md](methods.md), outlier vs novelty).
3. **Threshold:** the least strict value whose alerts per day on the tuning window stay within that detector's share. The template increments an integer threshold until the count fits. For a continuous score, take the corresponding quantile of the clean scores.
4. **Check on another clean window** (control a). Use a holdout week never used for tuning: its alerts per day must stay within the budget. A threshold that just meets the budget on the tuning week often exceeds it on the next one.
5. **Then and only then** score the sealed test window with the injected or labelled attacks ([evaluation.md](evaluation.md)).
6. Thresholds set by physics or policy (1000 km/h for travel) are not tuned. They still count against the budget, so check them on the clean week too.

## Measured example

Login template, seed 2026: the tuned thresholds are spray >= 2 accounts per IP per hour and burst >= 3 failures per account per 10 minutes. The holdout week gives 0.00 alerts/day. The test week gives 13 alerts, of which 3 are false, all from the shared office NAT. The spray threshold of 2 sits at the edge of the budget, which makes it fragile. Handling the shared NAT as its own context removes that class of false alarms. Re-measure after any such change.

## Units of the budget

- Count incidents, not raw alarms: group repeated alarms of one detector and key within an hour (the template's one-per-hour dedupe), and CUSUM re-alarms within one shift episode.
- Report alerts per day with the number of clean days behind it. Two days of clean history support no claim about rare false alarms. With zero alerts in d clean days, the 95 % upper bound on the daily rate is about 3/d (rule of three).

## Hand-off spec

When the rule leaves this skill for a SIEM, Prometheus or the app, hand over:

```
detector: spray | key: source IP | feature: distinct accounts with a failure, trailing 60 min
threshold: >= 2 | tuned on: week 1 (clean), checked on: week 2 (0.00/day) | budget share: 0.4/day
expected: <= 0.4 alerts/day on clean traffic | known false source: shared NAT 198.51.100.1
```

The alerting owner (`$devops-expert:devops-observability`, or the app's language expert) writes the rule and its routing. This skill owns the numbers.
