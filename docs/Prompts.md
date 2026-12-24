# Prompt History — cottagefoodmap.com

<!-- Append new prompts at the bottom, newest last. Format:

## YYYY-MM-DD [optional title]
> <prompt text or short summary>

The dated H2 (`## YYYY-MM-DD`) is what `portfolio project check` parses
to surface "last AI prompt" per project. Keep entries append-only.
-->

## 2026-06-09 — scaffolded via portfolio new bootstrap

> Created project skeleton. Stack chosen, scaffolding written, git initialized.

## 2026-09-15 — trailing-slash canonicals + answer-first guide titles

> Suggest SEO improvements from `lamill project seo --refresh` + GSC query/page data; then "do 1 and 2": (1) fix trailing slashes (48 canonicals 308, `/foods` "Page with redirect", duplicate slash/no-slash URLs in GSC); (2) put the answer in guide page titles/descriptions. Found and fixed the food-status matcher showing "No" for baked goods in CA/FL/NY/OH and coffee in OH; added the "restricted" status. Tests: `trailing-slash.test.js`, `foods.test.ts`. Growth entry logged.

## 2026-09-15 — v1.A: PRD roadmap + architecture doc

> Plan the PRD: v1 = 5 states, trustworthy and fresh; v2 = 20 states; v3 = all 50 states; v4 = freshness (all automation moved here); v5 = fact-correctness checks. Every vN.A is that version's planning phase; work phases in order. Open decisions filed in §6 under the phase that needs them. v1.A marked done. Added `docs/architecture.md`: module map, data model, page generation, ADR-001–004, tracked refactors (substring food matching, duplicate head tags), known issues (soft 404s, CI red until v1.C, FL statute URL).

## 2026-09-15 — v1.C, v1.D, v1.E

> "push and do v1.C, v1.D and v1.E - all permissions granted till then". v1.C: tracked `pnpm-lock.yaml`, vitest env `jsdom` → `node`; first green CI (`e3a28ae`). v1.E: `src/pages/404.astro` + `not_found_handling: "404-page"`; unknown URLs verified 404 live (`081190c`). v1.D: 5 parallel research agents checked every fact against official sources; key quotes re-fetched and checked before editing. Rewrote all 5 state files (TX SB 541, CA 2026 caps, dead NY/OH/TX URLs, unsourced ranges removed). Schema: nullable sales channels ("Not addressed"), `allows_all_except_prohibited`, `food_status_overrides`; matcher now matches at word starts.

## 2026-09-22 — BUG-001 / BUG-002: CA cap tiers, FL out-of-state shipping

> Operator reported two live errors: FL "Out-of-state shipping: Yes" and a CA state page stuck at $150,000 while compare showed $177,756. Findings: compare and the state pages share one data source; the CA report came from the pre-v1.D `genai/` export and isn't served. Operator decisions: FL → `not_authorized` (new third `ChannelStatus` value, "No — not authorized"); CA → per-tier `SalesCapTier` with its own source and verified date, and compare shows every tier. CA caps re-verified against the CDPH 2026 PDF. New `docs/bugs.md`, ADR-007, v4 open question for CPI change detection.

## 2026-09-22 — v1.G–v1.K planned; v1.F started

> Legislative change tracker requested; per the new global rule (new feature → place in PRD first), it was slotted as v1.G–v1.K after v1.F (option A). "commit and start v1.F": og:image, home title < 60, tsconfig.json, BreadcrumbList, env-gated GA4. Waiting on the operator: GA4 measurement ID, GitHub repo rename (CHECK_040).

## 2026-09-22 — v1.F partial, pushed; session paused

> Home description no longer claims "every U.S. state" (count from `STATES.length`). v1.F committed (`fdf1217`) and pushed. Remaining v1.F items are in prd.md §6: the GA4 measurement ID and CF env var, and the GitHub repo rename (CHECK_040). Next after v1.F: v1.G (its open questions are also in §6).

