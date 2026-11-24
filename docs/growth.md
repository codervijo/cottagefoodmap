# Growth Log — cottagefoodmap.com

> **What this file is for:** an honest, append-only log of growth experiments
> on this site — what was tried, what was measured, what happened. The data
> source is GSC; this file narrates *why*. Future-you (or future-Claude)
> reads this when deciding what to try next, both on this site and on
> related sister sites.

## How to use this (workflow — re-read this when you forget)

**Add an entry whenever you do something growth-relevant.** That includes:
shipping new content, structural SEO changes (sitemap, schema, redirects,
internal linking), tech changes that affect crawl/indexing, marketing
pushes, backlink campaigns. *Not* every code commit — just things you'd
want to point at when GSC numbers move (or fail to).

**Each entry is a hypothesis you can be wrong about.** Commit to a
measurable KPI and an observation window before acting — otherwise "did
this work?" is just a feeling.

### Lifecycle of one entry

1. **Day of action** — append a new dated H2 with `Status: active`, the
   hypothesis, the KPI you'll watch, current baseline numbers, what you
   did, and the date to review (default: today + 28 days, matching GSC's
   reporting window).
2. **Review day** — pull current GSC numbers, compute delta vs baseline.
   Fill in **Result** and **Learning**. Set **Status** to `shipped` (worked,
   keep going), `failed` (didn't pay off, abandon), or extend the review
   another window if results are ambiguous.
3. **Never rewrite older entries.** Wrong hypotheses are the most valuable
   data — they tell you what NOT to repeat on the next site. Append, don't
   edit.

### Where to get the numbers

```bash
cd ~/work/projects/sites/portfolio && make run ARGS="gsc sync"
```

Then read the row for `cottagefoodmap.com`. Or pull from
https://search.google.com/search-console directly.

### Format

```
## YYYY-MM-DD — <one-line hypothesis or action>
- **Status:** active | testing | shipped | failed | abandoned
- **Hypothesis:** <what you're betting will work — only on initial / new-bet entries>
- **KPI:** <what GSC metric / query / page>
- **Baseline:** <numbers at start>
- **Action:** <what was done; 1-2 lines>
- **Result:** <numbers after window; "TBD — review YYYY-MM-DD" until then>
- **Learning:** <why it worked / didn't; what to try next; "TBD" until reviewed>
```

---

## 2026-06-09 — 9.
- **Status:** shipped
- **Hypothesis:** 9. Growth hypothesis
The high-volume generic head terms ("texas cottage food law") are increasingly answered inline by AI Overviews and dominated by .gov and nonprofits, but the long tail of specific, intent-rich sub-queries — cost, permit, per-product allowance, labeling, where-can-I-sell, across 50 states — is large, demand-confirmed in keyword data, weakly served by thin blogs and PDFs, and harder for an answer engine to fully satisfy. A dense, primary-sourced, freshness-maintained per-state matrix can capture that long tail within 6–12 months, compound as the data deepens, and defend its position precisely because the moat is maintained structured data rather than reproducible prose.
- **KPI:** any GSC traffic — clicks, impressions, indexed-page count
- **Baseline:** 0 clicks / 0 impressions (just deployed)
- **Action:** project scaffolded via `portfolio new bootstrap`; first deploy pending. After deploy: verify in GSC as `sc-domain:cottagefoodmap.com` and submit the sitemap.
- **Result:** (GSC 28d, 2026-09-21 → 2026-10-18; reviewed 2026-10-21) site 2,558 imp · 28 clicks · 1.1% CTR · avg pos 12.9. "Can I sell" guides carry most of it: 1,678 imp · 26 clicks across 120 URLs.
- **Learning:** The long-tail bet is producing: per-food, per-state questions earn the impressions and nearly all clicks, while state pages (666 imp, 3 clicks) and head terms don't. Keep deepening the guides (v2.D) and widening state coverage.

## 2026-09-15 — Trailing-slash canonicals + answer-first guide titles
- **Status:** shipped
- **Hypothesis:** Guide pages already rank on page 1 but don't get clicks because the title only repeats the question. Putting the answer (plus permit/fee/cap) in the title and description lifts CTR. Separately, pointing canonicals and internal links at the final `/path/` URL merges the duplicate slash/no-slash URLs GSC reports, and gets `/foods/` indexed.
- **KPI:** site CTR; CTR on `/guides/sell/coffee-and-tea/{california,texas}/`; `/foods` coverage in GSC; no more duplicate `/states/<x>` vs `/states/<x>/` rows in the GSC page report.
- **Baseline (GSC 28d to 2026-09-12):** site 630 imp · 3 clicks · 0.5% CTR · avg pos 28.8. `coffee-and-tea/california/` 172 imp · 1 click · pos 8.7. `coffee-and-tea/texas/` 82 imp · 0 clicks · pos 9.9. `/foods` = "Page with redirect" (not indexed). `project check`: CHECK_161 — 48 canonicals 308.
- **Action:** `trailingSlash: 'always'`; canonicals and all internal links now end in `/`. "Can I sell X" titles end with Yes / Yes, with limits / No / Unclear, and descriptions add permit · fee · sales cap from the state data. License-cost titles include the cost. Also fixed the matcher: a food named on both lists was marked "prohibited", so CA/FL/NY/OH baked goods and OH coffee showed "No". It's now "restricted" ("Yes, with limits"), and the page lists the matched items with their sources.
- **Result:** (GSC 28d, 2026-09-21 → 2026-10-18; reviewed 2026-10-21) site CTR 0.5% → 1.1% (630 → 2,558 imp; 3 → 28 clicks; avg pos 28.8 → 12.9). `coffee-and-tea/california/` 172 imp · 1 click · pos 8.7 → 192 imp · 4 clicks · 2.1% CTR · pos 7.8. `coffee-and-tea/texas/` 82 imp · 0 clicks · pos 9.9 → 211 imp · 0 clicks · pos 8.1. `/foods/` now "Submitted and indexed" (last crawl 2026-10-10). Slashless URLs still appear: 28 page rows without the trailing slash had impressions in the window (largest: `/guides/sell/coffee-and-tea/florida` 61 imp).
- **Learning:** CTR doubled, but v1.D and the v2.B states shipped in the same window, so the title change can't be isolated. The Texas coffee guide went from 82 to 211 imp at ~pos 8 with no clicks; its "No"/"Unclear"-type answers may be satisfied in the snippet. Slash duplicates are fading, not gone; recheck the slashless rows at the next review.

## 2026-09-15 — v1.D: all 5 states re-verified against official sources
- **Status:** testing
- **Hypothesis:** Correct, current, sourced answers are the site's only defensible edge. Fixing stale facts (Texas SB 541, California 2026 caps) and dead source links protects trust and should lift engagement on affected guide pages over time; wrong answers were a credibility risk regardless of traffic.
- **KPI:** GSC clicks and CTR on `/guides/sell/*/texas/` and `/states/texas/`; no regressions in indexed pages.
- **Baseline (GSC 28d to 2026-09-12):** site 630 imp · 3 clicks. `coffee-and-tea/texas/` 82 imp · 0 clicks · pos 9.9. `states/texas` 13 + 10 imp (slash/no-slash split).
- **Action:** Rewrote CA, FL, NY, OH, TX data from official sources (re-fetched and checked). Texas: cap $50,000 → $150,000, any food except 6 categories, new label disclosure, wholesale to vendors. CA: 2026 caps. FL: coffee/tea not on the FDACS list → "Unclear". NY/OH/TX: dead agency URLs replaced. Ohio honey → "Yes, with limits".
- **Result:** (GSC 28d, 2026-09-21 → 2026-10-18; reviewed 2026-10-21) `/guides/sell/*/texas/` 10 URLs · 317 imp · 1 click · pos 7.9. `coffee-and-tea/texas/` 211 imp · 0 clicks · pos 8.1. `/states/texas/` 61 imp · 1 click · pos 20.8 (baseline 13 + 10 imp split across slash forms; now one URL). Indexed-page regressions not checked across the full sitemap. Extended — review 2026-11-10.
- **Learning:** Impressions on Texas pages grew about 3×, but clicks stayed at 1–2, too few to say whether corrected facts changed engagement. Extend one window.

## 2026-09-25 — v2.B: 5 more states (PA, IL, GA, NC, MI), +50 pages
- **Status:** shipped
- **Hypothesis:** The same per-state template that already gets page-1 impressions for CA/TX guides will earn impressions for the 5 most populous uncovered states. Shipping 5 at a time (not 15) lets Google index each batch before the next.
- **KPI:** indexed count of the 50 new URLs (`lamill settings gsc recrawl`); site impressions and clicks; impressions on `/guides/*/{pennsylvania,illinois,georgia,north-carolina,michigan}/`.
- **Baseline (GSC 28d, 2026-08-26 → 2026-09-22):** site 1,090 imp · 9 clicks · 0.8% CTR · avg pos 24.0. New-state URLs: 0 (not yet published). Indexed: 61 of 63 sitemap URLs.
- **Action:** 5 state records researched from official sources (59 of 60 facts verified); 114 pages built. v2.C starts only after these pages are indexed.
- **Result:** (GSC 28d, 2026-09-23 → 2026-10-20; reviewed 2026-10-23) Indexed: 50 of 50 new URLs "Submitted and indexed" (URL Inspection API, 2026-10-23), including the 5 honey guides that were unknown to Google on 2026-10-05. New-state URLs: 48 page rows with impressions (slash variants counted separately), 507 imp · 5 clicks · pos 16.4. By state: PA 111 imp · 1 click · pos 13.4; IL 139 · 1 · 15.8; GA 95 · 0 · 22.3; NC 85 · 2 · 14.6; MI 77 · 1 · 16.6. State pages carry the most impressions (IL 74, GA 32, NC 27, MI 24, PA 23) at pos 14–40, 0 clicks; their queries are head terms ("cottage food law georgia", "illinois cottage laws") at pos 61–85. Guides rank higher with fewer impressions: `honey/illinois/` 16 imp · 1 click · pos 5.0, `baked-goods/pennsylvania/` 15 · 1 · 9.4, `coffee-and-tea/pennsylvania/` 23 · 0 · 9.3. Site 1,090 → 2,701 imp · 9 → 31 clicks · CTR 0.8% → 1.1% · pos 24.0 → 12.7.
- **Learning:** The template generalizes: all 50 pages indexed and nearly all earned impressions within the window, so the batched-rollout gate worked. As on the v1 states, impressions come from state pages on head terms ranked too low to click, while guides rank on page 1 for narrow queries but have low volume. The site-level gain can't be credited to v2.B alone, because v2.C shipped 2026-10-05 inside the window (v2.D and v2.E shipped after it ended). Next: v2.D's review (2026-11-18) shows whether deeper guides turn these page-1 positions into clicks.

## 2026-10-05 — v2.C: 5 more states (NJ, VA, WA, AZ, TN), +50 pages
- **Status:** shipped
- **Hypothesis:** Batch 2 earns impressions the way batch 1 did. v2.B pages picked up impressions within ~10 days of shipping, so the per-state template generalizes beyond the original 5 states.
- **KPI:** indexed count of the 50 new URLs (`lamill settings gsc recrawl`); site impressions and clicks; impressions on `/guides/*/{new-jersey,virginia,washington,arizona,tennessee}/`.
- **Baseline (GSC 28d, 2026-09-05 → 2026-10-02):** site 1,776 imp · 18 clicks · 1.0% CTR · avg pos 18.6. v2.B URLs: 31 with impressions, 168 imp · 1 click. v2.C URLs: 0 (not yet published). v2.B gate: 45 of 50 URLs crawled; 5 `/guides/sell/honey/<state>/` pages unknown to Google.
- **Action:** 5 state records researched from official sources (60 of 60 facts verified); 164 pages built. v2.D starts only after these pages are indexed.
- **Result:** (GSC 28d, 2026-10-04 → 2026-10-31; reviewed 2026-11-03) Indexed: 49 of 50 "Submitted and indexed" (URL Inspection API, 2026-11-03); `/guides/labeling/virginia/` is still "Discovered – currently not indexed" (never crawled); `/guides/license-cost/virginia/` is now indexed. v2.C URLs: 49 with impressions, 994 imp · 17 clicks · pos 9.1. By state: AZ 294 imp · 4 clicks · pos 7.9; VA 204 · 0 · 7.5; NJ 195 · 6 · 10.8; WA 174 · 6 · 8.5; TN 127 · 1 · 12.6. By type: "can I sell" 748 imp · 17 clicks · pos 6.5 (all clicks); license cost 94 · 0 · 15.3; state pages 124 · 0 · 16.6; labeling 28 · 0 · 24.0. Top pages: `coffee-and-tea/arizona/` 117 imp · 3 clicks · pos 5.9, `license-cost/arizona/` 61 · 0 · 12.0, `coffee-and-tea/virginia/` 60 · 0 · 5.2, `coffee-and-tea/washington/` 52 · 3 · 7.4. License-cost queries are generic ("how much is a cottage license", "how much does a cottage food license cost") at pos 6–10; state-page queries are head terms ("cottage food law nj" pos 84). Site 1,776 → 3,693 imp · 18 → 45 clicks · CTR 1.0% → 1.2% · pos 18.6 → 12.5.
- **Learning:** Batch 2 beat batch 1 in its first window (994 vs 507 imp, 17 vs 5 clicks, pos 9.1 vs 16.4), so the template generalizes. As before, "can I sell" guides earn every click and state pages rank too low on head terms to be clicked. The Arizona license-cost guide ranks on page 1 for generic, non-state cost queries, a sign that a cross-state cost page could work. Site totals and the v2.C numbers can't be credited to v2.C alone: v2.D (deeper guides, including these 50 pages), v2.E, and v2.F all shipped 2026-10-21 → 2026-10-23, inside the window. Next: request indexing for `/guides/labeling/virginia/`; v2.D's review (2026-11-18) separates the guide-depth effect.

## 2026-10-21 — v2.D: guide depth (cited Q&A, fee table, per-state food detail)
- **Status:** active
- **Hypothesis:** The 135 guide and food pages were thin (72–303 words, no sections, no FAQ). Answering the follow-up questions from the cited data (permit, fee, cap, channels, training, food-specific notes) makes them worth landing on. That should lift CTR on "can I sell" guides already ranking near page 1, move license-cost and labeling guides up, and get the 2 Virginia guides still "Discovered – currently not indexed" crawled.
- **KPI:** CTR and clicks on `/guides/sell/*`; avg position on `/guides/license-cost/*` and `/guides/labeling/*`; index status of `/guides/license-cost/virginia/` and `/guides/labeling/virginia/`.
- **Baseline (GSC 28d, 2026-09-21 → 2026-10-18; page rows, so totals differ slightly from the site row):** site 2,558 imp · 28 clicks · 1.1% CTR · avg pos 12.9. Can I sell: 120 URLs, 1,678 imp · 26 clicks · pos 7.8. License cost: 15 URLs, 114 imp · 0 clicks · pos 17.4. Labeling: 17 URLs, 53 imp · 0 clicks · pos 29.1. Food pages: 7 URLs, 51 imp · 0 clicks · pos 8.5. State pages: 15 URLs, 666 imp · 3 clicks · pos 24.4. v2.C gate: 48 of 50 URLs indexed.
- **Action:** Rebuilt the 3 guide templates and the food pages from cited statements (median words: can I sell 146 → 624, license cost 80 → 749, labeling 143 → 345, food pages 152 → 951); FAQPage on 127 guides; disclaimer cut to one line; all 16 food-status overrides now cited.
- **Result:** TBD — review 2026-11-18
- **Learning:** TBD

## 2026-10-21 — v2.E: 5 more states (MA, IN, MD, MO, WI), +50 pages
- **Status:** active
- **Hypothesis:** Batch 3 earns impressions the way batches 1 and 2 did, and lands on the deeper v2.D templates from day one, so its guides should index without the thin-page lag.
- **KPI:** indexed count of the 50 new URLs (`lamill settings gsc recrawl`); impressions on `/guides/*/{massachusetts,indiana,maryland,missouri,wisconsin}/`.
- **Baseline (GSC 28d, 2026-09-21 → 2026-10-18):** site 2,558 imp · 28 clicks · 1.1% CTR · avg pos 12.9 (same window as the v2.D entry). v2.E URLs: 0 (not yet published).
- **Action:** 5 state records researched from official sources (60 of 60 facts verified); fees and caps re-fetched independently; 214 pages built. v3 planning (v3.A) waits until these pages are indexed.
- **Result:** TBD — review 2026-11-18
- **Learning:** TBD

## 2026-10-23 — v2.F: cited compare page
- **Status:** active
- **Hypothesis:** `/compare/` has a backlink and is indexed but earns almost nothing (thin, no cell cited). A table where every cell shows its source and date, plus computed per-column summaries, is the one view a generic answer can't reproduce, so it should earn impressions on comparison queries and make the backlink count.
- **KPI:** impressions, clicks, and avg position on `/compare/`; queries landing on it.
- **Baseline (GSC 90d to 2026-10-18, from the 2026-10-21 audit):** `/compare/` 16 imp · 0 clicks; indexed, last crawl 2026-10-12. 232 words, 0 cited cells.
- **Action:** Every one of the 140 cells shows its source and verified date; column summaries computed from the data; title carries the state count ("Compare Cottage Food Laws in 20 U.S. States"); body text 232 → 472 words (citations excluded).
- **Result:** TBD — review 2026-11-20
- **Learning:** TBD

## 2026-11-03 — v2.G: state images on 10 state pages + image sitemap
- **Status:** active
- **Hypothesis:** An image with `ImageObject` JSON-LD and an image sitemap gets state pages into Google Images and may add a thumbnail to web results, adding impressions to state pages that rank too low to click.
- **KPI:** GSC search type "Image" impressions and clicks (site, and `/states/<slug>/` for AZ, FL, GA, MI, NJ, OH, TN, TX, VA, WA); web-search impressions and CTR on those 10 pages vs. the 10 state pages without an image.
- **Baseline (GSC 28d, 2026-10-04 → 2026-10-31; page rows matched with and without the trailing slash):** Web: site 3,693 imp · 45 clicks · 1.2% CTR · avg pos 12.5. The 10 state pages with an image: 334 imp · 1 click · 0.3% CTR · pos 30.9. The 10 without: 379 imp · 1 click · 0.3% CTR · pos 32.8. Image search: 0 imp · 0 clicks, site-wide.
- **Action:** 10 checked images on state pages (ADR-012), lazy-loaded, alt + dimensions + JSON-LD; `image-sitemap.xml` added to `robots.txt`.
- **Result:** TBD — review 2026-12-01
- **Learning:** TBD

## 2026-11-24 — v2.H: crawl efficiency + discoverability
- **Status:** active
- **Hypothesis:** Accurate per-page `lastmod` and in-content links from hubs and state pages help Google spend crawls on canonical pages and recrawl changed ones sooner. Redirected crawls (historical slashless and `http://` URLs, BUG-003) should keep falling as Google drops them.
- **KPI:** GSC Crawl stats → "Moved permanently (301)" daily count (no API; read in the UI); GSC page rows without a trailing slash; impressions and clicks on `/guides/sell/*` (now linked from every state page); index status of new pages in the next state batch.
- **Baseline:** Crawl stats 301 chart (operator screenshot, 2026-11-24): peak ~25/day in early Sept, 0–7/day since mid-Oct, read from the chart (not exported). GSC 28d to 2026-11-21: 211 page rows, 9 without a trailing slash (25 imp), all from the original 5 states. Sitemap: 0 of 213 entries had `lastmod`. URL Inspection (6 URLs): all indexed, fetch successful, Google canonical = ours.
- **Action:** sitemap `lastmod` from each page's newest shown verification date (212 of 213); "Recently reviewed states" block on home and hubs; state pages link to their 7 "can I sell" guides; `crawl.test.js` + `canonical-urls.test.js`; `pnpm crawl-check` for live checks.
- **Result:** TBD — review 2026-12-22
- **Learning:** TBD
