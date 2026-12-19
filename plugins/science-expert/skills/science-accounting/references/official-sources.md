---
name: official-sources
description: How to find, cite and date an accounting or tax rule, and why rates are never stored as permanent facts
when-to-use: Before any rate, threshold, deadline, method or rounding rule enters a calculation
keywords: official source, citation, retrieval date, jurisdiction, fiscal year, VAT directive, IFRS, IRS, ECB
priority: critical
related: tax-computation.md, depreciation.md, currency.md, loans-amortization.md
---

# Official Sources: Find, Cite, Date

Verified: 2026-12-17 | Sources (each opened 2026-12-17): VAT Directive page of the EU Directorate-General for Taxation and Customs Union https://taxation-customs.ec.europa.eu/taxation/vat/vat-directive_en; IFRS IAS 16 https://www.ifrs.org/issued-standards/list-of-standards/ias-16-property-plant-and-equipment/; IRS Publication 946 (2025) https://www.irs.gov/publications/p946; ECB reference rates https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html; SIX for ISO 4217 https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html. These are examples of the kind of source to use, not a list of the rules that apply to a given case.

**Load when:** a calculation depends on anything a government, standard-setter or central bank publishes.

## Why nothing is stored

Rates change, thresholds are indexed, deadlines move and standards are amended. A value copied into a skill, a constant or a test fixture is correct on the day it was written and wrong later without any signal. So a rule is an input with provenance, fetched when needed.

## The citation record

Every rule used in a result is written as:

```
rule:         <what it states, in one line, quoted or paraphrased>
source:       <URL of the authority's own page>
retrieved:    <YYYY-MM-DD>
jurisdiction: <country or union, and sub-jurisdiction if any>
period:       <fiscal year or effective dates>
```

## Finding it

1. Start from the authority: tax administration, ministry of finance, the standard-setter, the central bank, the statute database. Not a blog, a forum or a summary site.
2. Prefer the page that states the rule over a page that mentions it; open it (fetch, not memory) and read the passage.
3. Check the effective period against the period of the transaction. A rule that changed mid-year needs both versions.
4. When the authority's page cannot be read (blocked, scanned PDF, paywall), say "not verified" with the URL and ask for the text; never fill the gap from memory.
5. Cross-check an uncertain rule against a second authoritative source (for example the national statute and the EU or standard-setter page) before relying on it.

## What the skill does with the result

- Passes the rate or rule into the computation as a parameter.
- Prints the citation record next to the figure it affects.
- Computes under a second reading when the rule is ambiguous (for example two rounding policies) and shows both.
- Ends every output with "To be validated by a qualified accountant".

## Limits

A standard's summary page (such as the IAS 16 page) states scope and principles; the full text and national adoption decide detail. Tax rules interact (thresholds, exemptions, anti-avoidance provisions) in ways a calculation cannot see. The skill computes what the cited rule says; whether the rule applies to the case is the accountant's call.