## 2026-09-25 — v1 closed; change tracker moved to v4

> "move rest of v1.f till v1.k into v4 or v5". v1.F marked done with its shipped scope; the GA4 ID + repo rename became v4.B; the change tracker (v1.G–v1.J) became v4.C–v4.F, and the link audit (v1.K) became v4.G. v1 acceptance no longer includes the tracker; v4 acceptance does. Open questions relabeled. Next: v2.A (more states). Earlier the same day: live-site + GSC check of v1.F — 4 of 63 URLs recrawled since the deploy, 2 unknown to Google.

## 2026-09-25 — v2.A: 15 states picked, v2 split into 3 batches

> "do v2.A - you pick 15 states and plan rest of v2 work", then "split v2 into phases of 5 states each so google has time to digest it". Ahrefs had 0 API units and GSC (90d, 136 queries) had no queries for uncovered states, so states were ranked by Census 2024 population. v2.B PA IL GA NC MI; v2.C NJ VA WA AZ TN; v2.D MA IN MD MO WI; each later batch waits until the previous batch is indexed. v2 open questions answered in §6.

## 2026-09-25 — v2.B: PA, IL, GA, NC, MI

> "commit and start v2.B". One research agent per state, official sources only, quote logs in the session scratchpad. Fees/caps re-checked independently against PA statute, ILCS, MCL, GA HB 398 FAQ, NCDA&CS page. Added an IL dried-goods override (dehydrated tomato/melon prohibited). 114 pages, tsc + 38 tests green. Awaiting operator review before commit.

## 2026-09-25 — v2.B pushed; session handoff

> v2.B committed (`484f98a`) and pushed; ADR-008 records the four v2.B judgment calls (GA training, NC permit, PA/NC out-of-state, GA honey → Unclear). Deploy was not yet live at the last check. Next session:
> 1. Confirm the deploy: `/states/michigan/` returns 200 and the home page says "10 U.S. states".
> 2. Request indexing in GSC for `/states/california/`, `/states/florida/`, `/guides/license-cost/florida/`, `/guides/sell/jams-and-jellies/ohio/`, plus the 5 new state pages.
> 3. v2.C is gated: start only after `lamill settings gsc recrawl --site cottagefoodmap.com --since 2026-09-25T20:00Z` shows v2.B's 50 URLs indexed (the command inspects at most 50 URLs per run; pass `--urls` for the rest).
> 4. After 2026-10-01, recheck Michigan's caps: MDARD may publish CPI-adjusted figures.
> 5. Growth reviews due 2026-10-13 (titles, v1.D) and 2026-10-23 (v2.B).

## 2026-10-05 — v2.C: NJ, VA, WA, AZ, TN

> "push and start on next set of states". Pushed the v2.B handoff (`93f8827`). Gate check: 45 of v2.B's 50 URLs crawled and PASS; the 5 honey guides are unknown to Google (request indexing manually). One research agent per state, official sources only, quote logs in the session scratchpad; fees/caps re-fetched independently (NJ FAQ, WSDA page, RCW 69.22, A.R.S. § 36-932, Va. Code § 3.2-5130). ADR-009 records five calls (AZ/TN farmers market, WA online in-state, NJ out-of-state and pickles, VA caps and honey). `lamill settings gsc status --refresh` crashes on a 403 for an unrelated property (virtually.co.in); baseline pulled from the GSC API directly. 164 pages, tsc + 38 tests green. Awaiting operator review before commit.

## 2026-10-05 — fill missing fields

