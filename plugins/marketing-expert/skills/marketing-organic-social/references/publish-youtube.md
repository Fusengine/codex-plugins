---
name: publish-youtube
description: Publishing a video or a Short on YouTube - why the usual Treg tool cannot send the file, the three routes that remain, the metadata to send, scheduling, thumbnail, captions, and reading back
when-to-use: A request to publish, schedule, correct or hide a YouTube video
---

# Publish on YouTube

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.google.com/youtube/data/reference/rest/v3/videos/insert, https://developers.google.com/youtube/data/reference/rest/v3/videos, https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol, https://developers.google.com/youtube/data/revision_history, https://docs.postiz.com/public-api/providers/youtube, https://docs.postiz.com/public-api/uploads/upload-from-url, https://github.com/superdesigndev/treg (`src/treg/mcp.py`, `src/treg/infra/upstream/relay.py`, `src/treg/routers/media.py`, `src/treg/catalog/youtube.yaml`, `postiz.yaml`)

## Why the file needs another route

YouTube answers the first call with the address where the file must be sent, and puts that address in a response header. The `call` tool of Treg's MCP server returns the status, the body and the cost, without the platform's headers: the agent never receives the address. YouTube also accepts the whole file in a single request, but through this tool the agent would have to write the video itself as text, which is not workable.

This was read in Treg's source, not observed. If a first call to `youtube.youtube.video.upload` does return an address, use it. An empty answer with status 200 created nothing.

| Route | Needs | The agent then does |
|---|---|---|
| 1. Treg's HTTP address | `TREG_TOKEN` in the environment (see [treg-setup.md](../../marketing-connect/references/treg-setup.md), "Sign in") | Everything |
| 2. Postiz | A Postiz account with the YouTube channel, connected to Treg; paid plan; the file on a public address | Everything |
| 3. YouTube Studio | The user drops the file, as private | Title, description, tags, date, visibility |

Take the first one whose condition is met, in this order. None of them has been tested with a real channel: say so the first time. Route 3 asks for nothing to install: for a single video, propose it rather than setting up 1 or 2.

Check the first condition without showing anything: `[ -n "${TREG_TOKEN:-}" ] && echo token`.

## Metadata

```json
{
  "snippet": { "title": "<100 characters at most>", "description": "<text>", "tags": ["<tag>"], "categoryId": "22", "defaultLanguage": "en" },
  "status": { "privacyStatus": "public", "selfDeclaredMadeForKids": false, "containsSyntheticMedia": false },
  "paidProductPlacementDetails": { "hasPaidProductPlacement": false }
}
```

| Field | Choose |
|---|---|
| `privacyStatus` | Always written. Left out, the video is **public** since November 2026. `unlisted` to show it by link first |
| `publishAt` | To schedule: ISO 8601 date, with `privacyStatus` at `private`. A past date publishes at once |
| `selfDeclaredMadeForKids` | Truthfully: is the video directed at children? |
| `containsSyntheticMedia` | `true` if realistic content was made or changed with AI (`marketing-compliance`) |
| `hasPaidProductPlacement` | `true` for a sponsor or a partner |

Subscribers are notified by default; add `notifySubscribers=false` for a correction or a re-upload. A Short is an ordinary upload: square or vertical, 3 minutes at most. `<` and `>` are refused in titles and descriptions. Titles for search: `$seo:seo-video`.

## Route 1: Treg's HTTP address

Same catalogued tool, same account, called over HTTP. There, Treg passes the platform's headers on (read in its source). Save this as `scripts/connect/youtube-upload.sh` in the user's project and reuse it:

