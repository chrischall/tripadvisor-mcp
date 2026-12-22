---
name: tripadvisor
description: TripAdvisor travel data via the Terra API through MCP. Use when the user asks to find hotels, restaurants, or attractions, look up a place's TripAdvisor rating/reviews/photos, compare places to stay or eat, or find what's near a location. Triggers on phrases like "find a hotel in", "best restaurants near", "TripAdvisor reviews for", "what's the rating of", "things to do in", or "attractions near me". Requires the @chrischall/tripadvisor-mcp package installed and the tripadvisor server registered (see Setup), plus a TripAdvisor Terra API key.
---

# tripadvisor-mcp

MCP server for the **TripAdvisor Terra API** — location search, details, photos, and reviews for hotels, restaurants, and attractions, exposed to Claude over stdio. (Terra is TripAdvisor's current API; the legacy Content API is sunset on 2026-08-31.)

- **npm:** [npmjs.com/package/@chrischall/tripadvisor-mcp](https://www.npmjs.com/package/@chrischall/tripadvisor-mcp)
- **Source:** [github.com/chrischall/tripadvisor-mcp](https://github.com/chrischall/tripadvisor-mcp)

<!-- fleet:setup -->
## Setup

### Hosted (claude.ai connector)

Add `https://mcp.nullnet.app/c/<account>/tripadvisor/mcp` as a custom connector in claude.ai (Settings → Connectors), with your mcp-host account name for `<account>`. Nothing runs on your machine, but your browser does: the hosted server reaches TripAdvisor through your signed-in tab, so the ContextMint Bridge steps below still apply.

### Local (Claude Code, Claude Desktop, any MCP client)

Claude Desktop: install the `.mcpb` from the [releases](https://github.com/chrischall/tripadvisor-mcp/releases).

Anywhere else, add it to `.mcp.json` in your project (or `~/.claude.json`):

```json
{
  "mcpServers": {
    "tripadvisor": {
      "command": "npx",
      "args": ["-y", "@chrischall/tripadvisor-mcp"]
    }
  }
}
```

| Variable | Required | What |
| --- | --- | --- |
| `TRIPADVISOR_API_KEY` | no | Your TripAdvisor Terra API key (create one at tripadvisor.com/developers). Needed by the ta_search_*/ta_get_* Terra tools; ta_web_get_location and ta_web_healthcheck work without it. |
| `TRIPADVISOR_CACHE_TTL` | no | Seconds to cache search responses (default: 300; `0` disables). |
| `TRIPADVISOR_STATIC_CACHE_TTL` | no | Seconds to cache details/photos/reviews (default: 3600; `0` disables). |
| `TRIPADVISOR_REQUEST_TIMEOUT_MS` | no | Per-request timeout for the optional browser bridge (default: 30000). |
| `TRIPADVISOR_DEBUG_LOG` | no | Set to `1` to log browser-bridge requests to stderr. |
| `TRIPADVISOR_WS_PORT` | no | Bridge port override (default: FETCHPROXY_WS_PORT, else 37149). Tests only. |
| `FETCHPROXY_WS_PORT` | no | Localhost concentrator port (default 37149). On one machine every MCP shares the concentrator, so move it for ALL of them or not at all. |
| `FETCHPROXY_WS_HOST` | no | Bind interface (default 127.0.0.1; a literal IP only, anything else is ignored). Keep on loopback — it exists for ONE topology: a hosted child in its own network namespace. |
| `FETCHPROXY_IDENTITY_DIR` | no | Where to store the long-term identity keypair (default ~/.fetchproxy/identity/; an absolute path only, anything else is ignored). Exists for a host that runs a separate child per caller, so they can share one identity. |

### Browser bridge (ContextMint Bridge)

TripAdvisor is reached through your own signed-in browser tab, so it needs the **ContextMint Bridge** extension (the renamed fetchproxy extension, same maintainer):

- **Install:** the Chrome Web Store and App Store listings (both as ContextMint Bridge) are not public yet. Until they are, install a build from [nullnet-app/contextmint-bridge releases](https://github.com/nullnet-app/contextmint-bridge/releases): for Chrome, verify the zip with `shasum -a 256 -c contextmint-bridge-chrome-<version>.zip.sha256` and load it unpacked (`chrome://extensions` → Developer mode → Load unpacked); for Safari, follow the bridge repo's README.
- **Sign in** to TripAdvisor in that browser and leave a tab open.
- **Pair once:** the first call prints an 8-digit pair code (`NNNN-NNNN`); check it matches the extension popup and approve. The approval persists.
- **Two browsers with the extension?** The other one prints a fresh pair code on every call while the call still succeeds. Do not approve those codes.
<!-- /fleet:setup -->

Only the two `ta_web_*` tools use the browser bridge. The six Terra API tools
need no browser, just `TRIPADVISOR_API_KEY`: get one at
[tripadvisor.com/developers](https://www.tripadvisor.com/developers). The free
**Discover** tier is pay-as-you-go (10 QPS, **10,000 calls/day**), and the
server caches responses in memory to stretch it. It must be a **Terra** key: a
legacy Content API key returns 403.

## Tools

| Tool | Use for |
| --- | --- |
| `ta_search_locations` | Find places by name — `query` required; filter with `category` (`RESTAURANT`/`ATTRACTION`/`HOTEL`), `country_code`, `geo_name`, `postal_code`, `locale`; page with `page`/`size` (max 20). Returns matches with a location `id`. |
| `ta_search_nearby` | Find places near a center — supply **one** of: `lat`+`lon`+`radius`, `location_id`+`radius`, or a `sw_lat`/`sw_lon`/`ne_lat`/`ne_lon` box (`unit` `MI`/`KM`); filter `category`, `min_rating`, `sort` (`distance`/`rating`), `include_photo`. |
| `ta_get_location_details` | Full listing for a location `id`: names, descriptions, address, coordinates, traveler ratings, phone, URLs. Optional `locale`. |
| `ta_get_locations` | Batch details for **multiple** ids (`ids: [..]`, 1–50) in one call — cheaper than repeated details; unknown ids are omitted. |
| `ta_get_location_photos` | Photos (multi-size URLs, source, dimensions). Page with `page`/`size`. |
| `ta_get_location_reviews` | Traveler reviews. Page with `page`/`size`. |
| `ta_web_healthcheck` | Diagnose the optional tripadvisor.com browser-bridge connection (ContextMint Bridge extension). Reports bridge role/port/timing and an actionable hint if it's not connected. |
| `ta_web_get_location` | Get a location's details (rating, review count, address, coordinates, phone, photo, URL) from its public TripAdvisor page via the browser bridge — **works without an API key**. Covers attractions/hotels/restaurants; no individual review text. |

## Response shape

`ta_search_locations`, `ta_search_nearby`, `ta_get_locations`,
`ta_get_location_details` and `ta_get_location_reviews` take
`view: "compact" | "full"`, and **`compact` is the default**: the slim rung is
what you get without asking for it. Pass `view: "full"` for TripAdvisor's whole
records.

The compact rung is not the same operation on all five:

- `ta_search_locations`, `ta_search_nearby` and `ta_get_locations` run a real
  field projection over each Terra location, keeping `id`, `name`, `category`
  (derived from the listing URL prefix), `geo`, `city`, `state`, `rating`,
  `review_count` and `url`, plus `distance_miles` / `distance_kilometers` on
  nearby results. `pagination` is preserved. On an unexpected shape the
  projection warns to stderr and returns the raw payload rather than a page of
  empties.
- `ta_get_location_details` and `ta_get_location_reviews` have no projection,
  so their compact rung strips image URLs (the rating-star icon on a detail
  record; reviewer avatars and per-review snapshots on reviews) and leaves
  everything else, descriptions, hours and review text included, exactly as
  TripAdvisor sent it.

The other three tools take no `view`, each for its own reason:

- `ta_get_location_photos`: its product **is** the image URLs. A photos item
  hangs its whole payload off the `photo` media key, so stripping would not
  shrink the response, it would empty it, leaving ids pointing at nothing.
- `ta_web_get_location`: the opposite case. It returns no upstream payload at
  all. The page parser already projects down to a dozen named fields, and the
  `image` among them is a deliberate pick from a page offering hundreds.
- `ta_web_healthcheck`: it reports a diagnosis it assembles itself, not a
  TripAdvisor record.

A rung that cannot change anything is worse than no parameter.

(This replaced an opt-in `compact: true` flag. Passing `compact` now does
nothing — zod drops the unknown key and you get the compact rung regardless,
which is what the flag used to ask for.)

## Workflow

1. `ta_search_locations` (or `ta_search_nearby`) to get a location `id`.
2. `ta_get_location_details` for ratings/address; `ta_get_location_reviews` and `ta_get_location_photos` for reviews and images.

Notes:
- Everything is **read-only** — Terra has no write endpoints.
- A `403`/`401` means the key isn't a valid Terra key (a legacy Content API key won't work) or its plan isn't active.
- List endpoints paginate with `page`/`size` (max 20 per page).

## In context groups

On a host that groups MCPs by context (mcp-host's context groups), this
server is in the **travel** group. Every tool is a `lookup`: TripAdvisor finds
places and describes them, and nothing here answers a "what's new / due / on"
question about the person, so **no tool is a canonical read** and none takes a
subject. A compound travel ask ("…and what's on my trip, plus any good
restaurants near the hotel?") reaches this server only for the lookup half —
`ta_search_locations` / `ta_search_nearby`, then the detail and review tools —
while the group's canonical reads come from the other travel members.

`ta_web_get_location` is browser-bridged: when no signed-in
www.tripadvisor.com tab is open, the group answers that this source needs your
browser open. The Terra API tools need no browser.