> "help me fill in any missing fields". Scaffold placeholders filled in `AI_AGENTS.md` (Goals from PRD §3, truncated ICP, duplicate Content strategy, out-of-scope, post-deploy checklist: GSC verified, sitemap submitted 2026-06-19), `docs/CLAUDE.md` (Project, Deferred decisions from PRD non-goals), `README.md`. `AI_AGENTS.md` versioning no longer allows `vN.X.Y` (matches `portfolio/AI_AGENTS.md`). Last unverified data field resolved: Pennsylvania training = No (3 Pa.C.S. § 6510(c), "Food establishments are exempt from this chapter"; farmers-market stands selling only non-TCS foods exempt under § 6510(b)(1)). 0 Unverified facts remain across 15 states.

## 2026-10-21 — v2.C gate check; guide-depth audit; v2.D re-slotted

> "run the gate check", then "are all filled in pages thick and useful based on our custom skill?", then "option 1 — make it v2.D". Gate: `lamill settings gsc recrawl` on v2.C's 50 URLs (`--no-append`): 48 PASS; `/guides/license-cost/virginia/` and `/guides/labeling/virginia/` are "Discovered – currently not indexed". Audit of `dist/` against write-lamill-seo-page: state pages thick (782–1,697 words); 135 guide and food pages thin (72–303 words, no H2s or FAQ, 1–2 internal links, disclaimer repeated on 144 pages). PRD: v2.D is now guide depth; the MA/IN/MD/MO/WI batch moved to v2.E. Awaiting operator sign-off on the v2.D breakdown before code.

## 2026-10-21 — v2.D: guide depth

> "never invent things. Be sure to always cite the sources". Rule recorded in the v2.D row and ADR-010. New `src/data/guide.ts` (cited statements) + `src/components/guide/`; sell, license-cost, labeling, and food pages rebuilt from facts only. An agent checked all 16 food-status overrides against their official pages (all confirmed; IL honey and IL pickles wording corrected) and they now carry `sources`. Sample label dropped (would imply unstated layout rules). `guides.test.js`: override sources, guide → state + hub links, FAQPage matches visible text, no 8+ word sentence on > 15 pages. GSC baseline in growth.md. tsc clean, 46 tests green. Awaiting operator review before commit.

## 2026-10-21 — v2.E: MA, IN, MD, MO, WI

> "now build v2.E". One research agent per state, official sources only, quote logs in the session scratchpad. Fees/caps re-fetched independently (Md. 2026 ch. 320 $100,000 eff. 2026-10-01; RSMo § 196.298; IDOH homestead memo "No annual gross income restrictions" for HBVs; Wis. Stat. § 97.29 $5,000; Boston $100/yr). Indiana fee re-cited to the IDOH handbook (IC 16-42-5.3-12 only bars local licensure). Overrides added: MO coffee & tea → No, WI candy → No, WI honey → Unclear. ADR-011 records six calls. 214 pages, tsc + 46 tests green. Awaiting operator review before commit.

## 2026-10-21 — growth reviews; compare page queued as v2.F

> "update growth logs", "our compare tool already got a backlink - check on compare tool", then "option 1 — make it v2.F but dont do it yet". Filled the overdue reviews (2026-06-09 → shipped; 2026-09-15 titles/slash → shipped; v1.D → testing, extended to 2026-11-10) from GSC 28d to 2026-10-18. Compare: indexed, 16 imp / 0 clicks in 90d, no cited cells; the backlink couldn't be identified (Ahrefs 0 units until 2026-11-03; GSC Links report has no API). v2.F added to the PRD as planned.

## 2026-10-21 — v3 tools added

> "first brainstorm few more tools like compare tool", then "add these to v3 - all of them, why not". Added v3.B–v3.H (map, food × state grid, sales-cap checker, two-state diff, startup checklist, label checklist, sales-channel filter); v3 theme now "all 50 states + data tools"; ordering vs. state batches is a v3.A open question. Not started.

## 2026-10-23 — v2.B growth review

> "do the v2.B growth review". GSC 28d 2026-09-23 → 2026-10-20 via the portfolio GSC client (searchanalytics + URL Inspection API). All 50 v2.B URLs "Submitted and indexed"; 507 imp · 5 clicks · pos 16.4 across them. State pages take impressions on head terms at pos 61–85; guides rank 5–14 on narrow queries. Entry → shipped. v2.C (in-window) confounds the site totals.

