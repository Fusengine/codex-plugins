---
name: loan-schedule-ts
description: Complete Bun + TypeScript script - level-payment loan schedule in exact decimals, final-payment adjustment, and five invariants that prove it
keywords: bun, typescript, decimal.js, annuity, amortization, effective rate, schedule, invariants
---

# Template: loan schedule on Bun + TypeScript

## Usage

Save the code block as `loan-schedule.ts` (with `decimal.js` 10.6.0 installed) and run `bun loan-schedule.ts`. It builds a monthly annuity schedule, lets the last payment absorb the rounding drift, and asserts: final balance `0.00`, principal sums to the loan, paid equals principal plus interest, no negative balance, effective rate to four places. The loan is invented (10000.00 at 6% nominal, 12 months). Real work replaces the rate, convention and rounding with the contract's, cited per [official-sources.md](../official-sources.md).

Executed 2026-12-17 on Bun 1.4.5: five checks pass, exit code 0. An independent Python 3.9.6 `decimal` recomputation gave the same payment 860.66, total interest 327.96 and final balance 0.00.

## `loan-schedule.ts`

```ts
// loan-schedule.ts - level-payment (annuity) schedule in exact decimals, with invariants.
// Usage: bun loan-schedule.ts      (exit 0 = invariants hold, 1 = one failed)
import Decimal from "decimal.js";

const ROUNDING = Decimal.ROUND_HALF_EVEN; // stated and printed: the contract decides the real mode
Decimal.set({ precision: 40, rounding: ROUNDING });

interface Row {
	period: number;
	payment: Decimal;
	interest: Decimal;
	principal: Decimal;
	balance: Decimal;
}

const cents = (d: Decimal): Decimal => d.toDecimalPlaces(2, ROUNDING);

/** Level payment: P * r / (1 - (1 + r)^-n), rounded to cents. r is the periodic rate as a decimal. */
function levelPayment(principal: Decimal, periodicRate: Decimal, periods: number): Decimal {
	const growth = periodicRate.plus(1).pow(-periods);
	return cents(principal.times(periodicRate).div(new Decimal(1).minus(growth)));
}

/** Builds the schedule; the last payment absorbs the rounding drift so the balance ends at exactly 0.00. */
function schedule(principal: Decimal, periodicRate: Decimal, periods: number): Row[] {
	const level = levelPayment(principal, periodicRate, periods);
	const rows: Row[] = [];
	let balance = principal;
	for (let period = 1; period <= periods; period++) {
		const interest = cents(balance.times(periodicRate));
		const last = period === periods;
		const payment = last ? balance.plus(interest) : level;
		const portion = payment.minus(interest);
		balance = balance.minus(portion);
		rows.push({ period, payment, interest, principal: portion, balance });
	}
	return rows;
}

const failures: string[] = [];
function check(name: string, ok: boolean, detail = ""): void {
	console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
	if (!ok) failures.push(name);
}

// Invented loan: 10000.00 at a 6% nominal annual rate, 12 monthly payments. Not a real offer.
const principal = new Decimal("10000.00");
const monthly = new Decimal("0.06").div(12);
const rows = schedule(principal, monthly, 12);

for (const r of rows.filter((x) => x.period <= 2 || x.period === 12)) {
	console.log(`${String(r.period).padStart(2)} pay=${r.payment.toFixed(2)} int=${r.interest.toFixed(2)} prin=${r.principal.toFixed(2)} bal=${r.balance.toFixed(2)}`);
}
const totalInterest = rows.reduce((s, r) => s.plus(r.interest), new Decimal(0));
const totalPaid = rows.reduce((s, r) => s.plus(r.payment), new Decimal(0));
const totalPrincipal = rows.reduce((s, r) => s.plus(r.principal), new Decimal(0));

check("final balance is 0.00", rows[rows.length - 1].balance.equals(0));
check("principal repaid sums to the loan", totalPrincipal.equals(principal));
check("paid = principal + interest", totalPaid.equals(principal.plus(totalInterest)));
check("no row has a negative balance", rows.every((r) => !r.balance.isNegative()));
const effective = monthly.plus(1).pow(12).minus(1);
check("effective annual rate is 6.1678% to 4 places", effective.times(100).toDecimalPlaces(4, ROUNDING).equals("6.1678"), effective.times(100).toFixed(4));
console.log(`level payment=${levelPayment(principal, monthly, 12).toFixed(2)} total interest=${totalInterest.toFixed(2)} rounding=ROUND_HALF_EVEN`);
console.log("To be validated by a qualified accountant. The contract's own rounding and day-count rules prevail.");
process.exit(failures.length === 0 ? 0 : 1);
```

## Expected output

```
 1 pay=860.66 int=50.00 prin=810.66 bal=9189.34
 2 pay=860.66 int=45.95 prin=814.71 bal=8374.63
12 pay=860.70 int=4.28 prin=856.42 bal=0.00
PASS final balance is 0.00
PASS principal repaid sums to the loan
PASS paid = principal + interest
PASS no row has a negative balance
PASS effective annual rate is 6.1678% to 4 places (6.1678)
level payment=860.66 total interest=327.96 rounding=ROUND_HALF_EVEN
To be validated by a qualified accountant. The contract's own rounding and day-count rules prevail.
```

## Adapting

- `periodicRate = 0` divides by zero in `levelPayment`: add a branch that returns `principal / periods`.
- Replace the periodic rate with the contract's convention (day count, payment timing) before calling the output a schedule of that contract.
