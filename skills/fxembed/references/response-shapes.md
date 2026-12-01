# FxEmbed API v2 response fields

Field names come from the live OpenAPI specs (`/2/openapi.json` on each host). Many fields are optional or `null`. Read them with `?.` / `// empty`.

## Post envelope (`/2/status`, `/2/thread`, `/2/conversation`)

```jsonc
{
  "code": 200,
  "status": { /* status or tombstone */ },
  "thread": [ /* statuses, or null */ ],
  "author": { /* user */ },
  "replies": [ /* conversation only */ ],
  "cursor": { "top": null, "bottom": "..." } // conversation only
}
```

## Status (`type: "status"`)

| Field | Notes |
| --- | --- |
| `id`, `url`, `text` | `text` is display text with links expanded |
| `created_at`, `created_timestamp` | String date; Unix seconds |
| `likes`, `reposts`, `replies`, `quotes` | Numbers |
| `views`, `bookmarks` | X only; can be `null` |
| `author` | User (below) |
| `reposted_by` | `{ id, name, screen_name, avatar_url, url }` when the item is a repost in a timeline, else `null` |
| `replying_to` | `{ screen_name, status, url, profile_url, display_name }` or `null`; `status` is the parent post id |
| `quote` | Nested status or tombstone |
| `media` | See below |
| `poll` | `{ choices: [{ label, count, percentage }], total_votes, ends_at, time_left_en }` |
| `translation` | `{ text, source_lang, source_lang_en, target_lang, provider }`; only when `lang` is sent and a translation exists |
| `community_note` | `{ text, facets }` (X) |
| `article` | `{ id, title, preview_text, cover_media, content, media_entities, created_at, modified_at }` for X long-form articles |
| `is_note_tweet` | `true` for long X posts |
| `raw_text` | `{ text, display_text_range, facets }` for exact text and entity positions |
| `lang`, `possibly_sensitive`, `source`, `embed_card` | Metadata |
| `provider` | `"twitter"` or `"bluesky"` |
| `cid`, `at_uri` | Bluesky only |

## Media (`status.media`)

| Field | Shape |
| --- | --- |
| `photos[]` | `{ id, type ("photo" or "gif"), url, width, height, altText, format, transcode_url }` |
| `videos[]` | `{ id, type ("video" or "gif"), url, thumbnail_url, width, height, duration, filesize, formats[] }` |
| `videos[].formats[]` | `{ container ("mp4", "webm", "m3u8"), codec, bitrate, url, size, width, height }` |
| `all[]` | Photos, GIFs, and videos in post order |
| `mosaic` | One combined image of several photos: `{ type: "mosaic_photo", formats: { jpeg, webp } }` |
| `external` | Embedded external video (for example YouTube) |
| `broadcast` | X live broadcast (`state`: `LIVE` or `ENDED`) |

To get a downloadable video file, pick the highest `bitrate` entry where `container == "mp4"`. Fall back to `videos[].url`.

## Tombstone (`type: "tombstone"`)

`{ provider, reason, message, id?, url?, author? }`. `reason` is one of `deleted`, `suspended`, `private`, `blocked`, `unavailable`. It can appear as `status`, as `status.quote`, or inside `thread`.

## User (`user`, `author`, list `results`)

`id`, `name`, `screen_name`, `url`, `avatar_url`, `banner_url`, `description`, `raw_description`, `location`, `website: { url, display_url }`, `joined`, `protected`, `followers`, `following`, `statuses`, `media_count`, `likes`, `birthday`, `verification: { verified, type }`, and `about_account` (only when asked for).

## Grouped timeline entry (`groupthreads`)

`{ type: "thread", conversation_id, statuses[], all_status_ids[], truncated }`.

## Trends

`{ code, timeline_type, trends: [{ name, rank, context }], cursor }`.