## 2026-10-23 — v2.F: cited compare page

> "start v2.F". `compare.astro` rebuilt: each of the 140 cells shows value + source link + verified date (tiered caps cite each tier); "What the table shows" summarizes each column with counts from the verified facts; title carries the state count; one-line disclaimer; BreadcrumbList crumb. Fees shown as stored; the fee term stays on state pages (tracked refactor). New `compare.test.js`. 214 pages, tsc clean, 50 tests green. Awaiting operator review before commit.

## 2026-11-03 — v2.G: state images

> "wire the new state images into cottagefoodmap.com" (generated images, `images.jsonld.json`, `image-sitemap.xml`; don't edit them). Not in the PRD, so it was placed as v2.G on operator choice. Image text claims each food is "popular" / "sold under" state law, uncited (ADR-010), so the operator chose "check each product first", then "clearly allowed only": checked 20 products against cited allowed/prohibited lists, 10 shown (ADR-012). Image after "At a glance", lazy, alt from `description`, no visible caption; `ImageObject` JSON-LD; `robots.txt` lists the image sitemap. tsc clean, 54 tests green. Awaiting operator review before commit.

## 2026-11-03 — v2.C growth review

> "do the v2.C growth review". GSC 28d 2026-10-04 → 2026-10-31 via the portfolio GSC client (searchanalytics + URL Inspection API). 49 of 50 v2.C URLs indexed (`/guides/labeling/virginia/` still "Discovered – currently not indexed"); 994 imp · 17 clicks · pos 9.1, all clicks on "can I sell" guides. Entry → shipped. v2.D/v2.E/v2.F (in-window) confound the totals.

## 2026-11-03 — v2.G: re-check regenerated images

> imagemill regenerated the images: confirm the 10 new products against each state's `allowed_foods` and add them to `CHECKED`, `git rm` the image files with no `images.jsonld.json` key, run the tests, and commit (don't deploy). 9 of 10 confirmed and added. WI cranberry walnut bread doesn't pass the strict ADR-012 rule (bread isn't named; same as MA cranberry bread), so the operator chose to keep it hidden. 40 unused files removed, 20 left. 19 of 20 state pages show an image. New orphan-file test. tsc clean, 55 tests green.

## 2026-11-24 — BUG-003: crawl redirects audit

> "GSC shows 20% of crawl requests return 301 redirects, apparently due to trailing-slash inconsistencies. Audit and fix…". Audited `dist/`: 6,366 same-site URL references (237 unique) across links, canonicals, og:url, JSON-LD, and both sitemaps, all canonical, all 200 live without following redirects. Trailing-slash redirects are Cloudflare 308s on pre-v1.B slashless URLs (9 still in GSC page data, 25 imp); the only 301 is http → https. Historical redirects kept. Added `canonical-urls.test.js` (dist-level guard). 59 tests green, tsc clean. Not committed.

## 2026-11-24 — v2.H: crawl efficiency + discoverability

> Screenshot: GSC Crawl stats "Moved permanently (301)" examples, which are slashless legacy URLs and `http://`; their 308s are counted as 301 (BUG-003 updated). Then a crawl list (lastmod, orphans/click depth, broken links/redirect chains, canonical/robots, links to new pages, duplicates/thin content, Googlebot via Cloudflare, regression tests; "prioritize crawl efficiency and discoverability before expanding content"). Not in the PRD: the operator placed it as v2.H ("option 1, your defaults"). Built: lastmod from rendered `<time data-verified>` dates (ADR-013); "Recently reviewed states" block ranked by `last_reviewed` (first try ranked by newest `last_verified` and surfaced GA/IL over the new batch, so it was switched); state pages link to their 7 sell guides (was v4.G); `crawl.test.js` (each check mutation-tested); `scripts/crawl-check.mjs` live. One redirect chain remains: `http://` + slashless takes 2 hops (Cloudflare edge). tsc clean, 78 tests green. Not committed.

