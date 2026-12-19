---
name: marketing-compliance
description: Use before any ad, post, page, e-mail, creator brief or audience upload goes out, and whenever a question touches advertising claims, reviews and testimonials, price reductions, environmental claims, comparison with a competitor, paid partnerships, AI-made images, voices or people, consent, personal data, political content or a platform's ad policy - "can we say this?", "do I have to label it?", "my ad was rejected". It runs a short check, cites the rule with its country and date, and proposes a wording that passes. Not for legal advice, how to publish (marketing-organic-social), consent banners and tags (marketing-tracking) or technical security (security-expert).
---

<objective>
A check of a few minutes before something becomes public: is it true, can it be proved, is
the advertising visible as advertising, is AI content declared, is the personal data used
with a right to use it, and does the platform accept it? The other marketing skills link
here instead of restating rules.
</objective>

# Marketing Compliance

It flags and cites. It is not legal advice: when the answer depends on a judgement, or when the subject is in "Stop and send to a professional", say so and name who should decide.

## Agent Workflow

1. Take the final text, the file and the landing page, not a summary of them.
2. Read in `marketing/context.md`: countries where the audience lives, proofs, rules of the trade, forbidden subjects. The country that matters is the one of the people reached, as well as the one of the business.
3. Open the reference for each "yes" below. Past its refresh date, reopen the source before relying on it.

## The check

Seven questions, in this order. Fill [pre-publish-check.md](references/templates/pre-publish-check.md) for a campaign; for one ordinary post, answer them silently and report only what is not a plain pass.

| # | Question | If yes, open |
|---|---|---|
| 1 | Does it state a result, a figure, a price, a comparison, a deadline or an environmental quality? | [claims-endorsements.md](references/claims-endorsements.md) |
| 2 | Does it use a review, a testimonial or a customer's image? | Same |
| 3 | Did someone receive money, a product or another benefit to say it, or do they belong to the business? | Same |
| 4 | Was an image, a voice, a person or a scene made or changed with AI? | [ai-disclosure.md](references/ai-disclosure.md) |
| 5 | Does it use personal data: a list, an audience, a form, an e-mail? | [privacy-consent.md](references/privacy-consent.md) |
| 6 | Is the subject health, money, alcohol, gambling, jobs, housing, politics, children, weapons, adult content? | [platform-policies.md](references/platform-policies.md) |
| 7 | Does it use music, an image, a brand or a face that belongs to someone else? | "Rights" below |

## Result

| Result | Meaning | What to do |
|---|---|---|
| Pass | No rule concerned, or the condition is met | Publish if the request covers it |
| Pass with a change | A wording, a mention or a setting fixes it | Make the change, say which; it is part of the agent's job |
| Blocked | No proof, no right, refused by the platform or the law | Do not publish on that platform, say what would unblock it |
| To be judged | The rule exists, its application here is uncertain | State the doubt, the source and who decides |

A blocked platform does not stop the others. A correction that changes the offer itself (price, guarantee, date) goes back to the user.

## Decisions that change the result

| Situation | Decision |
|---|---|
| A claim has no proof in the context file | Remove it or replace it with what can be shown. Do not soften it with "may" or "up to" |
| Two countries, two rules | Apply the stricter one to both, or make two versions |
| The platform has a disclosure tool | Use it, and also say it in the content. The FTC warns that a platform's tool may not be enough |
| The disclosure setting cannot be reached through the API | Put the mention at the start of the text or in the image, and tell the user which setting to switch on in the app |
| Unsure whether something counts as AI-made or as advertising | Disclose. No rule read here penalises an honest extra mention, except TikTok's: its AI label must not be put on content that was not changed by AI |
| A rejected ad | Read the platform's reason, correct the cause, resubmit once. Never rename, duplicate or disguise it to get through |

## Rights

- **Music**: the songs offered inside the apps are not licensed for business use. [Instagram's licensed library](https://www.facebook.com/business/help/402084904469945) is for personal, non-commercial use; [TikTok's licences](https://support.tiktok.com/en/business-and-creator/creator-and-business-accounts/commercial-use-of-music-on-tiktok) outside its Commercial Music Library do not cover commercial content. Use Meta's Sound Collection, TikTok's commercial library, or a bought licence that names advertising if the piece will run as an ad. (Read on 2026-12-12.)
- **People**: written agreement of anyone recognisable, naming the uses (post, ad, website), the duration and the countries. For a minor, from the parents.
- **Customer content**: a photo in which the brand is tagged still belongs to its author. Ask in writing before reposting or using it in an ad.
- **Brands and films**: no logo, character or extract without permission.

Keep the proof of each agreement where `marketing/context.md`, "Proofs we may use", says.

## Stop and send to a professional

Health or medical claims; credit, investment, insurance; alcohol, gambling, tobacco; children as the audience; political or social-issue advertising; contests with a prize; a formal complaint or a letter from a lawyer or an authority; transfer of customer data to another company. Prepare the facts and the source, do not decide.

## What countries are covered

| Covered by the references | Read on |
|---|---|
| European Union, with details for France | 2026-12-12 |
| United States (federal rules only) | 2026-12-12 |
| United Kingdom, Switzerland: e-mail, advertising labels or reviews only, as marked | 2026-12-12 |

Anywhere else, or for a state, canton or sector rule: look for the national authority's page, cite it, and say that nothing was checked if it was not found. "Nothing found" is never "allowed".

## What to tell the owner

One line per problem: the words concerned, why, the corrected version, the source. "We cannot write 'number 1 in town' without a ranking that says it. I wrote '9 customers out of 31 mention the welcome' instead." If all is well, say it in one sentence, with the countries it was checked for.

## Reference Guide

| Topic | Reference | When to consult |
|---|---|---|
| **Claims, prices, reviews, paid partnerships** | [claims-endorsements.md](references/claims-endorsements.md) | Questions 1 to 3 |
| **AI content** | [ai-disclosure.md](references/ai-disclosure.md) | Question 4, and automated replies |
| **Personal data and consent** | [privacy-consent.md](references/privacy-consent.md) | Question 5 |
| **Ad policies, sensitive subjects, politics** | [platform-policies.md](references/platform-policies.md) | Question 6, rejected ads |

| Template | Goes to |
|---|---|
| [pre-publish-check.md](references/templates/pre-publish-check.md) | `marketing/campaigns/<campaign>/compliance.md` |
