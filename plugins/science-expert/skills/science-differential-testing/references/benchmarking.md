---
name: benchmarking
description: Measuring performance claims honestly - warm-up, repeated samples, median and spread, machine statement, and the native benchmark tools of Rust and Go
when-to-use: A report states that an implementation is faster, or a complexity or throughput figure is needed
keywords: benchmark, warm-up, median, variance, performance.now, cargo bench, go test -bench, speedup
priority: medium
related: differential.md, templates/differential-harness.md
---

# Benchmarking

**Load when:** a performance claim will appear in a report. No claim without a measurement taken for it.

Verified: 2026-12-17 | Sources: https://doc.rust-lang.org/cargo/commands/cargo-bench.html (`cargo bench`), https://pkg.go.dev/testing (benchmarks run by `go test`); the harness below was executed on Bun 1.4.5.

---

## Method

1. Measure the production build (release mode), on the target machine, with the same inputs the claim is about.
2. Warm up first (JIT, caches, lazy initialisation), then take many samples; one run is an anecdote.
3. Report the median and the spread (minimum and maximum, or median absolute deviation), not the mean of a noisy run.
4. State the machine (platform, architecture, CPU model), runtime version and command next to every number. Numbers from different machines are never compared.
5. Check the result inside the timed loop is used (assigned or accumulated), so the work is not optimised away, and that the output is still correct (benchmark only an implementation that passed the differential test).
6. A speedup is the ratio of medians measured in one run on one machine, with the spread shown; run the pair in both orders when the order could matter (caches, garbage collection).

Native tools for compiled production code: Rust `cargo bench` (runs benchmarks of a package), Go benchmark functions run by `go test` (see the `testing` package page). Use the language's own tool for the production side and the harness below for TypeScript references.

```ts
// bench.ts
import os from "node:os";

/** Median and spread of `samples` timings (ms) of `fn`, after `warmup` untimed calls. */
function bench(fn: () => number, samples: number, warmup: number) {
  let sink = 0;
  for (let i = 0; i < warmup; i++) sink += fn();
  const times: number[] = [];
  for (let i = 0; i < samples; i++) {
    const t0 = performance.now();
    sink += fn();
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  const median = times[Math.floor(times.length / 2)] as number;
  return { median, min: times[0] as number, max: times[times.length - 1] as number, sink };
}

const data = Array.from({ length: 200_000 }, (_, i) => (i * 7919) % 10007);
const viaReduce = () => data.reduce((a, x) => a + x, 0);
const viaLoop = () => {
  let s = 0;
  for (let i = 0; i < data.length; i++) s += data[i] as number;
  return s;
};

if (viaReduce() !== viaLoop()) throw new Error("implementations disagree: benchmark is meaningless");
const a = bench(viaReduce, 101, 20);
const b = bench(viaLoop, 101, 20);
const machine = `${os.platform()} ${os.arch()}, ${os.cpus()[0]?.model ?? "unknown cpu"}, bun@${Bun.version}`;
console.log(`machine: ${machine}`);
console.log(`reduce: median ${a.median.toFixed(3)} ms [min ${a.min.toFixed(3)}, max ${a.max.toFixed(3)}]`);
console.log(`loop  : median ${b.median.toFixed(3)} ms [min ${b.min.toFixed(3)}, max ${b.max.toFixed(3)}]`);
console.log(`ratio reduce/loop = ${(a.median / b.median).toFixed(2)} (same process, 101 samples each)`);
```

The numbers printed are a property of the machine and run; copy them into a report with their machine line, never into a skill as constants.
