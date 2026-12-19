---
name: ledger-check-ts
description: Complete Bun + TypeScript script - exact double-entry balance check, allocation without losing cents, VAT rounding policy and bank reconciliation, with a negative control
keywords: bun, typescript, decimal.js, double entry, trial balance, allocation, reconciliation, VAT rounding
---

# Template: ledger check on Bun + TypeScript

## Usage

First runtime route. Save the code block as `ledger-check.ts` in a folder with `decimal.js` 10.6.0 installed (`bun add decimal.js@10.6.0`) and run `bun ledger-check.ts`. Exit code 0 means every check passed. The data are invented ("Example Bakery Ltd") and the 20% VAT rate is a placeholder: in real work the rate is an input with a cited source ([official-sources.md](../official-sources.md)). Replace the entries with your own journal and keep the negative control.

Executed 2026-12-17 on Bun 1.4.5: seven checks pass, exit code 0 (output below the code).

## `ledger-check.ts`

```ts
// ledger-check.ts - exact double-entry check, allocation without losing cents, reconciliation.
// Usage: bun ledger-check.ts      (exit 0 = every check passed, 1 = a check failed)
import Decimal from "decimal.js";

/** The rounding mode is stated once, here, and printed in the report. */
const ROUNDING = Decimal.ROUND_HALF_EVEN;
const ROUNDING_NAME = "ROUND_HALF_EVEN";
Decimal.set({ precision: 40, rounding: ROUNDING });

interface Line {
	account: string;
	debit: string;
	credit: string;
}
interface Entry {
	id: string;
	memo: string;
	lines: Line[];
}

const MONEY = /^\d+(\.\d{1,2})?$/;

/** Parses a money string. Numbers are refused on purpose: a float already lost the exact value. */
function money(text: string): Decimal {
	if (typeof text !== "string" || !MONEY.test(text)) throw new Error(`not an exact money string: ${String(text)}`);
	return new Decimal(text);
}

/** Rounds to cents with the stated mode. */
function cents(d: Decimal): Decimal {
	return d.toDecimalPlaces(2, ROUNDING);
}

/** Splits `total` by integer weights; remainder cents go to the largest fractional parts. Sums back exactly. */
function allocate(total: Decimal, weights: bigint[]): Decimal[] {
	const minor = BigInt(total.times(100).toFixed(0));
	const sum = weights.reduce((a, b) => a + b, 0n);
	const base = weights.map((w) => (minor * w) / sum);
	const rest = weights.map((w, i) => ({ i, r: (minor * w) % sum }));
	let left = minor - base.reduce((a, b) => a + b, 0n);
	for (const { i } of rest.sort((a, b) => (a.r === b.r ? a.i - b.i : a.r > b.r ? -1 : 1))) {
		if (left === 0n) break;
		base[i] += 1n;
		left -= 1n;
	}
	return base.map((m) => new Decimal(m.toString()).div(100));
}

/** An entry balances when its debits equal its credits to the cent. */
function entryBalances(e: Entry): boolean {
	const dr = e.lines.reduce((s, l) => s.plus(money(l.debit)), new Decimal(0));
	const cr = e.lines.reduce((s, l) => s.plus(money(l.credit)), new Decimal(0));
	return dr.equals(cr);
}

/** Net balance per account (debit minus credit) and the grand total, which must be zero. */
function trialBalance(entries: Entry[]): { byAccount: Map<string, Decimal>; total: Decimal } {
	const byAccount = new Map<string, Decimal>();
	for (const e of entries) {
		for (const l of e.lines) {
			const net = money(l.debit).minus(money(l.credit));
			byAccount.set(l.account, (byAccount.get(l.account) ?? new Decimal(0)).plus(net));
		}
	}
	const total = [...byAccount.values()].reduce((s, v) => s.plus(v), new Decimal(0));
	return { byAccount, total };
}

const failures: string[] = [];
function check(name: string, ok: boolean, detail = ""): void {
	console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
	if (!ok) failures.push(name);
}

// Invented data: "Example Bakery Ltd", invented amounts. VAT rate 20% is a placeholder, not a fact.
const sale: Entry = {
	id: "J-001",
	memo: "Sale of 3 items at 19.99 plus VAT, line rounding",
	lines: [
		{ account: "1100 Bank", debit: "71.97", credit: "0" },
		{ account: "4000 Sales", debit: "0", credit: "59.97" },
		{ account: "2200 VAT payable", debit: "0", credit: "12.00" },
	],
};
const unbalanced: Entry = { ...sale, id: "J-BAD", lines: [{ ...sale.lines[0], debit: "71.98" }, ...sale.lines.slice(1)] };
const purchase: Entry = {
	id: "J-002",
	memo: "Flour purchase paid from bank",
	lines: [
		{ account: "5000 Cost of goods", debit: "40.00", credit: "0" },
		{ account: "1100 Bank", debit: "0", credit: "40.00" },
	],
};

check("entry J-001 balances", entryBalances(sale));
check("negative control: unbalanced entry is detected", !entryBalances(unbalanced));
const tb = trialBalance([sale, purchase]);
check("trial balance totals 0.00", tb.total.equals(0), `total=${tb.total.toFixed(2)}`);

const lineTax = money("19.99").times("0.20");
const perLine = cents(lineTax).times(3);
const onTotal = cents(money("59.97").times("0.20"));
check("VAT line rounding 12.00 vs total rounding 11.99 differ (policy must be stated)", perLine.equals("12.00") && onTotal.equals("11.99"));

const parts = allocate(money("100.00"), [1n, 1n, 1n]);
const partsSum = parts.reduce((s, p) => s.plus(p), new Decimal(0));
check("100.00 split in 3 sums back exactly", partsSum.equals("100.00"), parts.map((p) => p.toFixed(2)).join(" + "));
const weighted = allocate(money("100.01"), [50n, 30n, 20n]);
check("100.01 at 50/30/20 sums back", weighted.reduce((s, p) => s.plus(p), new Decimal(0)).equals("100.01"), weighted.map((p) => p.toFixed(2)).join(" + "));

const bankStatement = money("31.97");
const ledgerCash = tb.byAccount.get("1100 Bank") ?? new Decimal(0);
check("reconciliation: bank statement equals ledger cash", bankStatement.equals(ledgerCash), `ledger=${ledgerCash.toFixed(2)} statement=${bankStatement.toFixed(2)}`);

console.log(`rounding=${ROUNDING_NAME} lib=decimal.js 10.6.0`);
console.log("To be validated by a qualified accountant. Illustrative data; no legal or tax advice.");
process.exit(failures.length === 0 ? 0 : 1);
```

## Expected output

```
PASS entry J-001 balances
PASS negative control: unbalanced entry is detected
PASS trial balance totals 0.00 (total=0.00)
PASS VAT line rounding 12.00 vs total rounding 11.99 differ (policy must be stated)
PASS 100.00 split in 3 sums back exactly (33.34 + 33.33 + 33.33)
PASS 100.01 at 50/30/20 sums back (50.01 + 30.00 + 20.00)
PASS reconciliation: bank statement equals ledger cash (ledger=31.97 statement=31.97)
rounding=ROUND_HALF_EVEN lib=decimal.js 10.6.0
To be validated by a qualified accountant. Illustrative data; no legal or tax advice.
```

## Adapting

- Amounts stay strings (`"19.99"`); `money()` refuses anything else.
- Change `ROUNDING` and `ROUNDING_NAME` together, from the governing rule.
- Run the Python route ([ledger-check-py.md](ledger-check-py.md)) as an independent cross-check.
