---
name: publish-tiktok
description: Publishing a video on TikTok through Treg, step by step - what the account allows, the call, sending the file, reading the state, and why a post may stay private
when-to-use: A request to publish a video on TikTok or to send it as a draft
---

# Publish on TikTok

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.tiktok.com/docs/en/content-sharing-guidelines, https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post, https://developers.tiktok.com/docs/en/content-posting-api-reference-query-creator-info, https://developers.tiktok.com/docs/en/content-posting-api-reference-get-video-status, https://developers.tiktok.com/docs/en/content-posting-api-media-transfer-guide, https://github.com/superdesigndev/treg (`src/treg/catalog/tiktok.yaml`)

## Public or private?

TikTok's rule today: an app that TikTok has not audited can publish only for the creator's eyes (`SELF_ONLY`), for at most 5 users in 24 hours, and only on accounts that are themselves set to private. The app used here is Treg's, and nothing read says whether it is audited.

So the first call tells you more than any page:

| What happens | Meaning | Do |
|---|---|---|
| `creator.info` lists `PUBLIC_TO_EVERYONE`, the post goes out and gets a public id | The app may publish publicly | Report the link |
| Error `unaudited_client_can_only_post_to_private_accounts` | Not audited, and the account is public | Do not ask the user to make the account private: it would hide all their videos. Send a draft instead (below) |
| `PUBLISH_COMPLETE`, but no public id after some hours | Private, or still in moderation | Read it back as private until the opposite is seen |

If a post stays private, the user can make it public: the account must be public, then the video's own privacy set to "Everyone", in the app.

## Steps

1. **`tiktok.tiktok.creator.info`**, every time. It returns the account's nickname, the visibilities allowed, the maximum duration, and whether comments, duets and stitches are switched off. Check the nickname against `marketing/accounts.md`. If it says that no more posts can be made for now, stop and report.
2. **File**: MP4, shorter than the maximum duration returned. Exact size in bytes: `wc -c < <file>`.
3. **`tiktok.tiktok.video.publish.init`** with a fresh `idempotency_key` and:

```json
{
  "post_info": {
    "title": "<caption, hashtags included>",
    "privacy_level": "PUBLIC_TO_EVERYONE",
    "disable_comment": false,
    "disable_duet": false,
    "disable_stitch": false,
    "video_cover_timestamp_ms": 1000,
    "is_aigc": false,
    "brand_content_toggle": false,
    "brand_organic_toggle": true
  },
  "source_info": { "source": "FILE_UPLOAD", "video_size": 8388608, "chunk_size": 8388608, "total_chunk_count": 1 }
}
```

| Field | Choose |
|---|---|
| `privacy_level` | One of the values returned by step 1, nothing else |
| `is_aigc` | `true` if the AI test of `marketing-compliance` says declare |
| `brand_organic_toggle` | `true` for the business's own product: shown as "Promotional content" |
| `brand_content_toggle` | `true` when promoting someone else: "Paid partnership". Cannot be private. Both true: "Paid partnership" |

Up to 64 MB, the file goes in one piece, as above. Beyond that: pieces of 10 MB, `total_chunk_count` = size divided by piece, rounded down, the last piece carrying the rest.

4. **Send the file** to the `upload_url` received, directly, within the hour:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -X PUT -H 'Content-Type: video/mp4' \
  -H "Content-Range: bytes 0-$((size-1))/$size" --data-binary @"$file" "$upload_url"
```

201 means that everything has arrived (206 after a piece that is not the last). Set `file`, `size` and `upload_url` in the same command. The address is a temporary key: it goes nowhere else, neither in a file, nor in the log, the report or a capture.

5. **`tiktok.tiktok.publish.status`** with the `publish_id`, every 20 seconds or so, for 9 minutes at most. `FAILED` comes with its reason. `PUBLISH_COMPLETE` with an id in `publicaly_available_post_id` (TikTok's own spelling) is a public post: `https://www.tiktok.com/@<username>/video/<id>`. TikTok gives that id only once moderation has finished, usually within a minute, sometimes after a few hours.
6. **Read back** with `tiktok.tiktok.user.videos`: caption and link.

## As a draft

`tiktok.tiktok.video.inbox.init` takes only `source_info`. The video arrives in the user's TikTok inbox; they write the caption, set labels and visibility, and publish. TikTok drops it after 24 hours. Use it when the user wants to finish it, when the connection has the draft level, or when the public route is closed. Give them the caption and the settings to switch on, ready to copy.

## Limits

- About 15 posts per account per 24 hours through this route, all apps together; the figure varies.
- No link, logo or promotional text added on the video.
- Music: confirm the rights before sending (`marketing-compliance`, "Rights"). A song added later in the app is a choice of the user.
- TikTok expects the person to see the content and agree before it is sent. The user's request is that agreement: never send what they have not asked for.
- TikTok's intended use excludes tools that only serve to fill one's own accounts. That is a matter between TikTok and the app's publisher, but it can close the route one day.
- Photo posts: withdrawn from Treg's catalog.
- Undo: deleted or hidden by the user in the app; no tool for it here.
