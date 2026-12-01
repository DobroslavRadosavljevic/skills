# FxEmbed API v2 endpoints

All endpoints are `GET`, return JSON, and need no auth. Every body has `code` (it mirrors the HTTP status). Errors have `message`. Lists have `results` and `cursor: { top, bottom }`; send `cursor.bottom` back as `?cursor=` for the next page.

Truthy flags (`about_account`, `with_replies`, `groupthreads`) accept `1`, `true`, `yes`, `on`, or an empty value.

`lang` asks for inline translation (X: ISO 639-1 or 639-5 such as `en`, `es`, `zh-cn`; Bluesky: ISO 639-1 or BCP 47). It never filters results.

## X/Twitter: `https://api.fxtwitter.com`

`<id>` is the numeric post id (2–20 digits). `<handle>` is the username without `@`, or `id:<numeric user id>` (for example `id:783214`).

| Endpoint | Returns | Query parameters |
| --- | --- | --- |
| `/2/status/<id>` | `status`, `thread`, `author` | `about_account`, `lang` |
| `/2/thread/<id>` | Same, with `thread` filled (author's self-thread) | `about_account`, `lang` |
| `/2/conversation/<id>` | `status`, `thread`, `replies`, `author`, `cursor` | `ranking_mode` (`likes` default, `recency`), `cursor`, `about_account`, `lang` |
| `/2/status/<id>/reposts` | Users who reposted (`results`) | `count` (1–100, default 20), `cursor` |
| `/2/profile/<handle>` | `user` (`reason: "suspended"` on suspended users) | `about_account` |
| `/2/profile/<handle>/about` | `about_account` only (country, account source) | — |
| `/2/profile/<handle>/statuses` | Posts (`results`) | `count` (1–100, default 20), `cursor`, `since`, `with_replies`, `groupthreads`, `lang` |
| `/2/profile/<handle>/media` | Posts with media | `count`, `cursor`, `lang` |
| `/2/profile/<handle>/articles` | Long-form articles | `count`, `cursor`, `lang` |
| `/2/profile/<handle>/followers` | Users | `count` (1–100, default 20), `cursor` |
| `/2/profile/<handle>/following` | Users | `count`, `cursor` |
| `/2/trends` | `timeline_type`, `trends: [{ name, rank, context }]` | `type` (`trending`), `count` (1–50, default 20) |

**Unavailable (return `503`, do not call):** `/2/search`, `/2/search/users`, `/2/typeahead`, `/2/status/<id>/quotes`.

### `since` on `/statuses`

Unix time in seconds (or ms when the value is 1e12 or more). Without `cursor`, the API returns **204 No Content** when no post is newer than `since`. Use it to poll a user cheaply for new posts. A `404` here is usually a brief upstream error, not "no posts": retry it.

### `groupthreads`

`results` becomes a mix of `type: "status"` and `type: "thread"` entries. A thread entry groups an author's consecutive self-replies.

## Bluesky: `https://api.fxbsky.app`

`<handle>` is a handle (`bsky.app`, `user.bsky.social`) or a DID (`did:plc:...`). `<rkey>` is the record key: the last part of `bsky.app/profile/<handle>/post/<rkey>` or of the `at://` URI.

| Endpoint | Returns | Query parameters |
| --- | --- | --- |
| `/2/status/<handle>/<rkey>` | `status`, `thread`, `author` | `lang` |
| `/2/thread/<handle>/<rkey>` | Same, with the post chain | `lang` |
| `/2/conversation/<handle>/<rkey>` | Plus direct `replies`, `cursor` | `ranking_mode`, `cursor`, `count` (1–100, default 20), `lang` |
| `/2/status/<handle>/<rkey>/reposts` | Users | `count`, `cursor` |
| `/2/status/<handle>/<rkey>/likes` | Users | `count`, `cursor` |
| `/2/profile/<handle>` | `user` | — |
| `/2/profile/<handle>/statuses` | Posts | `count`, `cursor`, `since`, `with_replies`, `groupthreads`, `lang` |
| `/2/profile/<handle>/media` | Posts with media | `count`, `cursor`, `lang` |
| `/2/profile/<handle>/likes` | Posts the user liked (can be `401`) | `count`, `cursor`, `lang` |
| `/2/profile/<handle>/followers` | Users | `count`, `cursor` |
| `/2/profile/<handle>/following` | Users | `count`, `cursor` |
| `/2/search` | Posts | `q` (required), `feed` (`latest` default, `top`, `media`), `count` (1–100, default 30), `cursor`, `lang` |
| `/2/search/users` | Users | `q` (required), `count` (default 30), `cursor` |
| `/2/typeahead` | `users` (no topics or events on Bluesky) | `q`, `count` (1–50, default 8) |
| `/2/trends` | `trends` | `type` (`trending` default, `suggested`), `count` (1–50) |

Bluesky search notes: `cursor.top` is always `null`. `feed=media` filters the current page only, so a page can have fewer items than `count`.

## Status codes

| Code | Meaning | What to do |
| --- | --- | --- |
| 200 | OK | Still check `status.type` for `"tombstone"` |
| 204 | No post newer than `since` | Nothing new |
| 400 | Bad path or query (for example a non-numeric id, `count` out of range, empty `q`) | Fix the input; no retry |
| 401 | Private or unavailable post; Bluesky likes not public | Report it; no retry |
| 404 | Not found, suspended, or empty list | Retry up to 3 times (X timelines often give a brief `404`), then report |
| 500 | Upstream or processing error | Retry with backoff (1 s, 3 s) |
| 503 | X search is off, or Bluesky upstream timeout | X search: do not retry. Bluesky: retry once |

Rate limit: 1000 requests per minute per IP.
