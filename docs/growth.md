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
- **Status:** shipped
- **Hypothesis:** Correct, current, sourced answers are the site's only defensible edge. Fixing stale facts (Texas SB 541, California 2026 caps) and dead source links protects trust and should lift engagement on affected guide pages over time; wrong answers were a credibility risk regardless of traffic.
- **KPI:** GSC clicks and CTR on `/guides/sell/*/texas/` and `/states/texas/`; no regressions in indexed pages.
- **Baseline (GSC 28d to 2026-09-12):** site 630 imp · 3 clicks. `coffee-and-tea/texas/` 82 imp · 0 clicks · pos 9.9. `states/texas` 13 + 10 imp (slash/no-slash split).
- **Action:** Rewrote CA, FL, NY, OH, TX data from official sources (re-fetched and checked). Texas: cap $50,000 → $150,000, any food except 6 categories, new label disclosure, wholesale to vendors. CA: 2026 caps. FL: coffee/tea not on the FDACS list → "Unclear". NY/OH/TX: dead agency URLs replaced. Ohio honey → "Yes, with limits".
- **Result:** (GSC 28d, 2026-09-21 → 2026-10-18; reviewed 2026-10-21) `/guides/sell/*/texas/` 10 URLs · 317 imp · 1 click · pos 7.9. `coffee-and-tea/texas/` 211 imp · 0 clicks · pos 8.1. `/states/texas/` 61 imp · 1 click · pos 20.8 (baseline 13 + 10 imp split across slash forms; now one URL). Indexed-page regressions not checked across the full sitemap. Extended — review 2026-11-10. Second review (GSC 28d, 2026-11-03 → 2026-11-30; reviewed 2026-12-03; page rows, slash variants merged): `/guides/sell/*/texas/` 6 URLs with impressions, 148 imp · 1 click · pos 6.9 (`coffee-and-tea/texas/` 211 → 22 imp); `/states/texas/` 111 imp · 0 clicks · pos 30.3. Index regressions, all 213 sitemap URLs inspected (URL Inspection API, 2026-12-03): 210 indexed; not indexed: `/guides/license-cost/florida/` (Discovered – currently not indexed), `/guides/sell/dried-goods/new-york/` (Crawled – currently not indexed, last crawl 2026-10-21), `/guides/sell/jams-and-jellies/ohio/` (URL is unknown to Google). All 3 are original-state pages; whether they were indexed before is not on record (baseline: 61 of 63 indexed, URLs not listed).
- **Learning:** Impressions on Texas pages grew about 3×, but clicks stayed at 1–2, too few to say whether corrected facts changed engagement. Extend one window. Closed. Texas clicks stayed at 1 per window across three windows, so GSC can't show whether corrected facts changed engagement; the corrections stand on accuracy, not traffic. The 3 unindexed original-state guides need manual indexing requests.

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
- **Status:** shipped
- **Hypothesis:** The 135 guide and food pages were thin (72–303 words, no sections, no FAQ). Answering the follow-up questions from the cited data (permit, fee, cap, channels, training, food-specific notes) makes them worth landing on. That should lift CTR on "can I sell" guides already ranking near page 1, move license-cost and labeling guides up, and get the 2 Virginia guides still "Discovered – currently not indexed" crawled.
- **KPI:** CTR and clicks on `/guides/sell/*`; avg position on `/guides/license-cost/*` and `/guides/labeling/*`; index status of `/guides/license-cost/virginia/` and `/guides/labeling/virginia/`.
- **Baseline (GSC 28d, 2026-09-21 → 2026-10-18; page rows, so totals differ slightly from the site row):** site 2,558 imp · 28 clicks · 1.1% CTR · avg pos 12.9. Can I sell: 120 URLs, 1,678 imp · 26 clicks · pos 7.8. License cost: 15 URLs, 114 imp · 0 clicks · pos 17.4. Labeling: 17 URLs, 53 imp · 0 clicks · pos 29.1. Food pages: 7 URLs, 51 imp · 0 clicks · pos 8.5. State pages: 15 URLs, 666 imp · 3 clicks · pos 24.4. v2.C gate: 48 of 50 URLs indexed.
- **Action:** Rebuilt the 3 guide templates and the food pages from cited statements (median words: can I sell 146 → 624, license cost 80 → 749, labeling 143 → 345, food pages 152 → 951); FAQPage on 127 guides; disclaimer cut to one line; all 16 food-status overrides now cited.
- **Result:** (GSC 28d, 2026-11-03 → 2026-11-30; reviewed 2026-12-03; page rows, slash variants merged; like-for-like = the 15 states covered in the baseline window, so v2.E's new pages are excluded) Can I sell: 1,678 imp · 26 clicks · 1.5% CTR · pos 7.8 → 3,632 imp · 72 clicks · 2.0% CTR · pos 6.6. License cost: 114 imp · 0 clicks · pos 17.4 → 238 imp · 0 clicks · pos 9.7. Labeling: 53 imp · 0 clicks · pos 29.1 → 121 imp · 0 clicks · pos 32.7 (`/guides/labeling/texas/` 34 imp at pos 84.6). Food pages: 51 imp · 0 clicks · pos 8.5 → 1,001 imp · 15 clicks · pos 7.9. State pages: 666 imp · 3 clicks · pos 24.4 → 1,219 imp · 4 clicks · pos 40.7. Virginia: `/guides/license-cost/virginia/` indexed (last crawl 2026-10-21); `/guides/labeling/virginia/` indexed (last crawl 2026-12-01). Site 2,558 → 7,651 imp · 28 → 113 clicks · CTR 1.1% → 1.5% · pos 12.9 → 12.9.
- **Learning:** The deeper guides delivered where the KPI pointed: "can I sell" clicks nearly tripled and CTR rose 1.5% → 2.0% on the same 15 states, license-cost guides moved from pos 17 to page 1 (still 0 clicks), and food pages went from 51 to 1,001 impressions. Labeling didn't move. Not isolated: v2.G (2026-11-03) and v2.H (2026-11-24) shipped inside the window, and November holiday baking may lift demand. Next: license-cost guides rank on page 1 without clicks, so their titles and snippets are the place to look; labeling needs a different angle.

## 2026-10-21 — v2.E: 5 more states (MA, IN, MD, MO, WI), +50 pages
- **Status:** shipped
- **Hypothesis:** Batch 3 earns impressions the way batches 1 and 2 did, and lands on the deeper v2.D templates from day one, so its guides should index without the thin-page lag.
- **KPI:** indexed count of the 50 new URLs (`lamill settings gsc recrawl`); impressions on `/guides/*/{massachusetts,indiana,maryland,missouri,wisconsin}/`.
- **Baseline (GSC 28d, 2026-09-21 → 2026-10-18):** site 2,558 imp · 28 clicks · 1.1% CTR · avg pos 12.9 (same window as the v2.D entry). v2.E URLs: 0 (not yet published).
- **Action:** 5 state records researched from official sources (60 of 60 facts verified); fees and caps re-fetched independently; 214 pages built. v3 planning (v3.A) waits until these pages are indexed.
- **Result:** (GSC 28d, 2026-11-03 → 2026-11-30; reviewed 2026-12-03; page rows, slash variants merged) Indexed: 50 of 50 "Submitted and indexed" (URL Inspection API, 2026-12-03). v2.E URLs: 49 with impressions, 1,467 imp · 23 clicks · 1.6% CTR · pos 8.3. By state: MD 448 imp · 3 clicks · pos 9.2; IN 301 · 2 · 10.1; WI 252 · 5 · 6.8; MA 247 · 8 · 6.0; MO 219 · 5 · 8.0. By type: can I sell 1,049 imp · 19 clicks · pos 6.5; license cost 209 · 3 · 13.3; labeling 84 · 1 · 7.4; state pages 125 · 0 · 15.3. Top pages: `coffee-and-tea/massachusetts/` 122 imp · 5 clicks · pos 6.1, `coffee-and-tea/maryland/` 105 · 0 · 6.8, `/states/maryland/` 83 · 0 · 18.5, `license-cost/maryland/` 76 · 1 · 7.1.
- **Learning:** Best batch yet (batch 1: 507 imp · 5 clicks · pos 16.4; batch 2: 994 · 17 · 9.1; batch 3: 1,467 · 23 · 8.3), and the first whose license-cost and labeling guides earned clicks. Caveat: batches 1 and 2 were measured in their first 28 days; this window starts 13 days after v2.E shipped, so it isn't a like-for-like comparison. The v3.A gate (v2.E pages indexed) is met.

## 2026-10-23 — v2.F: cited compare page
- **Status:** testing
- **Hypothesis:** `/compare/` has a backlink and is indexed but earns almost nothing (thin, no cell cited). A table where every cell shows its source and date, plus computed per-column summaries, is the one view a generic answer can't reproduce, so it should earn impressions on comparison queries and make the backlink count.
- **KPI:** impressions, clicks, and avg position on `/compare/`; queries landing on it.
- **Baseline (GSC 90d to 2026-10-18, from the 2026-10-21 audit):** `/compare/` 16 imp · 0 clicks; indexed, last crawl 2026-10-12. 232 words, 0 cited cells.
- **Action:** Every one of the 140 cells shows its source and verified date; column summaries computed from the data; title carries the state count ("Compare Cottage Food Laws in 20 U.S. States"); body text 232 → 472 words (citations excluded).
- **Result:** (GSC 28d, 2026-11-03 → 2026-11-30; reviewed 2026-12-03; page rows, slash variants merged) `/compare/` 28 imp · 0 clicks · pos 9.8 (baseline 16 imp in 90 days). Queries GSC attributes: "cottage food law requirements by state comparison" 2 imp · pos 9.5, "safe cottage price comparison" 1 imp · pos 10.0; the rest are not attributed. Extended — review 2026-12-31.
- **Learning:** Impressions up roughly 5× per 28 days (from about 5 to 28) and it now ranks on page 1 for comparison queries, but volume is too small to judge clicks. Extend one window.

## 2026-11-03 — v2.G: state images on 10 state pages + image sitemap
- **Status:** testing
- **Hypothesis:** An image with `ImageObject` JSON-LD and an image sitemap gets state pages into Google Images and may add a thumbnail to web results, adding impressions to state pages that rank too low to click.
- **KPI:** GSC search type "Image" impressions and clicks (site, and `/states/<slug>/` for AZ, FL, GA, MI, NJ, OH, TN, TX, VA, WA); web-search impressions and CTR on those 10 pages vs. the 10 state pages without an image.
- **Baseline (GSC 28d, 2026-10-04 → 2026-10-31; page rows matched with and without the trailing slash):** Web: site 3,693 imp · 45 clicks · 1.2% CTR · avg pos 12.5. The 10 state pages with an image: 334 imp · 1 click · 0.3% CTR · pos 30.9. The 10 without: 379 imp · 1 click · 0.3% CTR · pos 32.8. Image search: 0 imp · 0 clicks, site-wide.
- **Action:** 10 checked images on state pages (ADR-012), lazy-loaded, alt + dimensions + JSON-LD; `image-sitemap.xml` added to `robots.txt`.
- **Result:** (GSC 28d, 2026-11-03 → 2026-11-30; reviewed 2026-12-03; page rows, slash variants merged) Image search: 0 → 9 imp · 0 clicks · pos 58.4, on 5 state pages (NC 3, CA 2, TX 2, MI 1, OH 1). Web, state pages: the original 10 with an image 334 imp · 1 click · 0.3% CTR · pos 30.9 → 808 imp · 2 clicks · 0.2% CTR · pos 35.9; the other 10: 379 imp · 1 click · 0.3% CTR · pos 32.8 → 536 imp · 2 clicks · 0.4% · pos 42.0 (9 of them got an image on 2026-11-03, the same day the window opened; only Wisconsin has none, 3 imp). Extended — review 2026-12-29.
- **Learning:** The web comparison has no control group left: the image re-check (`63de6c0`, 2026-11-03) put images on 19 of 20 state pages, so the planned with/without split can't be measured; state-page CTR is flat at 0.2–0.4% in both groups. Image search earned its first impressions only at pos 58, which is consistent with image indexing lag. Extend one window for the image-search KPI only.

## 2026-11-24 — v2.H: crawl efficiency + discoverability
- **Status:** shipped
- **Hypothesis:** Accurate per-page `lastmod` and in-content links from hubs and state pages help Google spend crawls on canonical pages and recrawl changed ones sooner. Redirected crawls (historical slashless and `http://` URLs, BUG-003) should keep falling as Google drops them.
- **KPI:** GSC Crawl stats → "Moved permanently (301)" daily count (no API; read in the UI); GSC page rows without a trailing slash; impressions and clicks on `/guides/sell/*` (now linked from every state page); index status of new pages in the next state batch.
- **Baseline:** Crawl stats 301 chart (operator screenshot, 2026-11-24): peak ~25/day in early Sept, 0–7/day since mid-Oct, read from the chart (not exported). GSC 28d to 2026-11-21: 211 page rows, 9 without a trailing slash (25 imp), all from the original 5 states. Sitemap: 0 of 213 entries had `lastmod`. URL Inspection (6 URLs): all indexed, fetch successful, Google canonical = ours.
- **Action:** sitemap `lastmod` from each page's newest shown verification date (212 of 213); "Recently reviewed states" block on home and hubs; state pages link to their 7 "can I sell" guides; `crawl.test.js` + `canonical-urls.test.js`; `pnpm crawl-check` for live checks.
- **Result:** (GSC 28d, 2026-11-25 → 2026-12-22 vs. 2026-10-25 → 2026-11-21; reviewed 2026-12-24) Site 6,076 → 11,709 imp · 84 → 178 clicks. `/guides/sell/*`: 3,933 → 6,276 imp · 65 → 152 clicks · pos 6.8 → 7.0 (139 → 136 URLs with impressions). Page rows without a trailing slash: 9 (25 imp) → 3 (11 imp), all Ohio sell guides from the original 5 states (`honey`, `jams-and-jellies`, `pickles-and-fermented`). URL Inspection (8 URLs, 2026-12-24): all indexed, Google canonical = ours; 6 crawled 2026-12-04 → 12-23, but `/guides/labeling/texas/` was last crawled 2026-10-15, before its 2026-12-03 rebuild and new `lastmod`. Live `pnpm crawl-check` (2026-12-14): 213 pages + 20 images 200, no redirects; `http://` + slashless still 2 hops; fixed 2026-12-24 with a Cloudflare redirect rule (BUG-003), now 1 hop. Not checked: Crawl stats 301 count (UI only, no screenshot this window). Not applicable: no new state batch shipped, so index speed of new pages is unmeasured.
- **Learning:** Sell guides more than doubled clicks at a steady position, which fits more crawl attention and the new state-page links. The gain can't be credited to v2.H alone: v3.B–E shipped 2026-12-03 inside the window, and v3.B's `permitPhrase` fix changed sell-guide descriptions. Slashless duplicates are nearly gone. `lastmod` doesn't guarantee a recrawl: the Texas labeling guide still isn't recrawled 3 weeks after its rebuild, so request indexing on rebuilt pages rather than relying on the sitemap. Open: read Crawl stats → "Moved permanently (301)" in the UI to close the 301 KPI. The 2-hop `http://` + slashless chain was closed 2026-12-24 (BUG-003).

## 2026-12-03 — v3.B: state pages rebuilt for "<state> cottage food law"
- **Status:** active
- **Hypothesis:** State pages rank ~80 on their head term because the page doesn't present itself as the answer (H1 "Ohio", label headings, no FAQ, no page date, ~850 words), not because of authority: DR 1.9 and 2.5 sites rank on page 1. An H1 and title naming the query, question headings that match People Also Ask, a FAQ, a verified date, and start steps, all from cited facts, should move state pages toward page 1.
- **KPI:** GSC weighted average position and impressions on state-page queries containing "cottage law" / "cottage food law"; impressions and clicks on the 20 `/states/<slug>/` pages.
- **Baseline:** Head-term queries on state pages (GSC 2026-09-01 → 2026-11-30): 134 query rows, 441 imp, weighted position 79.7. State pages (GSC 28d, 2026-11-03 → 2026-11-30): 20 URLs, 1,344 imp · 4 clicks · 0.3% CTR · pos 38.3. Search demand: `<state> cottage food law` for the 20 states = 27,630/mo (DataForSEO, 2026-12-03).
- **Action:** Rebuilt the state page template (ADR-014): H1 and answer-first title, cited direct answer, 7 question sections that are the FAQPage, start steps, `Article` + `dateModified`. Body ≈ 1,100–1,900 words.
- **Result:** TBD — review 2026-12-31
- **Learning:** TBD

## 2026-12-03 — v3.C: labeling guides, item by item
- **Status:** active
- **Hypothesis:** The labeling guides were thin (203–473 words; FAQ answers were single bare lines) and rank pos 22–33 with no clicks. A checklist, the exact required statement, one cited answer per label item, and a cross-state comparison make them worth landing on and should move them up for "<state> cottage food label requirements" and item queries ("texas ingredient label requirements").
- **KPI:** impressions, clicks, and avg position on `/guides/labeling/*`; position of label queries on those pages.
- **Baseline:** GSC 28d (2026-11-03 → 2026-11-30): 17 labeling URLs with impressions, 205 imp · 1 click · 0.5% CTR · pos 22.3. GSC 90d (2026-09-01 → 2026-11-30): "texas ingredient label requirements" 69 imp at pos 77.3 (on `/states/texas/`). Search demand: "cottage food label template" 260/mo, "cottage food labeling requirements" 140, "cottage food label requirements" 140 (DataForSEO, 2026-12-03).
- **Action:** Rebuilt the labeling template (ADR-015): checklist, quoted statement, 10 item questions as the FAQPage, cross-state counts, other rules. 684–1,005 words.
- **Result:** TBD — review 2026-12-31
- **Learning:** TBD

## 2026-12-03 — v3.D: home and /foods/ hubs answer cross-state questions
- **Status:** active
- **Hypothesis:** The home page and `/foods/` were link lists (178 and 120 words) and earn almost nothing. Rebuilt as answers to cross-state questions (which states require a permit, charge a fee, cap sales, allow online orders; which foods each state allows), they should earn impressions on "cottage food laws by state", "states with cottage food laws", and "cottage food list", and pass more internal weight to state pages and guides.
- **KPI:** impressions, clicks, and avg position on `/` and `/foods/`; queries landing on them.
- **Baseline:** GSC 28d (2026-11-03 → 2026-11-30): `/` 4 imp · 0 clicks · pos 27.5; `/foods/` 6 imp · 0 clicks · pos 9.2. Search demand (DataForSEO, 2026-12-03): "cottage food list" 210/mo, "cottage food laws by state" 140, "states with cottage food laws" 140, "what is cottage food" 480.
- **Action:** Home: H1 "Cottage food laws by state", computed direct answer, 7 grouped questions (FAQPage). `/foods/`: question per category with states by status, 20 × 7 grid, "any food except" states cited (ADR-016).
- **Result:** TBD — review 2026-12-31
- **Learning:** TBD

## 2026-12-03 — v3.E: license-cost guides with fee terms + /states/ directory
- **Status:** active
- **Hypothesis:** License-cost guides rank on page 1 for generic cost queries ("how much does a cottage food license cost") but get no clicks; showing the fee's term, the per-year cost, where to apply, and a per-year comparison answers the cost question more completely than competitors and should earn clicks. `/states/` shared the home page's H1; as a directory it stops competing with the home page.
- **KPI:** impressions, clicks, and avg position on `/guides/license-cost/*` and `/states/`.
- **Baseline:** GSC 28d (2026-11-03 → 2026-11-30): license-cost guides 18 URLs, 447 imp · 3 clicks · pos 11.4; `/states/` 19 imp · 0 clicks · pos 22.9. Note: the v3.C follow-up (2026-12-03, deployed before this) already cut the guides' permit/training/cap detail.
- **Action:** `license_fee_term_years` (ADR-017); cost over time, where to apply, per-year table column; `/states/` rebuilt as a directory with every state's cited summary and guide links, plus the 30 states not yet covered.
- **Result:** TBD — review 2026-12-31
- **Learning:** TBD
