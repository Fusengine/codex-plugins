---
name: recommend-cooccurrence-ts
description: Bun + TypeScript item-item co-occurrence recommender evaluated on a time hold-out against the popularity baseline with a paired interval, plus a shuffled-basket negative control
keywords: recommendation, co-occurrence, item-item, hit rate, popularity baseline, time hold-out
---

# Template: Co-occurrence Recommendations (Bun + TypeScript)

## Usage

"Customers who bought this also bought" from purchase history, judged the only fair way: learn from the past periods, predict the next new item each customer actually bought, and compare with simply recommending the best sellers. Needs [eval-core.ts](eval-core-ts.md) beside it. Run: `bun run recommend-cooccurrence.ts`. Background: [recommendation.md](../recommendation.md).

The paired interval on hit-rate differences is the normal approximation for a mean of per-user differences (the method and its assumptions: [inference.md](../../../science-statistics-forecasting/references/inference.md)); with about 500 users it is close to a bootstrap and needs no resampling.

---

## `recommend-cooccurrence.ts`

```ts
// recommend-cooccurrence.ts - run: bun run recommend-cooccurrence.ts   (needs eval-core.ts beside it)
// Item-item co-occurrence recommendations judged on the last period (time hold-out) against the
// popularity baseline, with a paired interval; negative control: shuffled baskets must lose the edge.
// Fictional seeded data; no dependency.
import { fail, mulberry32, shuffle } from "./eval-core";

const SEED = 2026;
const ITEMS = 50, CATEGORIES = 5, USERS = 600, K = 10;

export type Purchase = { user: number; period: number; item: number };

/** Draw an index with probability proportional to its weight. */
const draw = (w: number[], u: () => number): number => {
  let r = u() * w.reduce((s, v) => s + v, 0);
  let i = 0;
  while (i < w.length - 1 && (r -= w[i]) > 0) i++;
  return i;
};

/** 4 periods x 3 purchases per user; 70% from the user's favourite category, else from the whole catalogue. */
export function makeBaskets(u: () => number): Purchase[] {
  const pop = Array.from({ length: ITEMS }, (_, i) => 1 / (1 + (i % (ITEMS / CATEGORIES)))); // Zipf-like inside each category
  const out: Purchase[] = [];
  for (let user = 0; user < USERS; user++) {
    const fav = Math.floor(u() * CATEGORIES);
    const inFav = pop.map((w, i) => (Math.floor(i / (ITEMS / CATEGORIES)) === fav ? w : 0));
    for (let period = 1; period <= 4; period++)
      for (let k = 0; k < 3; k++) out.push({ user, period, item: draw(u() < 0.7 ? inFav : pop, u) });
  }
  return out;
}

/** Fit on training purchases only: per-user histories, item counts, co-occurrence counts. */
export function fit(train: Purchase[]) {
  const hist = new Map<number, Set<number>>();
  for (const p of train) hist.set(p.user, (hist.get(p.user) ?? new Set()).add(p.item));
  const count = new Array(ITEMS).fill(0);
  const co = Array.from({ length: ITEMS }, () => new Array(ITEMS).fill(0));
  for (const items of hist.values())
    for (const i of items) {
      count[i]++;
      for (const j of items) if (i !== j) co[i][j]++;
    }
  return { hist, count, co };
}
type Fitted = ReturnType<typeof fit>;

/** Top-k unseen items by summed cosine co-occurrence with the user's history; ties broken by popularity. */
export function recommend(m: Fitted, user: number, k = K): number[] {
  const seen = m.hist.get(user) ?? new Set<number>();
  const score = (j: number): number =>
    [...seen].reduce((s, i) => s + (m.co[i][j] ? m.co[i][j] / Math.sqrt(m.count[i] * m.count[j]) : 0), 0);
  return Array.from({ length: ITEMS }, (_, j) => j).filter((j) => !seen.has(j))
    .sort((a, b) => score(b) - score(a) || m.count[b] - m.count[a] || a - b).slice(0, k);
}
/** Popularity baseline: the k most bought unseen items. */
export const popular = (m: Fitted, user: number, k = K): number[] =>
  Array.from({ length: ITEMS }, (_, j) => j).filter((j) => !(m.hist.get(user)?.has(j)))
    .sort((a, b) => m.count[b] - m.count[a] || a - b).slice(0, k);

/** Hit-rate@k of both recommenders on the held-out item, and a normal 95% interval for the paired difference. */
export function evaluate(m: Fitted, held: Map<number, number>) {
  const d: number[] = [];
  let model = 0, base = 0;
  for (const [user, item] of held) {
    const a = recommend(m, user).includes(item) ? 1 : 0, b = popular(m, user).includes(item) ? 1 : 0;
    model += a; base += b; d.push(a - b);
  }
  const n = d.length, mean = d.reduce((s, v) => s + v, 0) / n;
  const half = 1.959963984540054 * Math.sqrt(d.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1) / n);
  return { n, model: model / n, base: base / n, diff: mean, ci: [mean - half, mean + half] };
}

// Known answer: two users bought {1, 2}, one bought {3}; a user who bought 1 is offered 2 first.
const tiny = fit([[0, 1], [0, 2], [1, 1], [1, 2], [2, 3], [3, 1]].map(([user, item]) => ({ user, period: 1, item })));
if (recommend(tiny, 3, 1)[0] !== 2) fail("known answer: co-occurrence should recommend item 2");

// 1. Time hold-out: train on periods 1-3; the test item is the first period-4 item the user never bought before.
const all = makeBaskets(mulberry32(SEED));
const train = all.filter((p) => p.period <= 3);
const m = fit(train);
const held = new Map<number, number>();
for (const p of all) if (p.period === 4 && !held.has(p.user) && !m.hist.get(p.user)?.has(p.item)) held.set(p.user, p.item);
if (Math.max(...train.map((p) => p.period)) >= 4) fail("training data reaches the test period");
const r = evaluate(m, held);
console.log(`hold-out users ${r.n}: hit-rate@${K} co-occurrence ${r.model.toFixed(4)}, popularity ${r.base.toFixed(4)}, difference ${r.diff.toFixed(4)} [${r.ci[0].toFixed(4)}, ${r.ci[1].toFixed(4)}]`);
if (r.ci[0] <= 0) fail("co-occurrence does not beat popularity");

// 2. Negative control: shuffle items across training purchases (same popularity, no co-purchase structure).
const items = shuffle(train.map((p) => p.item), mulberry32(SEED + 1));
const ms = fit(train.map((p, i) => ({ ...p, item: items[i] })));
const heldS = new Map([...held].filter(([user, item]) => !ms.hist.get(user)?.has(item)));
const s = evaluate(ms, heldS);
console.log(`shuffled baskets (control) users ${s.n}: co-occurrence ${s.model.toFixed(4)}, popularity ${s.base.toFixed(4)}, difference ${s.diff.toFixed(4)} [${s.ci[0].toFixed(4)}, ${s.ci[1].toFixed(4)}]`);
if (s.ci[0] > 0) fail("the edge survives shuffling: the evaluation is leaking");
console.log(`recommend-cooccurrence: OK (seed ${SEED})`);
```

---

## Output (Bun 1.4.5, seed 2026, executed 2026-12-17)

```text
hold-out users 522: hit-rate@10 co-occurrence 0.6743, popularity 0.4157, difference 0.2586 [0.2041, 0.3131]
shuffled baskets (control) users 421: co-occurrence 0.3682, popularity 0.3468, difference 0.0214 [-0.0028, 0.0455]
recommend-cooccurrence: OK (seed 2026)
```

Reading it: 78 of 600 users bought nothing new in period 4 and have no hold-out item; say so in the report rather than dropping them silently. Shuffling the items keeps their popularity but destroys who-bought-what-together: the edge falls from +0.26 to +0.02 with an interval that includes 0, which is what a correct evaluation must show. If the shuffled model still won clearly, the hold-out item would be leaking into the training counts.
