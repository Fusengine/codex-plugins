---
name: ledger-check-py
description: Complete Python 3.9 standard-library script - the same ledger checks as the Bun template, as an independent cross-check, with no third-party package
keywords: python, decimal, stdlib, double entry, trial balance, allocation, reconciliation
---

# Template: ledger check on the Python standard library

## Usage

Second runtime route and the independent cross-check of [ledger-check-ts.md](ledger-check-ts.md). Save the code block as `ledger_check.py` and run `python3 -I ledger_check.py`. It uses only `re`, `sys` and `decimal`, so it runs on Python 3.9 (no `match`, no `X | Y` unions) and needs neither uv nor any install. Python's default rounding is `ROUND_HALF_EVEN`; the script sets it explicitly anyway, because a rounding mode that is not written is a rounding mode nobody reviewed.

Executed 2026-12-17 on Python 3.9.6: six checks pass, exit code 0. Data are invented; the 20% VAT rate is a placeholder.

## `ledger_check.py`

```python
"""ledger_check.py - exact double-entry check, allocation without losing cents (stdlib only).

Usage: python3 -I ledger_check.py      (exit 0 = every check passed, 1 = a check failed)
Runs on Python 3.9: no match statements, no `X | Y` type unions, no third-party package.
"""
import re
import sys
from decimal import ROUND_HALF_EVEN, Decimal, localcontext

ROUNDING = ROUND_HALF_EVEN  # stated once here and printed in the report
MONEY = re.compile(r"^\d+(\.\d{1,2})?$")
CENT = Decimal("0.01")


def money(text):
    """Parse a money string; floats are refused because they already lost the exact value."""
    if not isinstance(text, str) or not MONEY.match(text):
        raise ValueError("not an exact money string: %r" % (text,))
    return Decimal(text)


def cents(d):
    """Round to cents with the stated mode."""
    return d.quantize(CENT, rounding=ROUNDING)


def allocate(total, weights):
    """Split `total` by integer weights; leftover cents go to the largest remainders."""
    minor = int(total * 100)
    wsum = sum(weights)
    base = [minor * w // wsum for w in weights]
    order = sorted(range(len(weights)), key=lambda i: (-(minor * weights[i] % wsum), i))
    for i in order[: minor - sum(base)]:
        base[i] += 1
    return [Decimal(m) / 100 for m in base]


def entry_balances(entry):
    debit = sum((money(line["debit"]) for line in entry["lines"]), Decimal(0))
    credit = sum((money(line["credit"]) for line in entry["lines"]), Decimal(0))
    return debit == credit


def trial_balance(entries):
    by_account = {}
    for entry in entries:
        for line in entry["lines"]:
            net = money(line["debit"]) - money(line["credit"])
            by_account[line["account"]] = by_account.get(line["account"], Decimal(0)) + net
    return by_account, sum(by_account.values(), Decimal(0))


failures = []


def check(name, ok, detail=""):
    print("%s %s%s" % ("PASS" if ok else "FAIL", name, " (%s)" % detail if detail else ""))
    if not ok:
        failures.append(name)


# Invented data: "Example Bakery Ltd". The 20% VAT rate is a placeholder, not a fact.
sale = {"id": "J-001", "lines": [
    {"account": "1100 Bank", "debit": "71.97", "credit": "0"},
    {"account": "4000 Sales", "debit": "0", "credit": "59.97"},
    {"account": "2200 VAT payable", "debit": "0", "credit": "12.00"},
]}
unbalanced = {"id": "J-BAD", "lines": [dict(sale["lines"][0], debit="71.98")] + sale["lines"][1:]}
purchase = {"id": "J-002", "lines": [
    {"account": "5000 Cost of goods", "debit": "40.00", "credit": "0"},
    {"account": "1100 Bank", "debit": "0", "credit": "40.00"},
]}

with localcontext() as ctx:
    ctx.prec = 40
    ctx.rounding = ROUNDING
    check("entry J-001 balances", entry_balances(sale))
    check("negative control: unbalanced entry is detected", not entry_balances(unbalanced))
    accounts, total = trial_balance([sale, purchase])
    check("trial balance totals 0.00", total == 0, "total=%s" % total)
    per_line = cents(money("19.99") * Decimal("0.20")) * 3
    on_total = cents(money("59.97") * Decimal("0.20"))
    check("VAT line rounding 12.00 vs total rounding 11.99 differ",
          per_line == Decimal("12.00") and on_total == Decimal("11.99"))
    parts = allocate(money("100.00"), [1, 1, 1])
    check("100.00 split in 3 sums back exactly", sum(parts, Decimal(0)) == Decimal("100.00"),
          " + ".join(str(cents(p)) for p in parts))
    check("reconciliation: bank statement equals ledger cash", money("31.97") == accounts["1100 Bank"])

print("rounding=ROUND_HALF_EVEN lib=python3 stdlib decimal")
print("To be validated by a qualified accountant. Illustrative data; no legal or tax advice.")
sys.exit(1 if failures else 0)
```

## Expected output

```
PASS entry J-001 balances
PASS negative control: unbalanced entry is detected
PASS trial balance totals 0.00 (total=0.00)
PASS VAT line rounding 12.00 vs total rounding 11.99 differ
PASS 100.00 split in 3 sums back exactly (33.34 + 33.33 + 33.33)
PASS reconciliation: bank statement equals ledger cash
rounding=ROUND_HALF_EVEN lib=python3 stdlib decimal
To be validated by a qualified accountant. Illustrative data; no legal or tax advice.
```

## Adapting

- Print money with `str(cents(p))`, never `"%.2f" % p`: the `%` format converts a `Decimal` through float.
- Change `ROUNDING` from the governing rule, not from the default.
