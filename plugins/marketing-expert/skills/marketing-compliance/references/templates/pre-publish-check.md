# Template: Pre-Publish Check

Copy to `marketing/campaigns/<campaign>/compliance.md`. One table per piece, filled on the final version. "Not concerned" is an answer; an empty line is not. Method: [SKILL.md](../../SKILL.md).

```markdown
# Check: <campaign>

Countries reached:                 Checked on: YYYY-MM-DD, on the final version of: <files>

## <piece> - <platforms>

| Question | Answer | Result | Source, change made |
|---|---|---|---|
| Claims, price, deadline, environment, comparison | | | |
| Reviews, testimonials | | | |
| Someone received something | | | |
| AI image, voice, person, scene | | | |
| Personal data, list, form | | | |
| Sensitive subject, ad policy | | | |
| Music, images, faces, brands | | | |

Mention shown:                     Platform settings to switch on:
Decision: pass | pass with the changes above | blocked on <platform> | to be judged by <who>
```

Result is one of: pass, changed, blocked, to be judged, not concerned.

## Filled extract (invented data)

```text
Piece      reel-1, Instagram and TikTok, France
Claims     "Two hours, and a bowl to take home". Booking page says the same: pass
           "The best workshop in town": no proof. Changed to "9 of our 31 reviews talk about a gift"
Reviews    One quote, author agreed by e-mail on 2026-12-03: pass
Received   No
AI         Colours corrected with an AI tool, everything else filmed: not concerned
Data       No
Subject    No sensitive subject
Rights     Two customers visible, agreements signed for posts, not for ads: pass as a post,
           blocked as an ad until they agree
Settings   TikTok: promotional content, own brand
Decision   pass as a post with the change above
```
