---
name: crisis
description: What to do when criticism suddenly rises or an error is already public - measure, pause, establish facts, answer once, correct, follow
when-to-use: An unusual number of angry comments, a public mistake, an accusation, a journalist's question
---

# Crisis

Verified: 2026-12-12 | Refresh: 90d | Sources: method of this plugin, no external source; pausing comments on YouTube: https://support.google.com/youtube/answer/9483359

The agent prepares, the business speaks. Nothing is published, hidden or deleted here without a request that names it: in a crisis every gesture is captured and shared.

## Is it one?

| Signal | Treat as |
|---|---|
| A few unhappy people, different subjects | Ordinary replies |
| Many comments on the same fact within hours, well above this account's usual | Crisis |
| Safety, health, discrimination, data leak, accident | Crisis from the first message; a person in charge at once |
| A journalist, a lawyer, an authority | Person in charge, no reply from the agent |
| Coordinated insults with no fact | Moderation, no debate |

## First hour

1. **Tell the user**: what is said, where, since when, how many, links, three typical comments. Facts only.
2. **Propose the pause** of scheduled posts and ads: a cheerful advert in the middle of it makes things worse. Do it if they say yes.
3. **Keep the evidence** before it changes: captures of the post, the comments, the figures, in `marketing/evidence/<date>-<subject>/`.
4. **Establish** what is true, what is false, what is not known yet, and who can find out by when.

## Choose

| Finding | Answer |
|---|---|
| We were wrong | Say it, without "if anyone was offended". What happened, what we do now, for whom, by when |
| Partly wrong | Recognise that part first, then correct the rest with a proof |
| False | The fact and its proof, once, calmly. Do not repeat the accusation in the first sentence |
| Not known yet | "We have seen your messages. We are checking <point>. We will write here before <time>." Then do it, even without news |

One message, in one place, signed by a person, linked from the other networks. The replies under comments send back to it.

```text
<What happened, in one sentence, with the date.>
<What it means for the people concerned.>
<What we have already done, what we will do, by when.>
<Where to write to us: address read by a person.>
<First name, role>
```

## Delete or correct?

- Wrong fact or price: correct the text where possible, and say that it was corrected.
- Content that hurts, breaks a rule or endangers someone: take it down, after the capture, and say why. A silent deletion is read as an admission.
- Comments: none deleted for being negative.

## After

Check once an hour the first day, then morning and evening until it returns to the account's usual level. Resume posts with something ordinary and useful. One week later, write half a page: origin, first signal missed, what helped, the line to add to `marketing/reply-policy.md`.
