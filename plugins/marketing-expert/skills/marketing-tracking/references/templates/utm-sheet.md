# Template: UTM Sheet

Copy to `marketing/tracking/utm.md`. One line per link that was published. Rule and values: [utm-taxonomy.md](../utm-taxonomy.md).

```markdown
# Campaign links

Rule: lower case, no accent, words joined by "-". utm_campaign = folder name of the campaign.

## Values allowed
Source: facebook | instagram | tiktok | linkedin | newsletter | <add here before using>
Medium: paid_social | social | email | affiliate | offline

## Links
| Date | Campaign | Where | Full link | Opened, parameters kept | Channel seen in Analytics |
|---|---|---|---|---|---|
```

## Filled extract (invented data)

```text
2026-12-01 | 2026-12-gift-vouchers | Newsletter, main button
https://example.com/vouchers?utm_source=newsletter&utm_medium=email&utm_campaign=2026-12-gift-vouchers&utm_content=main-button
Opened on a phone, parameters kept | Email

2026-12-03 | 2026-12-gift-vouchers | Flyer in the shop
https://example.com/vouchers?utm_source=flyer&utm_medium=offline&utm_campaign=2026-12-gift-vouchers
QR code read with two phones | Unassigned, as expected
```
