---
name: spark-ads
description: Advertising with a real TikTok post, from the business's own account or a creator's, authorisation codes and their duration, visibility of the post, what cannot be changed afterwards
when-to-use: The user wants to put money behind a video, use a creator's video, or an ad fails because of its identity or authorisation
---

# Spark Ads

Verified: 2026-12-12 | Refresh: 30d | Sources: https://ads.tiktok.com/resources/help/article/spark-ads, https://ads.tiktok.com/resources/help/article/how-to-create-spark-ads-for-smart-campaigns-on-tiktok-ads-manager, https://ads.tiktok.com/resources/help/article/spark-ads-creation-guide, https://business-api.tiktok.com/portal/docs/create-spark-ads/v1.3, https://business-api.tiktok.com/portal/docs/aigc-self-disclosure-toggle/v1.3

A Spark Ad is a normal ad whose content is a TikTok post. Views, likes, comments, shares and new followers stay on the post after the campaign.

It is close to the default now. TikTok has withdrawn the invented identity (a name and picture typed in the ad tool) for ads shown on TikTok. A business without a TikTok account must create or link one before advertising there.

## Pull or push

| | Pull: an existing post | Push: a new post made from the ad tool |
|---|---|---|
| Source | The linked account, an account authorised in Business Center, or a creator's code | A video file, published under the linked or authorised account |
| Choose it when | The post already works, or shows a real customer or creator | The video is made for the ad |
| Visible on the profile | Yes. A private post becomes public and cannot go back during the promotion | By default no: "show through ads only" is on for ads created by API since 2026-01-27 |

With the API, `dark_post_status` decides the second column of a push. Do not leave it to the default: if the user expects to see the video on the profile, or does not want it there, set it and say which.

## A creator's post

1. Rights and payment are settled first, in writing: `marketing-influencer`.
2. The creator opens the post, three dots, Ad settings, turns on the authorisation, chooses 7, 30, 60 or 365 days, and copies the code.
3. **The duration must cover the whole campaign**, its possible extension included. Ask for the longer one before launch: renewing later depends on the creator.
4. Bind the code with `tt_video_authorize_apply`, then read the post and the account to use with `tt_video_info_get` or `tt_video_list_get`. Keep the end date of the authorisation in the campaign's file.
5. A duet or a stitch needs the codes of both creators.

The code gives the right to use someone's post: pass it to the tool only, never write it in a report, a log or a capture.

For an account authorised in Business Center, no code is needed: `identity_get` lists the usable accounts, `identity_video_get` their posts.

## What is fixed afterwards

| Cannot be done | So, before launching |
|---|---|
| Changing the caption of an authorised post | Read it: spelling, price, date, commercial mention |
| Deleting the post while it is used as an ad | Make sure the owner accepts it staying online |
| Making it private during the promotion | Same |
| Using a post longer than 10 minutes, or one that TikTok has banned | Check both |

Commercial and AI disclosure: the advertiser's "AI-generated" toggle exists only for ads that are not Spark Ads. For a Spark Ad the label is on the post itself, so it has to be set in TikTok when the post is published. What must be disclosed is in `marketing-compliance`.

## Reading the results

- Clicks are not counted alike. A non-Spark ad counts taps on the name and picture as paid clicks; a Spark Ad counts them apart, as profile visits. A lower click rate on a Spark Ad is therefore not a weaker ad: compare the cost per result.
- Followers and comments gained are worth reporting, not worth a budget decision.
- Comments on the post are public and go on after the campaign: plan who answers (`marketing-organic-social`).

## "Put 300 euros behind this video"

It covers one campaign with this video, switched on, up to 300 EUR. No other video, no other campaign.

What it leaves open, with the choice to make and report:

| Open | Choice |
|---|---|
| Period | Ask if absent |
| Objective | Sales in Smart+ if orders are counted by the pixel; lead generation for contacts; a manual traffic campaign only when nothing else can be counted, saying that it will bring visits, not a proof of sales |
| Audience | Firm place and legal age, the rest open |
| Placements, attribution windows, bid | TikTok's defaults |
| Link | The page of the product shown in the video |

The "Promote" button of the TikTok app is another, simpler product; the agent does not drive it.
