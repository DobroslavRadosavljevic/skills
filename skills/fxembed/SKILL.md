---
name: fxembed
description: "Read public X/Twitter and Bluesky data as JSON with the free FxEmbed API v2 (api.fxtwitter.com, api.fxbsky.app), no API key and no login. Use when an agent must read a tweet/X post or Bluesky post from a URL, get post text, author, counts, photos, video MP4 URLs, polls, quotes, community notes, articles, translations, unroll a thread, read replies, get a user profile, list a user's posts, media, followers, or following, get trends, search Bluesky, or build fxtwitter.com / fixupx.com / fxbsky.app embed links (d., g., m., t. prefixes, /photo/n, /en). Also use when the user mentions FxEmbed, FxTwitter, FixupX, or FxBluesky."
---

# FxEmbed API

FxEmbed is a free, open-source (MIT) service. Its JSON API reads public X/Twitter and Bluesky data. It needs no key, no login, and no special header. Snapshot: API v2 (`2.0.0`), checked 2026-12.

- X/Twitter host: `https://api.fxtwitter.com/2/...`
- Bluesky host: `https://api.fxbsky.app/2/...`
- Live OpenAPI specs (the source of truth): `https://api.fxtwitter.com/2/openapi.json` and `https://api.fxbsky.app/2/openapi.json`
- Docs: https://docs.fxembed.com/api/introduction/

## Workflow

1. Map the user's URL to an endpoint. Remove the query string first (`?s=20&t=...`).

   | Input URL | API call |
   | --- | --- |
   | `x.com/<user>/status/<id>` (also `twitter.com`, `fxtwitter.com`, `fixupx.com`) | `GET api.fxtwitter.com/2/status/<id>` |
   | `x.com/<user>` | `GET api.fxtwitter.com/2/profile/<user>` |
   | `bsky.app/profile/<handle>/post/<rkey>` | `GET api.fxbsky.app/2/status/<handle>/<rkey>` |
   | `bsky.app/profile/<handle>` | `GET api.fxbsky.app/2/profile/<handle>` |

   The X post id is the numeric part after `/status/` (2–20 digits). The Bluesky `rkey` is the last path part. A Bluesky handle can also be a DID (`did:plc:...`).
2. Pick the endpoint for the job. All endpoints, parameters, and limits: [endpoints.md](references/endpoints.md).
   - One post: `/2/status/...`. A whole thread by the same author: `/2/thread/...`. Thread plus replies: `/2/conversation/...`.
   - A user's posts: `/2/profile/<handle>/statuses`. Only posts with media: `/media`.
3. Call it with a timeout. Read the JSON `code` field, not only the HTTP status.
4. Read only the fields you need. Field guide: [response-shapes.md](references/response-shapes.md).
5. For lists, page with `cursor`: send the last `cursor.bottom` as `?cursor=`. Stop when `cursor.bottom` is `null`, when a page has no new items, or when you have enough.

## Quick Reference

```bash
# One X post: text, author, counts
curl -s --max-time 15 https://api.fxtwitter.com/2/status/20 \
  | jq '{code, text: .status.text, by: .status.author.screen_name, likes: .status.likes}'

# Best MP4 of each video in a post
curl -s --max-time 15 https://api.fxtwitter.com/2/status/<id> \
  | jq -r '.status.media.videos[]? | (.formats // [] | map(select(.container=="mp4")) | max_by(.bitrate).url) // .url'

# User profile (handle without @, or id:<numeric id>)
curl -s --max-time 15 https://api.fxtwitter.com/2/profile/id:12 | jq '.user | {name, screen_name, followers}'

# Latest 20 posts, then the next page
curl -s --max-time 15 'https://api.fxtwitter.com/2/profile/jack/statuses?count=20' | jq '.cursor.bottom'
curl -s --max-time 15 'https://api.fxtwitter.com/2/profile/jack/statuses?count=20&cursor=<bottom>'

# Bluesky post
curl -s --max-time 15 https://api.fxbsky.app/2/status/bsky.app/<rkey> | jq '.status.text'
```

```ts
const res = await fetch(`https://api.fxtwitter.com/2/status/${id}`, { signal: AbortSignal.timeout(15_000) });
const body = await res.json();
if (body.code !== 200) throw new Error(`FxTwitter ${body.code}: ${body.message ?? "no message"} (post ${id})`);
if (body.status.type === "tombstone") throw new Error(`Post ${id} unavailable: ${body.status.reason}`);
```

## Core Judgment

- **Check for a tombstone.** A deleted, private, suspended, or blocked post can come back as `status.type: "tombstone"` with `reason` and `message`. Quoted posts (`status.quote`) can be tombstones too.
- **Reposts are in user timelines.** In `/profile/<handle>/statuses`, a repost has the original author in `author` and the reposter in `reposted_by`. Filter on `reposted_by == null` to get only the user's own posts.
- **`count` is a hint.** A page can hold more or fewer items than `count`. Do not use the page size to decide when to stop.
- **Upstream errors are often brief.** A `404 User not found`, a `404` with empty `results`, or a `500` can pass on the next try. The same X timeline request can give `404` and then `200` a second later. Retry up to 3 times with a short backoff (1 s, 2 s, 4 s) before you report a failure. A `400` will not pass on retry: fix the input.
- **X timeline paging can stop early.** A `cursor` page can keep returning `404` with empty `results`. After the retries, report "more posts not available now". Do not report "no more posts".
- **X search does not work.** `/2/search`, `/2/search/users`, `/2/typeahead`, and `/2/status/<id>/quotes` on api.fxtwitter.com return `503`. Do not call them. Bluesky search exists but can return `500` with an empty list.
- **Translation is optional.** `lang=<code>` adds `status.translation` only when a translation is available. Do not expect it.
- **Rate limit: 1000 requests per minute per IP.** Batch work with a small concurrency limit (about 5 at a time). For more volume, self-host FxEmbed.
- **Public data only.** FxEmbed cannot read protected accounts, DMs, or bookmarks, and it cannot post, like, or follow.
- **Data is not stable.** Counts and text change. Store the fetch time with any saved data.

## Embed Links (no API call)

To share a post so it previews well in chat apps, rewrite the host: `twitter.com` → `fxtwitter.com`, `x.com` → `fixupx.com`, `bsky.app` → `fxbsky.app`. Modifiers:

- `d.` prefix (or `.mp4` / `.jpg` suffix): direct media file.
- `g.` prefix: gallery (media and author only). `m.` prefix: photo mosaic. `t.` prefix: text only.
- `/photo/<n>` or `/video/<n>` suffix (starts at 1): one media item.
- `/<lang>` suffix (for example `/en`): translated text.

Example: `https://d.fixupx.com/<user>/status/<id>` gives the post's media file. These links are for people and chat apps. Agents read data from the JSON API.

## Verification

- Smoke test: `curl -s --max-time 15 https://api.fxtwitter.com/2/status/20 | jq .code` prints `200`.
- When an endpoint or field is in doubt, read the live OpenAPI spec. Do not guess.

Report which endpoints you called and any retries or tombstones.
