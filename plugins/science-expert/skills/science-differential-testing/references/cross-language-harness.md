---
name: cross-language-harness
description: Driving a production program written in any language (Rust, Go, Swift, PHP, Python) from a Bun reference over JSON lines, and exchanging integers and floating-point numbers without losing a bit
when-to-use: The reference and the production code are in different languages, or one implementation must be proven equal on another runtime
keywords: JSON lines, Bun.spawn, subprocess, stdin, stdout, float64 bit pattern, hex, shortest round-trip, bigint as string
priority: high
related: differential.md, templates/differential-harness.md, test-vectors.md
---

# Cross-language harness

**Load when:** the code under test is not TypeScript, or a result must be compared across two runtimes.

Verified: 2026-12-17 | Sources: https://bun.com/docs/runtime/child-process (`Bun.spawn`, `stdin`, `stdout`, `exited`), https://docs.python.org/3.9/library/struct.html (`struct`); the exchange example below was executed on Bun 1.4.5 and Python 3.9.6.

---

## Protocol

One case per line on the program's standard input, one answer per line on its standard output, same order. Each line is one JSON object. The program is a thin adapter around the production function; it adds no logic.

| Rule | Why |
|------|-----|
| Integers above 2^53 and all decimals travel as strings | JSON numbers are doubles in many parsers; `JSON.stringify` throws on a `bigint` |
| Floats travel as 16 hex digits of their IEEE 754 bit pattern when bit equality matters, or as shortest-round-trip decimal strings when a tolerance applies | printed floats differ between languages (`100` against `100.0`, `0` against `-0.0`) while the bits agree |
| Errors are answers: `{"error": "..."}` on the same line number | one bad case must not desynchronise the batch |
| Logs go to standard error; a non-zero exit code is a harness failure, not a mismatch | keeps results and diagnostics apart |
| One process per batch, not per case | process start dominates the run time for small functions |

The adapter in any language is the same loop: read a line, parse JSON, call the function, print one JSON line. `templates/differential-harness.md` shows it in Python and drives it from Bun; for a compiled program replace the command array with the binary and its arguments (`Bun.spawn(["./target/release/adapter"])`). Flush standard output at the end of the batch (and per line if the harness streams).

## Exchanging floats without losing a bit

```ts
// floats.ts
import { strict as assert } from "node:assert";

const view = new DataView(new ArrayBuffer(8));

/** Exact bit pattern of a float64 as 16 hex digits. */
function toBits(x: number): string {
  view.setFloat64(0, x);
  return view.getBigUint64(0).toString(16).padStart(16, "0");
}

const samples = [0.1 + 0.2, 1 / 3, -0, 100, 5e-324, Number.MAX_VALUE, 1e21];
const bits = samples.map(toBits);

// Python decodes the bit patterns and answers with its own shortest repr of each value.
const proc = Bun.spawn(["python3", "-I", "float_echo.py"], {
  stdin: new Blob([JSON.stringify(bits)]),
  stdout: "pipe",
});
const [out, code] = await Promise.all([proc.stdout.text(), proc.exited]);
assert.equal(code, 0);
const reprs = JSON.parse(out) as string[];

let textDiffers = 0;
samples.forEach((x, i) => {
  const py = reprs[i] as string;
  assert.equal(toBits(Number(py)), bits[i], `bits lost for ${py}`); // bits survive the text
  if (String(x) !== py) textDiffers += 1;
  console.log(`bits ${bits[i]} | js ${String(x).padEnd(22)} | python ${py}`);
});
console.log(`${samples.length}/${samples.length} bit patterns round-trip; ${textDiffers} printed forms differ`);
```

```python
# float_echo.py
"""Decode float64 bit patterns (JSON list of 16 hex digits) and print Python's repr of each."""
import json
import struct
import sys

bits = json.load(sys.stdin)
values = [struct.unpack(">d", bytes.fromhex(h))[0] for h in bits]
print(json.dumps([repr(v) for v in values]))
```

The lesson: compare bits (or parse both texts and compare the parsed numbers), never the printed strings. Infinities and NaN are the exception to "the text survives": Python prints `-inf` and `nan`, which `Number()` in JavaScript reads as `NaN` (an earlier version of this example failed on `-inf`). Send non-finite values as bit patterns or as explicit tokens agreed in the protocol, never as printed text.

## Adapters per language

Adapters stay small and are written by the language expert from the handoff spec (signature, invariants, tolerances, vectors). The reference never moves to the production language; the harness only needs the adapter to read and write the line protocol. Property libraries per language: `property-based.md`.
