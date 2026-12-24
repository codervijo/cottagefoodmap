# bugs.md — cottagefoodmap.com

Bug journal. The operator reports; Claude writes and maintains the entries. One H3 per bug with
a stable `BUG-NNN` ID (next ID = highest + 1). When a bug is fixed, move it to `## Fixed bugs`
and add a `**Fixed in**` line with the commit SHA and phase. Never delete an entry.

Fields: **Repro** · **Expected** · **Actual** · **Where** · **Severity**
(`blocker` / `major` / `minor` / `cosmetic`) · **Notes**.

## Open bugs

## Fixed bugs

### BUG-003 · 2026-11-24 — GSC: ~20% of crawl requests answered with a redirect

- **Repro:** GSC → Settings → Crawl stats → By response: about 20% "Moved permanently (301)".
- **Expected:** every URL the site emits (links, canonicals, `og:url`, JSON-LD, sitemaps) serves
  200 with no redirect hop.
- **Actual:** it already does. On 2026-11-24 all 6,366 same-site URL references in `dist/` (237
  unique) were clean: https, apex host, trailing slash on pages. All 237 returned 200 live,
  requested without following redirects. No source file builds a slashless path.
- **Where:** not in the site's output. The redirects come from URLs Google already has on file:
  - **Slashless page URLs** (`/states/texas`, `/guides/sell/honey/ohio`) from before v1.B
    (`trailingSlash: 'always'`, 2026-09-15). Cloudflare Pages answers them with **308** (not 301)
    to `/path/`. GSC page data (28d to 2026-11-21) still has 9 slashless rows, all from the
    original 5 states, 25 imp in total, down from 28 rows in the 2026-10-18 window.
  - **`http://` URLs:** Cloudflare's HTTPS redirect is the only **301** found. `www.` does not
    resolve. `/x/index.html` → 308.
  - The `cottagefoodmap.pages.dev` mirror serves 200. Its canonicals point to the apex domain.
- **Severity:** minor. These redirect hops are spent on historical URLs, and Google drops them as it
  recrawls. The share is not measured: GSC Crawl Stats has no API, so the redirecting URLs can't be
  listed.
- **Notes:** The historical 308/301 redirects are kept on purpose: they move old URLs and backlinks
  to the canonical page. GSC files Cloudflare's 308s under "Moved permanently (301)". The
  operator's Crawl stats screenshot (2026-11-24) lists `/foods/coffee-and-tea`, `/states/texas`,
  `/guides/labeling/california`, and `http://cottagefoodmap.com/` as 301; the slashless ones
  return 308 when requested directly. Daily count: peak ~25 (early Sept), 0–7/day since mid-Oct.
- **Fixed in** — guard only: `src/__tests__/canonical-urls.test.js` checks every same-site URL in
  `dist/` (a, link, meta, img, JSON-LD, both sitemaps): https + apex host, trailing slash on
  pages, and a file in `dist/` behind each URL. The existing `trailing-slash.test.js` regex-scans
  source only and couldn't see JSON-LD, sitemaps, or hrefs built from variables. Checked by
  injecting a slashless link, an `http://` link, and a dead link (all three caught).
- **Follow-up 2026-12-24 — 2-hop chain closed:** `http://` + slashless URLs took 2 hops (301 to
  https, then 308 to the slash). A Cloudflare Single Redirect rule on the zone
  (`lamill:http-slash-1hop:cottagefoodmap.com`, written via lamill's
  `cloudflare.put_dynamic_redirect_rules`) now sends them straight to `https://…/path/` with one
  301, keeping the query string: `not ssl and http.host eq "cottagefoodmap.com" and not
  ends_with(http.request.uri.path, "/") and not http.request.uri.path contains "."` →
  `concat("https://cottagefoodmap.com", http.request.uri.path, "/")`. Paths with a dot (files) are
  left to the plain https redirect. Zone setting Always Use HTTPS is off; the plain `http://`
  redirect comes from elsewhere and is unchanged. Verified: curl one hop on page, query and file
  URLs; `pnpm crawl-check` all forms 1 hop. Not in the repo (zone config); a fleet check + fixer in
  lamill is unplaced.

### BUG-002 · 2026-09-22 — Florida shows out-of-state shipping as "Yes"

- **Repro:** open `/compare/` (Florida row) or `/states/florida/` (Sales channels).
- **Expected:** "No — not authorized". Fla. Stat. § 500.80(2) allows internet and mail-order
  sales and delivery by USPS or a commercial carrier, but it is a state exemption and can't
  authorize shipping to other states.
- **Actual:** "Out-of-state shipping: Yes" on both pages.
- **Where:** `src/data/states/florida.ts`, `sales_channels.value.online_out_of_state: true`.
  Both pages read this one record, so there is no drift between them. The value itself was wrong.
- **Severity:** blocker. Readers make legal decisions based on this value.
- **Notes:** Checked 2026-09-22. None of § 500.80, the FDACS Cottage Foods page, or the
  HB 663 staff analysis mentions interstate sales. The operator chose `false` over `null`
  because silence in a state exemption isn't permission, and "Not addressed" reads as permissive.
  A plain boolean can't carry that distinction, so channels are now a `ChannelStatus` with a
  third value, `"not_authorized"` (ADR-007). NY, OH, TX, and CA were already `false`.
- **Fixed in** — `81494f9` (BUG-002)

### BUG-001 · 2026-09-22 — California sales cap stores one tier; Class A is only in notes

- **Repro:** the reported symptom (`/states/california/` showing $150,000, "Cap raised to
  $150,000 effective 2023", verified 2025-09-20, cited to § 114365) is **not in the build**.
  It comes from the pre-v1.D `genai/src/data/states/california.ts` export, which isn't built or
  served. Live `/states/california/` and `/compare/` both showed $177,756, and neither
  `pages.dev` nor `http://` serves an older copy (checked 2026-09-22).
- **Expected:** both classes stored as data, each with base, adjusted amount, effective date,
  source, and verified date, and both shown wherever the cap is shown.
- **Actual:** `sales_cap_usd_annual` was a single number (Class B, $177,756). Class A ($88,878)
  and the base amounts appeared only in `notes`. Compare showed only Class B, which is why the
  page looked wrong.
- **Where:** `src/data/schema.ts`, `src/data/states/california.ts`, and every cap renderer.
- **Severity:** major.
- **Notes:** Re-verified 2026-09-22 against the CDPH "CFO Adjusted Gross Annual Sales Limit"
  PDF, effective January 1, 2026: Class A $88,878 and Class B $177,756, from bases of $75,000 and
  $150,000 in HSC § 113758. `adjusted_usd` goes stale every January; it is the first target
  for v4 change detection.
- **Fixed in** — `81494f9` (BUG-001)
