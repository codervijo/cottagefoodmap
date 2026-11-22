---
project: cottagefoodmap.com
prd_version: 2
project_version: v2.G
status: active
owner: Vijo
last_updated: 2026-11-21
---

# cottagefoodmap.com — PRD

## 1. Problem

People who want to sell baked goods, jams, or candy from a home kitchen hit the same wall:
cottage food rules differ in every state, official .gov pages are dense and incomplete, and a
search returns a generic summary that doesn't answer "can I sell this here, and what will it
cost me." cottagefoodmap.com answers those specific questions per state — license cost, permits,
allowed and prohibited foods, labeling, sales channels — with every fact cited to a primary
source and dated. The defensible asset is the maintained, cited, structured data, not the prose.

## 2. Users

Aspiring and active home-based food sellers in the US. Core user: an individual with a real
product (baked goods, jams, canned goods, candy), no legal background, and a low budget, who has a
concrete trigger — a farmers market, Instagram orders, scaling a hobby — and is anxious about
selling legally without hiring a lawyer. They search narrow questions ("cottage food license cost
in Texas", "can I sell from home in Ohio") and want a fast, plain-English, sourced answer for
their state. Audience size: not yet sized.

## 3. Goals & non-goals

**Goals:**
- Be the most trusted per-state reference for US cottage food rules: every fact cited to a
  primary source and dated, or explicitly marked `Unverified` — never guessed.
- Capture the long tail of specific per-state queries (cost, permit, per-food allowance,
  labeling, where-to-sell) that generic answers don't fully satisfy.
- Grow coverage in steps that keep the data standard: 5 states (v1) → 20 (v2) → 50 (v3), then
  make freshness automatic (v4), then add automated fact-correctness checks (v5).
- Count toward the sites/* workspace goal of 30 commercial sites with SEO traffic.

**Non-goals:**
- Legal advice — the site is an informational reference that points to the official agency.
- Email capture, affiliate, lead-gen, or a paid toolkit — not on the v1–v5 roadmap.
- Chasing the generic "[state] cottage food law" head terms.
- Automated freshness tooling before v4.

## 4. Versions

Two-level versioning convention (canonical: `sites/portfolio/AI_AGENTS.md`):

- `vN` = major capability tier; SemVer-MAJOR semantics.
- `vN.X` = phase letter within a tier; internal slicing.
- `vN.A` = always the planning phase for version N; build phases start at `vN.B`.

| Version | Theme | Acceptance |
|---|---|---|
| v0 | scaffold | local builds, CF wrangler.jsonc + public/_headers in place, repo initialized |
| v1 | 5 states, trustworthy and fresh | CA, FL, NY, OH, TX live; every fact re-verified against its primary source (or marked `Unverified`); no known wrong answers; unknown URLs return a real 404; CI green |
| v2 | 20 states | 15 more states at the v1 data standard |
| v3 | all 50 states + data tools | remaining 30 states at the v1 data standard; interactive tools built only from the cited state data (map, food × state grid, cap checker, two-state diff, startup checklist, label checklist, sales-channel filter), added 2026-10-21 |
| v4 | freshness | stale facts flagged automatically; source changes detected on a schedule; freshness exposed to search engines; public changelog of verified changes; a sourced legislative change tracker (enacted and pending), moved from v1 on 2026-09-25 |
| v5 | fact-correctness checks | unit tests that catch wrong or inconsistent facts before they ship (e.g. contradictions between fields, allowed/prohibited conflicts, answers that don't match the data), run in CI |

## 5. Phases

| Phase | Theme | Features | Status |
|---|---|---|---|
| **v0.A** | scaffolded | `portfolio new bootstrap` ran; standard files written; git initialized | ✅ |
| **v1.A** | plan v1 | this PRD: problem, users, goals, v1–v5 roadmap; open decisions assigned to the phase that needs them (§6) | ✅ |
| **v1.B** | Astro port + SEO baseline | TanStack Start → Astro static (`181289c`); 63 prerendered pages (5 states × state, license-cost, labeling, 7 food guides; food categories; compare); trailing-slash canonicals + internal links; answer-first guide titles/descriptions; food-status matcher fix — category on both lists is "restricted", not "prohibited" (`82e94eb`) | ✅ |
| **v1.C** | CI green | commit `pnpm-lock.yaml` (CI runs `--frozen-lockfile`); vitest environment `jsdom` → `node` (no DOM tests; `jsdom` was never installed); CI passes on push (`e3a28ae`) | ✅ |
| **v1.D** | re-verification pass | all 60 facts (5 states × 12) re-checked against primary sources; values corrected, `last_verified` updated only after a real check; unconfirmable facts → `Unverified`; stale source URLs fixed (e.g. `FL_STATUTE` pinned to the 2023 edition). Done 2026-09-15: all 5 states rewritten from official sources; TX updated for SB 541 (cap $150,000, any food except 6 categories, new label disclosure, wholesale to vendors); CA 2026 CPI caps ($88,878 / $177,756); dead source URLs replaced (NY, OH, TX agency pages); unsourced figures removed; sales channels an official source doesn't address shown as "Not addressed" | ✅ |
| **v1.E** | unknown URL handling | unknown URLs return HTTP 404 with a `404.astro` page (links to states, foods, guides) instead of 200 + home page; replace `not_found_handling: "single-page-application"` in `wrangler.jsonc`; verified live 2026-09-15 (`081190c`) | ✅ |
| **v1.F** | conformance + SEO gaps | `og:image`; analytics (no data on CTR changes without it); home `<title>` under 60 chars; `tsconfig.json`; BreadcrumbList schema. Done 2026-09-22: site-wide `og:image` (`public/og.png`, 1200×630) + `summary_large_image`; home title 73 → 55 chars; home description/og/twitter said "every U.S. state" → "5 U.S. states so far, with the rest being added" (count from `STATES.length`); `tsconfig.json` (astro strict, `tsc --noEmit` clean); BreadcrumbList on every page but home/404 (`Seo.astro`, `crumb` prop); GA4 snippet in `Layout.astro`, injected only when `PUBLIC_GA_ID` is set; `built-head.test.js`. GA4 measurement ID + CF env var and the GitHub repo rename moved to v4.B (2026-09-25) | ✅ |
| **v2.A** | plan v2 | 15 states picked by population (Census 2024 estimates, `NST-EST2024-ALLDATA.csv`), because keyword data was unavailable (Ahrefs out of units; GSC 90d shows no queries for uncovered states); sourcing workflow and schema policy in §6; build split into 3 batches of 5 so Google indexes each batch before the next arrives | ✅ |
| **v2.B** | states batch 1 | Pennsylvania, Illinois, Georgia, North Carolina, Michigan at the v1 data standard; +50 pages (10 per state); growth.md entry with baseline. Researched 2026-09-25: 59 of 60 facts verified (PA training `Unverified`); fees PA $35/yr, IL varies (≤ $50), GA/NC/MI none; caps MI tiered $50,000 / $75,000, others none. GA: HB 398 (eff. 2025-07-01) removed the license and fee; GDA rules not yet amended. MI: 2025 PA 51 caps, CPI-adjustable from 2026-10-01. PA and NC are inspected registrations, not exemptions. GA honey → Unclear; calls recorded as ADR-008. 114 pages built, tsc + 38 tests green | ✅ |
| **v2.C** | states batch 2 | New Jersey, Virginia, Washington, Arizona, Tennessee at the v1 data standard; +50 pages (10 per state); growth.md entry with baseline. Gate check 2026-10-05: 45 of v2.B's 50 URLs crawled and PASS; the 5 `/guides/sell/honey/<state>/` pages are unknown to Google; started on operator go. Researched 2026-10-05: 60 of 60 facts verified; fees NJ $100 / 2 yr, WA $355 / 2 yr, VA/AZ/TN none; caps NJ $50,000, WA $35,000, VA none ($9,000 for pickles and acidified vegetables), AZ/TN none. VA: HB 402 (2026 Acts ch. 605, eff. 2026-07-01) allows sales at any location, online, and by mail within Virginia. TN: Food Freedom Act (2022 PC 862, 2025 PC 431 adds TCS foods); AZ: 2024 HB 2042 TCS expansion; both allow all foods except a short list. Pending, not law: NJ A5229 ($100,000 cap), S4648 ($150,000, in-state mailing, retail); WA HB 2703 (extracts). Calls recorded as ADR-009. 164 pages built, tsc + 38 tests green | ✅ |
| **v2.D** | guide depth | Make the 3 guide templates useful on their own, using only facts already in the cited state data. **Rule (operator, 2026-10-21): never invent anything; every factual statement on a guide shows the citation for its source** (the `source_url` / `last_verified` of the `Fact` it comes from). Explanatory text may only restate a cited fact or define a site term (e.g. what "with limits" means); a state with sparse facts gets a shorter page, not filler. Sample-label fields are placeholders (`[Your business name]`), not made-up values. Gate audit 2026-10-21 against the SEO page skill: 135 of 163 pages are thin: "can I sell" 88–303 words (105 pages), license cost 72–91 (15), labeling 118–188 (15), food categories ~150 (7); no H2s, no FAQ, 1–2 internal links per guide; the disclaimer repeats word for word on 144 pages and the status explainer on 105. **Can I sell:** H2 sections; what "with limits" / "unclear" means for this food in this state (matched items, override reason, notes); the state rules that apply to selling it (permit, fee, cap, channels, labeling, training, inspection), each with its source; **License cost:** permit details, term/renewal, other required steps (training, inspection) and whether the source names their costs, sales cap, and this state's fee next to the other covered states (computed from data); **Labeling:** every required label element and the state's labeling notes; **Food categories:** a sourced explanation and per-state reasons alongside the status table; **All guides:** a FAQ written from the state's facts with FAQPage JSON-LD matching the visible text; links up to the state page and hub plus 2–4 related pages (other foods in the same state, the same food in other states); the disclaimer cut to one short line instead of a repeated paragraph. Tests: FAQPage text matches the visible FAQ; no body sentence of 8+ words on more than 15 pages (footer excluded); every guide links to its state page and hub. growth.md entry with baseline. Built 2026-10-21: `src/data/guide.ts` turns facts into cited statements; question sections with FAQPage JSON-LD on 97 of 105 "can I sell" guides (the 8 "No" guides list what the state does allow instead), all 15 license-cost and all 15 labeling guides; license-cost guides add a cited 15-state fee table; food pages show each state's matched list items or guidance with sources. Word counts (median): can I sell 146 → 624, license cost 80 → 749, labeling 143 → 345, food pages 152 → 951. All 16 `food_status_overrides` now carry `sources` (each checked against the official page on 2026-10-21; IL honey reason corrected to "regulated under the USDA", IL pickles example replaced with the statute's wording). Dropped: the sample label. The label rules are free text per state (conditional lines, food-specific lines), so a generated mock-up would imply layout rules no source states; it needs structured per-state label data first. tsc clean, 46 tests green | ✅ |
| **v2.E** | states batch 3 | Massachusetts, Indiana, Maryland, Missouri, Wisconsin, built on the v2.D templates; v2.C indexing gate met 2026-10-21 (48 of 50 pages indexed; the Virginia license-cost and labeling guides "Discovered – currently not indexed"). Researched 2026-10-21: 60 of 60 facts verified; fees MA set locally (Boston $100/yr), IN/MD/MO/WI none; caps MD $100,000 (2026 Md. Laws ch. 320, eff. 2026-10-01; COMAR and MDH guidance still say $50,000), MA/IN/MO none, WI none for home bakers ($5,000/yr for home-canned pickles and fruits, in notes). IN: IC 16-42-5.3 home-based vendors (the old IC 16-42-5-29 was repealed in 2022); HEA 1424 (2026) adds a separate homestead-vendor route, described in caveats. WI: only home-baked goods are protected since 2024 WI App 69 reversed the 2022 extension to other shelf-stable foods; AB 748 / SB 739 failed. MO: cottage law covers only baked goods, canned jams/jellies, and dried herbs. MA: local board-of-health Retail Residential Kitchen permit with inspection. Calls recorded as ADR-011. 214 pages built, tsc + 46 tests green | ✅ |
| **v2.F** | cited compare page | Bring `/compare/` up to the v2.D standard (ADR-010) now that it has a backlink: every table cell shows the source and verified date of the fact it comes from; a short sourced summary per column (permit, fee, cap, online, out-of-state, training, inspection), with counts computed from the data; tiered caps and two-year fees shown as stored. Audit 2026-10-21: no cell is cited, 232 words, 16 imp / 0 clicks in GSC (90d), indexed (last crawl 2026-10-12). Queued by operator 2026-10-21. Built 2026-10-23: every cell shows its value plus a "Source" link (full title on hover) and verified date; tiered caps cite each tier; "What the table shows" summarizes each column with counts computed from the verified facts (permit 8 of 20; no state fee 14, fee 3, local 3; cap 7 of 20, $35,000–$250,000, 2 tiered; online in-state Yes 17 / Not addressed 3; out-of-state Yes 2 / No 10 / not authorized 7 / Not addressed 1; training 8; inspection 5); fees shown as stored, with the term left to state pages (fee term still not in the schema, §7 tracked refactor); title now carries the state count; BreadcrumbList crumb; one-line disclaimer. Body text 232 → 472 words, citations and site chrome excluded. `compare.test.js`: 7 cells per state, every cell cited with a date or "Unverified", every tier shown, every state linked. tsc clean, 50 tests green | ✅ |
| **v2.G** | state images | Wire the externally generated state images (`public/images/<state>-cottage-food-<product>.webp`, 1200×800, © lamill.io; `src/data/images.jsonld.json`; `public/image-sitemap.xml`; all regenerated by another tool and never edited here) into `/states/<slug>/`: alt = `description`, explicit width/height, lazy-loaded below the fold, the entry's `ImageObject` as JSON-LD; matched by `<slug>-cottage-food-` prefix or `contentUrl` path; no page or no entry → no image. `Sitemap: …/image-sitemap.xml` in `robots.txt` (entries for uncovered states are expected). Per ADR-010, each pictured product is checked against the state's cited food data first, and an image whose product conflicts is left out. Test: every shown image has its JSON-LD, dimensions, and alt. Queued by operator 2026-11-03. Built 2026-11-03: `src/data/images.ts` shows an image only if its key is in `CHECKED` (ADR-012); of 20 covered states, 10 checked and shown (AZ, FL, GA, MI, NJ, OH, TN, TX, VA, WA); IN conflicts with its data, NC/MD/MO/NY/CA unsupported, IL/MA/PA/WI product not named (operator chose "clearly allowed only"). Image placed after "At a glance", `loading="lazy"`, 1200×800, alt from `description`; caption not rendered; `ImageObject` JSON-LD as supplied. `images.test.js`. tsc clean, 54 tests green. Re-check 2026-11-03 after imagemill regenerated the images: 9 of the 10 replacement products pass (CA, IL, IN, MD, MA, MO, NY, NC, PA), so 19 of 20 states show an image; WI cranberry walnut bread is held back (product not named, ADR-012); the 40 image files with no `images.jsonld.json` entry were removed; new test: every image file has a JSON-LD entry. tsc clean, 55 tests green | ✅ |
| **v3.A** | plan v3 | resolve the v3 open questions in §6; define v3 build phases | planned |
| **v3.B** | cottage food map | US map shaded by one field at a time (permit, fee, cap, online in-state, out-of-state shipping); each state links to its page; values and legend from cited facts; uncovered states shown as not yet covered; operator-added 2026-10-21, order vs. state batches set in v3.A | planned |
| **v3.C** | food × state grid | 7 food categories × all covered states, Yes / With limits / No / Unclear, each cell linking to its "can I sell" guide; operator-added 2026-10-21, order vs. state batches set in v3.A | planned |
| **v3.D** | sales-cap checker | enter expected annual sales; shows which states' caps it stays under or exceeds, every tier for tiered caps, each cap cited; operator-added 2026-10-21, order vs. state batches set in v3.A | planned |
| **v3.E** | two-state diff | pick two states; shows only the fields that differ, each side cited; operator-added 2026-10-21, order vs. state batches set in v3.A | planned |
| **v3.F** | startup checklist | pick a state; ordered steps (permit/registration, training, inspection, fee, label items), each from a cited fact; printable; operator-added 2026-10-21, order vs. state batches set in v3.A | planned |
| **v3.G** | label checklist | pick a state and food; every required label line plus lines naming that food, as a tick-box list (not a mock label, per ADR-010); operator-added 2026-10-21, order vs. state batches set in v3.A | planned |
| **v3.H** | sales-channel filter | filter states by channel (online in-state, delivery, farmers market, out-of-state shipping, retail/resale), using the stored ChannelStatus values incl. Not addressed / not authorized; operator-added 2026-10-21, order vs. state batches set in v3.A | planned |
| **v3.I** | label checklist image | Per covered state, an original image of the state's required label statements for image search ("cottage food label requirements", "texas ingredient label requirements", "ohio cottage food label example" — 73 web impressions on label queries in the 90 days to 2026-11-18, 1 image-search impression site-wide; small, but impressions are the funnel stage being optimized). **Per ADR-010 this is a checklist, not a sample label:** every line is a cited `Fact` (same data as v3.G), source and verified date printed on the image, no layout, font or placement implied; a state with sparse label facts gets a shorter list, not filler. Rendered at build time from the data (SVG → PNG/WebP), not by imagemill — generated images can't be trusted to reproduce cited text. On the state page and the v3.G checklist page, with alt text, explicit size, `ImageObject` JSON-LD and an `image-sitemap.xml` entry (v2.G conventions). Operator-added 2026-11-21; builds on v3.G's data, so it follows v3.G. | planned |
| **v4.A** | plan v4 | resolve the v4 open questions in §6; define v4 build phases | planned |
| **v4.B** | conformance leftovers *(from v1.F)* | GA4 measurement ID + `PUBLIC_GA_ID` in Cloudflare (snippet already in `Layout.astro`); GitHub repo rename to the full domain (CHECK_040) | planned |
| **v4.C** | change data model | `LawChange` dataset under `src/data/changes/` reusing `Fact<>` (instrument, status, effective date, summary, field changes with from → to); stable per-fact anchors on state pages from one `FACT_ANCHORS` map (`#fact-<field>`); drift test: newest effective change per field must match the current `StateLaw` value; test that all 63 baseline sitemap URLs still resolve | planned |
| **v4.D** | legislative research | history of each state's cottage food law, from its origin to the present, plus pending bills, for CA, FL, NY, OH, TX; primary sources only (bill text, statute, session law, agency notice, register); unsourceable items go in a gap log in `docs/changes-research.md`, not into the data; operator reviews | planned |
| **v4.E** | change pages + linking | `/changes/` (all states, newest first, filter by state and year, pending bills marked "Not law"); `/changes/<state>/`; "Changes" in the main nav; home "Recent law changes" module; state-page "Recent changes" module with 2–3 entries inline; each entry deep-links to the fact it changed; new pages in the sitemap; no existing URL moves | planned |
| **v4.F** | feed, JSON, structured data | `/changes/feed.xml` (Atom); `/changes.json` with schema version and license; `Dataset` JSON-LD on `/changes/`, `Legislation` per entry, BreadcrumbList | planned |
| **v4.G** | link-audit fixes *(optional)* | state pages link to their 7 "can I sell" guides; those guides currently have 1 in-content inbound link each | planned |
| **v5.A** | plan v5 | resolve the v5 open questions in §6; define v5 build phases | planned |
| **v5.B** | food-status data | replace text matching with explicit per-category status + source in each `StateLaw` (tracked refactor: matches are loose, e.g. FL "dried goods" is "with limits" because dried meat is prohibited) | planned |
| **v5.C** | head-tag consolidation | one head component: `Layout.astro` and `Seo.astro` both emit `og:type`; `index.astro` hand-writes its own head (tracked refactor) | planned |

## 6. Open questions

- *(append-only log; mark answered with date but never delete)*
- **v1.D** — Re-verification method: operator verifies each fact, or Claude drafts from the source and the operator approves? — *answered 2026-09-15:* Claude researched each state from official sources, re-fetched and checked every key quote before editing, and the operator reviews the diff.
- **v1.D** — "Unclear" food statuses (honey in NY/OH/TX, coffee & tea in NY): research and add explicit data, or leave as unclear? — *answered 2026-09-15:* researched. TX allows any food except 6 categories (honey, coffee, tea allowed). OH: only flavored honey from exempt beekeepers ("Yes, with limits"); coffee and dry tea blends allowed. NY: honey is under a separate exemption (stays unclear, with reason); beverages and coffee roasting prohibited. FL: coffee and tea are not on the FDACS list (now unclear).
- **v4.B** *(was v1.F)* — GA4 measurement ID: operator creates the property (https://analytics.google.com/analytics/web/provision/#/provision/create) and sets `PUBLIC_GA_ID=G-…` for Production in Cloudflare Pages (https://dash.cloudflare.com/?to=/:account/pages/view/cottagefoodmap/settings/environment-variables). The snippet is already in `Layout.astro` and does nothing until the variable is set; after the next deploy, check that `gtag/js?id=` appears on the live page. (open 2026-09-22)
- **v4.B** *(was v1.F)* — GitHub repo rename `codervijo/cottagefoodmap` → `codervijo/cottagefoodmap.com` (CHECK_040): Claude runs `gh repo rename`, or the operator does it at https://github.com/codervijo/cottagefoodmap/settings? After the rename: `git remote set-url origin git@github.com:codervijo/cottagefoodmap.com.git`, then confirm the Cloudflare Pages Git integration still deploys on push (not yet verified whether a rename breaks it). (open 2026-09-22)
- **v4.C** *(was v1.G)* — Approve the `LawChange` shape, the separate-dataset-plus-drift-test approach, and the `#fact-<field>` anchor scheme (proposed 2026-09-22).
- **v4.C** *(was v1.G)* — Scope: the tracker records changes to the law only; this site's own data corrections belong in v4's changelog. Confirm.
- **v4.F** *(was v1.J)* — License for `/changes.json`: CC BY 4.0, CC BY-NC 4.0, or all rights reserved?
- **v2** — Which 15 states to add, and by what criterion (GSC impressions, keyword demand, population, law clarity)? — *answered 2026-09-25:* the 15 most populous uncovered states (Census 2024 estimates), in population order across v2.B, v2.C, and v2.E (v2.D became guide depth on 2026-10-21). Keyword demand was the preferred criterion but couldn't be measured (Ahrefs units exhausted; GSC has no queries for uncovered states). Batch order can be revisited with keyword data before v2.C.
- **v2** — Per-state sourcing workflow: how a new state gets researched, cited, and reviewed. — *answered 2026-09-25:* same as v1.D: one research agent per state works from official sources only (agency page, statute, official PDF); key quotes are re-fetched and checked before editing; facts that can't be confirmed are `Unverified`; the operator reviews the diff before commit.
- **v2** — Does the 7-category food list or the `StateLaw` schema need to change to fit new states? — *answered 2026-09-25:* no change planned up front. If a state doesn't fit, the batch that hits it decides the change and records an ADR.
- **v3** — Scope of "all 50": include DC and territories?
- **v3** — How to model states with no statewide cottage food law, or with local-only rules.
- **v3** — Compare view at 50 states: layout and filtering.
- **v3** — Order of the tool phases (v3.B–v3.H) vs. the 30-state batches, and whether tools ship as static pages or need client-side islands.
- **v4** — Fetch-hostile official sources the watcher must handle: cdph.ca.gov (incomplete TLS chain), agriculture.ny.gov (403 to non-browser clients), statutes.capitol.texas.gov (JS-only; use tcss.legis.texas.gov), agri.ohio.gov (404s some non-browser requests).
- **v4** — Texas publishes a CPI-adjusted sales cap annually but none was found on official sources (2026-09-15); the site shows the statutory $150,000. Where should the watcher look?
- **v4** — First change-detection target: California `SalesCapTier.adjusted_usd` (CPI-adjusted
  every January 1; CDPH publishes a new "Adjusted Gross Annual Sales Limit" PDF). Flag once
  `effective` is more than a year old. (Operator, 2026-09-22.)
- **v4** — Staleness threshold: 90, 180, or 365 days?
- **v4** — Where the source watcher runs: GitHub Actions cron in this repo, or a fleet-wide `portfolio`/`lamill` command?
- **v4** — Staleness report in the build: warn only, or fail?
- **v4** — Re-verify workflow once facts are flagged: who confirms, and how the diff is presented.
- **v4** — Changelog granularity: per-fact value changes only, or also source/URL changes?
- **v4** — `lastmod` / `dateModified` source: newest `last_verified` among the facts on each page?
- **v5** — Which correctness checks: cross-field consistency (e.g. `permit_required: false` with a license fee), food on both allowed and prohibited lists, rendered answer vs. data, source URLs on official domains, valid/non-future `last_verified` dates — which matter most?
- **v5** — Where checks run: on the data layer (`src/data/`), on built HTML (`dist/`), or both?
- **v5** — On a failed check: block the build, or report and ship?
