---
name: publish-linkedin
description: Publishing on a member's LinkedIn profile through Treg - headers, text format, link, image and video, why the result cannot be read back, and what to do for a company page
when-to-use: A request to publish on LinkedIn
---

# Publish on LinkedIn

Verified: 2026-12-12 | Refresh: 30d | Sources: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2026-11, https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/little-text-format?view=li-lms-2026-11, https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/images-api?view=li-lms-2026-11, https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/videos-api?view=li-lms-2026-11, https://learn.microsoft.com/en-us/linkedin/marketing/versioning?view=li-lms-2026-11, https://www.linkedin.com/help/linkedin/answer/a1627083, https://github.com/superdesigndev/treg (`src/treg/catalog/linkedin.yaml`, `src/treg/mcp.py`)

## Who speaks

The connection posts **as the person** who signed in, never as the company page. So write in the first person, and check that this person agrees to say it: the user's request must name their own profile. "Publish on our LinkedIn page": prepare the text and the file, the user pastes them.

## Steps

1. **`linkedin.linkedin.user.profile`**: `sub` gives the author, `urn:li:person:<sub>`. Compare the name with the request.
2. **Headers** on every `/rest/` call: `LinkedIn-Version: 202611` and `X-Restli-Protocol-Version: 2.0.0`. Treg's catalog still shows `202601`, which stops on 15 January 2027.
3. **Image or video**, if any (below).
4. **`linkedin.linkedin.user.post.create`**, with a fresh `idempotency_key`:

```json
{
  "author": "urn:li:person:<sub>",
  "commentary": "<text>",
  "visibility": "PUBLIC",
  "distribution": { "feedDistribution": "MAIN_FEED", "targetEntities": [], "thirdPartyDistributionChannels": [] },
  "lifecycleState": "PUBLISHED",
  "isReshareDisabledByAuthor": false
}
```

Status 201: accepted.

5. **Ask the user to look.** The post's number is in a response header that the tool does not pass on, and no tool here reads the member's posts. Report: "accepted by LinkedIn, not read back", and ask for the link to fill the calendar.

After a timeout, do not send again: `call_result` first, then the user's own look at their profile. A second post would be visible to everyone.

## Text

LinkedIn reads some characters as commands. Put a backslash before each of these when they are plain text: `| { } @ [ ] ( ) < > # \ * _ ~`. An unescaped bracket can cut the post.

- Hashtag: leave `#word` without a backslash.
- Mention: `@[Name](urn:li:person:<id>)`, only with the id in hand.
- In JSON the backslash is doubled: `"Open on Saturday \\(10 am\\)"`.

## Link

LinkedIn does not build the preview by itself: give it.

```json
"content": { "article": { "source": "https://example.com/page", "title": "<title>", "description": "<one sentence>", "thumbnail": "urn:li:image:<id>" } }
```

`thumbnail` comes from an image sent as below; without it, the post has no picture.

## Image

1. `linkedin.linkedin.image.upload.init` with `{"initializeUploadRequest": {"owner": "urn:li:person:<sub>"}}`: gives `uploadUrl` and `image`.
2. Send the whole file at once, straight away: `curl -sS -X PUT --data-binary @<file> "$upload_url"`. The address is a temporary key: never show it.
3. In the post: `"content": {"media": {"id": "urn:li:image:<id>", "altText": "<description>"}}`. JPG, PNG or GIF.

## Video

1. `linkedin.linkedin.video.upload.init` with the exact size in bytes: gives one address per part.
2. Send each part (`firstByte` to `lastByte`) and keep the `etag` header of each answer: `curl -sS -D - -o /dev/null -X PUT --data-binary @<part> "$upload_url" | grep -i '^etag:'`.
3. `linkedin.linkedin.video.upload.finalize` with the `etag` values in order, and the `uploadToken` received at step 1, empty if there was none.
4. Wait until LinkedIn has processed it. The state is read at `/rest/videos/<urn>`, which is not a catalogued tool: wait two minutes, then post. If the post is refused because the video is not ready, wait and try again: a refusal created nothing.
5. In the post: `"content": {"media": {"id": "urn:li:video:<id>", "title": "<title>"}}`.

## Labels

- **Brand partnership**: a switch in LinkedIn's own editor, for public posts only. Nothing found for this connection: start the text with "Ad" or the equivalent, or let the user publish.
- **AI**: a mention in the text when `marketing-compliance` asks for it.

## Limits

No like, comment, invitation or message in the member's name: LinkedIn bans unauthorised automation of them. Daily limits exist and are not published on the pages read. Correction and deletion: by the user.
