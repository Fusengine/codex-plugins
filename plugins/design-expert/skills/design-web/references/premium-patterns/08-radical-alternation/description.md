---
name: Serif Connector
---

## Serif Connector — one italic word inside a sans display heading

> `source:` is provenance — where the device was measured. Not a site to browse
> for taste; `../../design-inspiration.md` owns that ban. Read the values here.

### Gate before reading further

This device is the trait `../04-bento-grid/description.md` §Caution names as
half of the **#1 identified AI-slop tell cluster**: a serif-italic accent on one
headline word, reached for as an unprompted default. A shipped design did
exactly that and read as generic "AI premium".

So this file is **provenance only, never emitted**: a roman/italic split on any
heading, hero included, is a never-do N8 hit
(`../../../../design-method/references/never-do.md`). Stop here — the section
wants a different treatment.

### The device

In a display heading, the connector — `&`, `that`, `and`, `for` — is set in the
committed serif at italic weight 400, slightly larger than its neighbours, while
the load-bearing words stay in the sans at heavy weight and tight tracking. The
contrast is between a structural voice and a handwritten one; it works because
the italic word carries no meaning of its own.

The measured source also uses a monospace `// Label //` wayfinder above sections
at 0.6875rem, tracking 0.25em. That is a second, independent device — it counts
against the eyebrow cap in `../../layout-discipline.md` §2 like any other
uppercase label.

### CSS (measured)

```css
.display {
  font-family: Inter, system-ui, sans-serif;
  font-size: clamp(3rem, 9vw, 7rem);
  font-weight: 600;
  line-height: 1.0;
  letter-spacing: -0.03em;
}
.display .connector {
  font-family: "Playfair Display", Georgia, serif;  /* the committed serif only */
  font-style: italic;
  font-weight: 400;
  font-size: 1.15em;      /* relative to the display size */
  letter-spacing: 0.02em;
}
```

The `1.15em` compensates for the serif's smaller x-height at the same nominal
size; retune per pairing rather than copying the number. The positive tracking
on the italic offsets the negative tracking of the sans around it.