## 2026-12-03 — overdue growth reviews

> "do the overdue growth reviews". GSC 28d 2026-11-03 → 2026-11-30 via the portfolio GSC client (searchanalytics web + image, URL Inspection on all 213 sitemap URLs; the client crashed when run threaded, so it ran sequentially). v1.D → shipped (Texas clicks flat across 3 windows; 210 of 213 indexed; not indexed: license-cost/florida, sell/dried-goods/new-york, sell/jams-and-jellies/ohio). v2.D → shipped (15-state like-for-like: can I sell 26 → 72 clicks, CTR 1.5% → 2.0%; license cost pos 17.4 → 9.7; labeling flat; food pages 51 → 1,001 imp). v2.E → shipped (50/50 indexed; 1,467 imp · 23 clicks · pos 8.3; v3.A gate met). v2.F → testing, review 2026-12-31. v2.G → testing, review 2026-12-29 (no control group left after the 19-of-20 image re-check).

## 2026-12-03 — v3.A: 10x goal + keyword sizing

> "make 10x the v3.A goal and start keyword sizing". v3.A row now carries the 10x goal (7,651 → ≈ 76,000 per 28 days). Ahrefs unusable (trial, 0 units); DataForSEO volumes via treg ($0.09, 266 keywords) + 2 SERPs ($0.0008) + GSC queries and per-category yields. `docs/keyword-sizing.md`: long tail (new foods + 50 states) ≈ 3.7x (estimate); 10x needs `<state> cottage food law` (27,630/mo covered) and national head terms (≈ 20,000/mo), a PRD §3 non-goal. Two v3.A open questions added. Not committed.

## 2026-12-03 — v3.A item 1: why state pages rank ~80; v3.B placed

> "commit and push, then start item 1", then "yes, add it as v3.B, commit and push, then build it". GSC: state pages rank weighted pos 79.7 on head terms. 4 SERPs (TX/FL/OH/MI) + Ahrefs free DR: DR 1.9 and 2.5 sites rank on page 1, so the page is the gap (H1 "Ohio", label H2s, no FAQ, no page date, ~850 vs 1,800–3,000 words). Diagnosis appended to `docs/keyword-sizing.md`. v3.B "state pages for head terms" inserted; old v3.B–v3.I → v3.C–v3.J.

## 2026-12-03 — v3.B: state pages for head terms

> "yes, add it as v3.B, commit and push, then build it". Docker isn't reachable from this session and `dist/`/`node_modules` are root-owned, so builds and tests ran in a scratch copy (Node 20, Vite cache redirected, `vitest --configLoader runner`). New `src/data/statePage.ts`; state page rewritten in Astro (React `StateDetail` → `StateGlance` for the fact table). Fixed `permitPhrase` ("state permit" for MA/IL local permits). `state-pages.test.js` mutation-tested. tsc clean, 158 tests green. ADR-014; growth entry (baseline pos 79.7). Not committed.

## 2026-12-03 — v3.C: labeling guides

> "commit and push, then fix the thin labeling guides". Pushed v3.B (`dee88ca`). Placed the fix as v3.C (former v3.C–v3.J → v3.D–v3.K). New `src/data/labeling.ts` matches each state's label lines to 10 items; four misclassifications found and fixed (AZ website address, GA verbal disclosure, NJ quoted "New Jersey", TX operation name), kept as regression tests. Labeling guides 684–1,005 words. ADR-015; growth entry. tsc clean, 188 tests green. Not committed.

## 2026-12-03 — v3.D: home and foods hubs

