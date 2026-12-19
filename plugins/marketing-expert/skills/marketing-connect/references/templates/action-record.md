# Template: Action Record

One block per platform. By default it is the **report** after the action and the **entry** in `marketing/actions.md` ([acting-on-request.md](../acting-on-request.md)). In [supervised mode](../supervised-mode.md), the same block without the `Result` line is the **preview** shown before the action. Fill every line; "unknown" is an answer, a missing line is not.

```text
Date:       <YYYY-MM-DD HH:MM timezone>
Account:    <name> (<id>)        Platform: <platform>
Action:     publish video | change budget | ...
Content:    <file, exact caption, title, link>
Audience:   <visibility, targeting>
Amount:     <0, or budget + currency + period + maximum total>
Disclosure: <AI content yes/no, commercial content yes/no>
Result:     <done | partial | failed, link, state read back on the platform>
Undo:       <how, or "cannot be undone">
```

## Filled examples (invented data)

```text
Date:       2026-12-14 10:05 CET
Account:    <account> (<channel id>)        Platform: YouTube
Action:     publish video
Content:    ./<file>.mp4, title "<title>", description "<text> https://example.com/<page>"
Audience:   public, subscribers notified, not made for kids
Amount:     0
Disclosure: AI content no, commercial content yes (own product)
Result:     done, <video link>, read back as public
Undo:       set to private or delete in YouTube Studio; notifications already sent stay
```

```text
Date:       2026-12-14 10:20 CET
Account:    <ad account> (<ad account id>)        Platform: Meta Ads
Action:     change budget of campaign <campaign> from 30 to 50 EUR a day
Content:    unchanged
Audience:   unchanged
Amount:     50 EUR a day, 2026-12-14 to 2026-12-31, maximum 900 EUR
Disclosure: unchanged
Result:     done, read back as 50 EUR a day, end date 2026-12-31
Undo:       set the daily budget back to 30 EUR; money already spent is not returned
```

## Notes per action

| Action | Add |
|---|---|
| Publication | The visibility read back, not only the one sent |
| Reply or message | A link to the text answered, and the reply itself |
| Ad budget | Value before and after, in the account's currency |
| Ad activation | Everything that starts spending with it: campaign, ad sets, ads, end date |
| Failure | The platform's error text, and whether anything was created |
