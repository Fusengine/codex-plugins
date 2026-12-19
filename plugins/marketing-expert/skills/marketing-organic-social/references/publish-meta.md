---
name: publish-meta
description: Publishing on Instagram (image, reel, story, carousel) and on a Facebook Page (text, link, photo, video) through Treg - getting the file on a public address, the calls, the AI and partnership labels, scheduling, reading back
when-to-use: A request to publish on Instagram or on a Facebook Page
---

# Publish on Instagram and Facebook

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.facebook.com/documentation/instagram-platform/content-publishing, https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media, https://developers.facebook.com/documentation/pages-api/posts, https://developers.facebook.com/documentation/development/graph-api/changelog/version27.0, https://github.com/superdesigndev/treg (`src/treg/catalog/instagram.yaml`, `facebook.yaml`, their `.extended.yaml`, `src/treg/routers/media.py`, `src/treg/application/media.py`)

## The file needs a public address

Meta fetches the image or video itself: it cannot read a file on the user's computer, behind a password, or on a link that expires within minutes.

| Situation | Do |
|---|---|
| The file is already online (the business's website) | Use its direct address, ending in `.jpg` or `.mp4` |
| 30 MB at most, and `TREG_TOKEN` is in the environment | Host it with Treg for 7 days (below) |
| Otherwise | Ask the user to put it on their website or a storage that gives a direct link, and to send the address |

```bash
printf 'header = "X-Treg-Token: %s"\n' "$TREG_TOKEN" |
  curl -sS -K - -H 'Content-Type: image/jpeg' --data-binary @photo.jpg https://treg.to/media
```

The answer holds `url` and `expires_at`. Anyone with that address can open the file until then: nothing confidential, and only for a file that is about to be published. Read in Treg's source, not tested. With a personal token, add the header `X-Treg-Org: <team's short name>`. Check any address with `curl -sSI <address>`: status 200 and the right `Content-Type`. Codex's default sandbox blocks the network for both commands: request the approval once, and do not retry around a refusal.

## Instagram

Professional account only. Find its id in `marketing/accounts.md`.

1. **Allowance**: `instagram.x.user-content-publishing-limit` with `fields=quota_usage,config`. Meta's page says 100 posts per 24 hours in one place and 50 for carousels in another; a carousel counts as one.
2. **Prepare**: `instagram.instagram.media.container.create`.

| Post | Parameters |
|---|---|
| Image | `image_url`, `caption`, `alt_text` |
| Reel | `media_type=REELS`, `video_url`, `caption`, `cover_url` or `thumb_offset`, `share_to_feed=true` |
| Story | `media_type=STORIES`, `image_url` or `video_url`; no caption |
| Carousel | One call per item with `is_carousel_item=true`, no caption; then one call with `media_type=CAROUSEL`, `children=<id>,<id>`, `caption`. Meta allows 20 items, Treg's catalog says 10: stay at 10 |

3. **Wait**: `instagram.instagram.media.container.status` with `fields=status_code,status`, once a minute, 5 minutes at most, until `FINISHED`. `ERROR` is final: read the reason, correct, prepare again. A prepared post expires after 24 hours.
4. **Publish**: `instagram.instagram.post.publish` with `creation_id`. This is the step that makes it public.
5. **Read back**: `instagram.x.media` with `fields=id,caption,permalink,media_product_type,timestamp`.

### Labels

Meta accepts them at step 2, on the carousel and not on its items:

| Label | Parameter | Condition |
|---|---|---|
| Made with AI | `is_ai_generated=true` | Both connection methods, since June 2026. Read back with the same name in `fields` |
| Paid partnership | `is_paid_partnership=true` | "Facebook Page tools" connection only |

Treg's catalog does not list them yet. Pass them anyway. If the call is refused because of them, prepare the post again without them, with the mention as the first words of the caption (and on the image when possible), publish, and ask the user to switch the label on in the app straight away. A post that needs a label never goes out without a mention.

### Not possible here

Images other than JPEG (convert first), filters, shopping tags, music from the app's library, scheduling, correcting a caption, deleting. The user does the last two in the app.

## Facebook Page

The connection acts on the Page chosen when it was made. In the tools, `page_id` can be `me`.

| Post | Tool | Main fields |
|---|---|---|
| Text, link | `facebook.facebook.page.post.create` | `message`, `link` |
| Photo | `facebook.facebook.page.photo.create` | `url`, `caption` |
| Several photos (10 at most) | Each photo with `published=false`, then `page.post.create` with `attached_media=[{"media_fbid":"<id>"}]` | `message` on the post |
| Video, reel | `facebook.facebook.page.video.create`, level `manage` | `file_url`, `title`, `description`; query `fields=id,permalink_url` |

- **Schedule**: `published=false` and `scheduled_publish_time` in seconds, from 10 minutes to 30 days ahead according to Meta.
- **Read back**: `facebook.x.post` with `fields=message,permalink_url,created_time`. A video is accepted before it is ready: look again after a few minutes.
- **Correct**: `facebook.x.post-update`. **Delete**: `facebook.x.post-delete`, only if asked.
- **AI label**: Meta added it to Page posts in version 27.0 of its interface; Treg calls version 25.0. Put the mention in the text, and have the user switch the label on in the app.
- **Paid partnership**: set by the user in the app.

Permission refused: the level is too low, or no Page was selected on treg.to.