```bash
#!/usr/bin/env bash
# Send a video to YouTube through Treg's HTTP address.
# Usage: youtube-upload.sh <video.mp4> <metadata.json> [--apply]   Without --apply, shows what would leave.
# Needs TREG_TOKEN in the environment; a personal token also needs TREG_ORG (the team's short name).
set -euo pipefail
video=$1 meta=$2
[ -n "${TREG_TOKEN:-}" ] || { echo "TREG_TOKEN is not set" >&2; exit 2; }
size=$(wc -c < "$video" | tr -d ' ')
type=$(file -b --mime-type "$video")
if [ "${3:-}" != "--apply" ]; then
  echo "Would upload $video ($size bytes, $type) with:"; cat "$meta"; exit 0
fi
base=${TREG_URL:-https://treg.to}
target="$base/call/youtube.youtube.video.upload?uploadType=resumable&part=id,snippet,status,paidProductPlacementDetails"
auth() {
  printf 'header = "X-Treg-Token: %s"\n' "$TREG_TOKEN"
  [ -z "${TREG_ORG:-}" ] || printf 'header = "X-Treg-Org: %s"\n' "$TREG_ORG"
}
answer=$(auth | curl -sS -K - -i -X POST "$target" \
  -H 'Content-Type: application/json; charset=UTF-8' \
  -H "X-Upload-Content-Length: $size" -H "X-Upload-Content-Type: $type" \
  --data-binary @"$meta" | tr -d '\r')
address=$(printf '%s\n' "$answer" | sed -n 's/^[Ll]ocation: //p' | head -1)
case "$address" in
  https://*.googleapis.com/*) ;;
  "") echo "No upload address received. Nothing was published. Answer:" >&2
      printf '%s\n' "$answer" | sed '/^$/,$!d' >&2; exit 1 ;;
  *) echo "Unexpected upload address, file not sent" >&2; exit 1 ;;
esac
printf 'url = "%s"\n' "$address" | curl -sS -K - -X PUT -H "Content-Type: $type" -T "$video"
```

- Codex's default sandbox blocks the network for commands: request the approval once, stating what is sent and where, and do not retry around a refusal.
- The token and the upload address pass through standard input: they appear neither in the command list nor in the output.
- The last line prints the video as YouTube created it; its `id` gives `https://www.youtube.com/watch?v=<id>`.
- Google's guide shows a sign-in header on the second request too, and the agent does not hold it. If that request is refused, nothing was published: go to route 2 or 3 and report it.
- Connection lost during the second request: look for the video with `youtube.youtube.channel.videos` before starting again.

## Route 2: Postiz

1. `postiz.postiz.channels.list`: the YouTube channel, not disabled.
2. `postiz.postiz.media.upload` with the public address of the video: gives `id` and `path`.
3. `postiz.postiz.channel.settings`, then `postiz.postiz.post.create` with `type` `now` or `schedule`. The description goes in `value[0].content`, the file in `value[0].image`, and in `settings`: `"__type": "youtube"`, `title`, `type` (`public`, `unlisted`, `private`), `selfDeclaredMadeForKids` (`"yes"` or `"no"`), `made_with_ai`, `tags`, `thumbnail`. Its page shows no field for a paid partnership: the user sets it in Studio.
4. `postiz.postiz.posts.list`: state and link.

## Route 3: YouTube Studio

Ask for one thing: "Drop the video in YouTube Studio, set to private, and send me its link." Then continue below.

## After the upload

Needs the `manage` level.

- **Title, description, tags, date, visibility**: `youtube.x.youtube-videos-update`. It replaces everything in the parts sent: read the current `snippet` and `status` first, change what is needed, and send them whole, `categoryId` included. `containsSyntheticMedia` is never returned by a reading: write it again each time `status` is sent, otherwise the declaration may be lost. The paid partnership goes in the part `paidProductPlacementDetails`.
- **Thumbnail**: `youtube.youtube.video.thumbnail.set` expects the raw image, which the MCP tool does not carry. The user puts it in Studio, unless route 1 or 2 is used: 2 takes it directly.
- **Captions**: same difficulty. YouTube makes automatic ones; the user corrects them in Studio.

## Read back

`youtube.youtube.video.detail` with `part=snippet,status,contentDetails`:

| Look at | Expected |
|---|---|
| `status.privacyStatus` | What was asked. An account of someone aged 13 to 17 defaults to private |
| `status.uploadStatus` | `processed`. `rejected` or `failed` comes with a reason |
| `snippet.title` | Complete |

The AI declaration is not returned by this reading: it is seen only in the answer to the upload, or on the page.

## Limits and undo

- 100 uploads a day for the whole Google project, which is Treg's: other users count.
- Undo: `privacyStatus` back to `private`, in scope if the user asks to take it down. Deletion is final: propose it.