> "commit and push, then fix the thin home and foods hubs". Pushed v3.C (`505e7c0`). Placed as v3.D (former v3.D–v3.K → v3.E–v3.L). New `src/data/hubs.ts`; home and `/foods/` rebuilt from cited facts as grouped cross-state questions (FAQPage) plus a food × state grid (part of v3.F). Dropped one uncited sentence ("the rules differ in every state"). guides.test.js FAQ text extraction now drops inline tags. `hubs.test.js` mutation-tested. ADR-016; growth entry. tsc clean, 192 tests green. Not committed.

## 2026-12-03 — v3.C follow-up: state/labeling overlap

> "commit and push, then fix the state/labeling overlap". Pushed v3.D (`76064ce`). The state page's label question repeated the full label list and notes that the labeling guide carries. Now it states the requirement count and the required statement, then links the labeling guide; the start step points to the guide's checklist. Recorded on the v3.C row (a fix to that phase's scope) and in ADR-014. New state-pages test: no non-statement label line in the state page's label section (mutation-tested). tsc clean, 212 tests green. Not committed.

## 2026-12-03 — v3.C follow-up: permit/license-cost overlap

> "commit and push, then fix the permit/license-cost overlap". Pushed the label follow-up (`05c7b1e`). The license-cost guide repeated the state page's permit details, training/inspection notes, and cap detail; the state page repeated the fee notes. Now each page owns its topic and answers the other's in one cited sentence plus a link. License-cost guides 497–600 words; their word floor lowered 500 → 450 (documented in crawl.test.js). New state-pages test checks both directions (mutation-tested). tsc clean, 232 tests green. Not committed.

## 2026-12-03 — v3.E: license-cost guides + states directory

> "fix the thin license-cost guides and states hub". Placed as v3.E (former v3.E–v3.L → v3.F–v3.M). The cited data has little cost content beyond each fee and its notes, so the guides gained what the data supports: fee terms (`license_fee_term_years`, restated from cited notes; closes the "fee term not stored" refactor), cost over time, where to apply, and per-year comparison. No-fee guides stay short. `/states/` had the home page's H1; now a directory with each state's cited summary, guide links, and the uncovered states. ADR-017; growth entry. tsc clean, 238 tests green. Not committed.

## 2026-12-03 — code session
- **Asked:** Status check, the overdue growth reviews, a plan to grow impressions 10x, then fixes for thin or overlapping pages (state, labeling, home/foods hubs, license-cost, `/states/`), with a commit and push after each.
- **Changed:** Five growth reviews and keyword sizing written. State pages, labeling guides, the home and `/foods/` hubs, license-cost guides and the `/states/` directory rebuilt from cited data, with tests. PRD phases v3.B–v3.E added. All committed and pushed, last commit `c2aa2eb`.
- **Decided:** 10x impressions is the v3.A goal. State head terms are now a target; national terms aren't. The license-cost text cut shipped as is. The remaining short pages stay short rather than padded.
- **Open:** Growth reviews due 12-22, 12-29 and 12-31. Pick the new food categories. Cloudflare redirect rule. Request indexing for 3 URLs. Optional Texas ingredient-label re-check.

## 2026-12-07 — code session
- **Asked:** How many pages the last commit (v3.E) changed, and how many changed since Google last crawled them; whether those changes risk a Google penalty; whether there's a per-commit Google gate; a lamill prompt for per-commit penalty checks (scaled content, fake freshness, misleading markup).
- **Changed:** Created `docs/handoff-lamill-penalty-checks.md`. Added `docs/handoff-*.md` to `.gitignore`. Committed and pushed `docs/Prompts.md` (163325d) and `.gitignore` (1ade38a). Copied the handoff file to the portfolio repo's `docs/`.
- **Decided:** v3.E changed 44 pages and added none. 140 pages changed since their last crawl, 92 with visible changes. Penalty risk is low. Keep the handoff file out of git.
- **Open:** Whether to build a gate, and which kind, is still undecided. The handoff copy in portfolio is untracked with no ignore rule. Manual indexing requests for the 16 state pages are pending.
