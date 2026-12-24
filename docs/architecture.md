# Architecture — cottagefoodmap.com

Status as of v3.E (2026-12-03). Roadmap and phases live in `docs/prd.md`.

## 1. Overview

A fully static Astro site. All content is generated at build time from typed state-law data in
`src/data/`; there is no server runtime, database, or CMS. Every factual field carries its own
source URL and verification date, and pages render those citations inline. Output is 214
prerendered HTML pages plus `sitemap-index.xml`, served by Cloudflare.

```
src/data/states/*.ts ──┐
src/data/foods.ts ─────┼─► src/pages/**/*.astro (getStaticPaths) ─► dist/**/index.html ─► Cloudflare
src/data/phrases.ts ───┘                                            dist/sitemap-index.xml
```

## 2. Module map

| Path | Role |
|---|---|
| `src/data/schema.ts` | `StateLaw` interface, `Fact<T>` (value + `source_url` + `last_verified`) / `Unverified` union, `isUnverified` guard |
| `src/data/states/<state>.ts` | One `StateLaw` record per state, 12 facts each, checked against official sources listed in `sources`: CA, FL, NY, OH, TX (re-verified 2026-09-15, v1.D); PA, IL, GA, NC, MI (2026-09-25, v2.B); NJ, VA, WA, AZ, TN (2026-10-05, v2.C); MA, IN, MD, MO, WI (2026-10-21, v2.E) |
| `src/data/states/index.ts` | `STATES` (sorted by name), `STATES_BY_SLUG`, `getState` |
| `src/data/foods.ts` | 7 `FoodCategory` entries with substring `match` terms; `foodMatches`, `statusForFood`, `STATUS_ANSWER` |
| `src/data/format.ts` | Shared display strings: `channelLabel` (Yes / No / No — not authorized / Not addressed), `capLabel` (all tiers), `capAmounts` |
| `src/data/guide.ts` | Cited statements for guide pages: each restates one verified `Fact` and carries its citation (`permitStatement`, `costStatement`, `capStatements`, `channelStatement`, `foodNotes`, `overrideStatement`, …); `faqJsonLd` builds FAQPage markup from the same objects the page renders |
| `src/data/recent.ts` | `recentlyReviewed(n)`: states ordered by `last_reviewed` (v2.H) |
| `src/components/RecentlyReviewed.astro` | "Recently reviewed states" block on `/`, `/states/`, `/guides/`, `/foods/` (v2.H) |
| `scripts/crawl-check.mjs` | Live crawl check against production (`pnpm crawl-check`, v2.H): robots + sitemaps, every sitemap URL 200 with no redirect, Googlebot-UA sample, legacy URL hop counts |
| `src/data/images.ts` | State images (v2.G): reads the generated `images.jsonld.json`; `imageForState` returns an entry only if its key is in `CHECKED` (ADR-012); `imagePath` |
| `src/components/guide/` | `Cite.astro` (source link + verified date), `CitedList.astro` (statements, each followed by its citation), `QaSection.astro` (question headings + FAQPage JSON-LD) |
| `src/data/phrases.ts` | Short data-derived phrases for titles/descriptions (`permitPhrase`, `costPhrase`, `costTitle`, `capPhrase`, `joinPhrases`); unverified facts return `null` |
| `src/layouts/Layout.astro` | HTML shell, header nav, footer disclaimer, site-wide `WebSite` JSON-LD, `og:image` (`/og.png`), GA4 (only when `PUBLIC_GA_ID` is set at build) |
| `src/components/Seo.astro` | Per-page `<title>`, description, canonical (forced trailing slash), Open Graph, BreadcrumbList JSON-LD (Home › section index › page; `crumb` prop names the page) |
| `src/data/statePage.ts` | State page content (v3.B): `directAnswer`, `stateQuestions` (question sections that double as the FAQ), `startSteps`, `titleAnswer`, `stateFaqJsonLd`, `newestShownDate` |
| `src/data/hubs.ts` | Home and `/foods/` hubs (v3.D): `homeQuestions` (covered states grouped by a cited fact), `foodStatusGroups`, `hubAnswerText` / `foodAnswerText` (FAQPage text = visible text), `allowAllExceptStates` |
| `src/data/labeling.ts` | Labeling guides (v3.C): `LABEL_ITEMS` (10 common label items, each with a line matcher and question), `linesFor`, `otherLines`, `statesListing` (cross-state counts), `isStatementLine` |
| `src/components/StateGlance.tsx` | React: "At a glance" fact table on the state page (values + citations; notes live in the question sections) |
| `src/components/StatesList.tsx` | React island (`client:load`) on `/states/` — client-side filtering |
| `src/components/Fact.tsx` | React: renders one `Fact<T>` with source link and verified date |
| `src/components/Disclaimer.astro` / `.tsx` | "Not legal advice" notice |
| `src/pages/` | Routes — see §4 |
| `src/__tests__/` | Vitest: `seo.test.js`, `trailing-slash.test.js`, `foods.test.ts`, `smoke.test.js`, `built-head.test.js`, `guides.test.js`, `compare.test.js`, `images.test.js`, `canonical-urls.test.js`, and `crawl.test.js` (read `dist/`; run after build; `lib/site.js` parses `dist/` into pages + link graph) |
| `genai/` | Original Lovable/TanStack Start export the Astro port was translated from (v1.B). Reference only; not built |
| `public/` | `_headers` (cache + security headers), `robots.txt` (both sitemaps), generated `images/` + `image-sitemap.xml` (not edited here), `favicon.svg`, IndexNow key file |

## 3. Data model

- **`Fact<T>`** — `{ value, source_url, source_title?, last_verified, notes? }` or `{ unverified: true, note? }`.
  `source_url` must be an official source (state .gov, statute, official PDF). Unverified facts
  render as gaps; nothing is guessed.
- **`StateLaw`** fields (12 facts): `program_name`, `agency`, `permit_required`, `permit_details`,
  `license_cost_usd` (`number | "varies" | "none"`), `sales_cap_usd_annual`
  (`number | "none" | SalesCapTier[]`),
  `allowed_foods`, `prohibited_foods`, `labeling_requirements`, `sales_channels`,
  `training_required`, `inspection_required`. Plus non-fact `caveats`, `sources`, `last_reviewed`.
- **`sales_channels`** values are `ChannelStatus` = `boolean | null | "not_authorized"`. `null` =
  the official source doesn't address that channel ("Not addressed"). `"not_authorized"` = outside
  what the state law can authorize, e.g. interstate shipping under an in-state exemption
  ("No — not authorized").
- **`SalesCapTier`** — for tiered caps (California Class A / B): `class`, `base_usd`,
  `adjusted_usd`, `effective`, plus its own `source_url` / `last_verified`. The enclosing Fact
  cites the statute that sets the tiers. Every tier is shown wherever the cap is shown.
- **`allows_all_except_prohibited`** (optional) — the law allows any food except the prohibited
  list (Texas since SB 541). A food with no prohibited match is then `allowed`.
- **`food_status_overrides`** (optional, keyed by food slug) — explicit status plus a `reason`
  restating the source, for cases list matching can't express (e.g. Ohio lists only *flavored*
  honey). The reason is shown on the guide page, with its own `sources` (one or more official
  citations; required since v2.D).
- **Food status** is derived. `statusForFood`: override if present; else `foodMatches` returns
  the state's allowed/prohibited list items containing a category `match` term at a word start
  (`pie` matches "pies", not "Krispies"). Both lists match → `restricted`; prohibited only →
  `prohibited`; allowed only (or all-except state) → `allowed`; neither → `unclear`.

## 4. Page generation

| Route | Source | Count |
|---|---|---|
| `/` | `pages/index.astro` (own head tags, not `Seo.astro`). v3.D: H1 "Cottage food laws by state"; computed direct answer; 7 questions grouping the covered states by a cited fact (permit, fee, cap, online in-state, shipping, training, inspection), each state linked; FAQPage from the same groups; food counts | 1 |
| `/states/`, `/states/<state>/` | `pages/states/`. `/states/` (v3.E): state directory (H1 "State-by-state cottage food law directory"): filter island with one cited-fact summary per state + links to its license-cost and label guides; the states not yet covered. State page (v3.B): H1 "<State> Cottage Food Law"; title carries the answer (permit, fee, cap); cited direct answer; "Facts last verified" date; At a glance; 7 question H2s (permit, allowed, prohibited, cap, channels, labels, training) whose answers are the FAQPage; links to the 7 "can I sell" guides; ordered start steps; `Article` JSON-LD with `dateModified`; a checked state image + its `ImageObject` JSON-LD on 19 of 20 (not WI) | 1 + 20 |
| `/compare/` | `pages/compare.astro` — 7 columns × every state; each cell cites its Fact (tiers cite each tier); column summaries counted from verified facts | 1 |
| `/foods/`, `/foods/<food>/` | `pages/foods/`. `/foods/` (v3.D): H1 "What foods can you sell as cottage food?"; per category, states grouped by status linking to their "can I sell" guides (FAQPage); food × state grid; states that allow any food except a prohibited list, cited | 1 + 7 |
| `/guides/` | `pages/guides/index.astro` | 1 |
| `/guides/license-cost/<state>/` | Fee answer + notes; v3.E: cost over time (per-year, computed from fee and term), who issues it and the state's official agency pages; permit/training/cap in one cited sentence each, linking the state page; fee table with term and per-year columns | 20 |
| `/guides/labeling/<state>/` | v3.C: H1 "<State> cottage food label requirements"; required statement quoted; every label line as a printable checklist; 10 item questions (the FAQPage), each answered by the state's matching lines verbatim or "don't list", plus a computed cross-state count; "other rules" for unmatched lines; comparison table | 20 |
| `/guides/sell/<food>/<state>/` | title ends with `STATUS_ANSWER`; description adds permit · fee · cap; matched list items, list notes, other notes naming the food, Q&A (permit, fee, cap, channels, training/inspection) with FAQPage, label lines naming the food, links to the state's other 6 food guides — every statement cited | 140 |
| `/about/` | | 1 |
| `404.html` | `pages/404.astro` — noindex, not in sitemap | 1 |

URL policy: every page URL, canonical, and internal link ends in `/` (`trailingSlash: 'always'`);
Cloudflare 308s the slashless form. Enforced by `trailing-slash.test.js`.

## 5. Build, test, deploy

- **Build:** `pnpm build` → `astro build` → `dist/` (directory format) + `@astrojs/sitemap`.
  Runs inside the `sites1` docker image (Node 22); the host Node is too old.
- **Test:** `pnpm test` → Vitest, `environment: 'node'` (no DOM tests).
- **CI:** `.github/workflows/ci.yml` — `pnpm install --frozen-lockfile`, build, test on push/PR.
- **Quality gate (v3.F):** `.githooks/pre-commit` builds and runs the full suite before each commit
  that touches more than docs/Markdown; enable once per clone with `git config core.hooksPath .githooks`.
  It is the only block before production: CI runs after the push and Cloudflare deploys regardless.
- **Deploy:** push to `main` → Cloudflare Git integration builds and deploys (observed live
  ~30s after push on 2026-09-15). The site is served by Cloudflare Pages (`cottagefoodmap.pages.dev`).
- **404s:** `src/pages/404.astro` → `dist/404.html` (noindex). Pages serves it with HTTP 404 for
  unknown URLs; without it Pages falls back to SPA mode (200 + home page for every URL).
  `wrangler.jsonc` sets `not_found_handling: "404-page"` to match.

## 6. Decisions

- **ADR-001 (v1.B) — Static Astro, no server.** The TanStack Start export was ported to
  `output: 'static'`; server pieces were dropped (`src/lib/server-todo.md`). All content is
  build-time data, which suits prerendered, citable reference pages.
- **ADR-002 (v1.B) — Trailing-slash URLs everywhere.** Cloudflare serves directory-format pages
  at `/path/`; slashless canonicals 308'd and GSC split pages into two URLs.
- **ADR-003 (v1.B) — "Restricted" food status.** When a category matches both a state's allowed
  and prohibited lists, the answer is "Yes, with limits", not "No". Previously prohibited took
  precedence and CA/FL/NY/OH baked goods rendered "No".
- **ADR-004 (v1.B) — Titles and descriptions are derived from facts.** Guide titles carry the
  answer; descriptions are assembled from verified facts only (`phrases.ts`), so metadata can't
  drift from page content or state an unverified value.
- **ADR-005 (v1.E) — Real 404s.** Unknown URLs must return HTTP 404, not the home page with 200,
  so search engines don't index junk URLs as duplicates of `/`.
- **ADR-006 (v1.D) — Unaddressed is not no.** When an official source is silent on a sales
  channel, the value is `null` ("Not addressed") rather than an inferred yes/no; figures without
  an official source (e.g. fee ranges, course prices) were removed rather than kept as notes.

- **ADR-007 (BUG-001/002) — Scope limits and tiers are data, not notes.** A state exemption can't
  authorize out-of-state sales, and "Not addressed" reads as permissive, so the channel status
  has a third value, `not_authorized`. Tiered caps are stored per tier, not as one number plus
  prose, because showing only the top tier made California's cap look wrong.

- **ADR-008 (v2.B) — Record what the official source says, and nothing more.** Four v2.B calls
  follow from this:
  - **Georgia training = required.** GDA's current Cottage Food page says operators "must
    complete an American National Standards Institute (ANSI) accredited food safety training
    program." HB 398 is silent on training; the note says so rather than overriding the agency.
  - **North Carolina permit = No, inspection = Yes.** NCDA&CS says "A permit is not issued"; the
    required pre-sale kitchen inspection is carried by `inspection_required` and the notes, not by
    reinterpreting "permit".
  - **Out-of-state online sales: Pennsylvania = Yes, North Carolina = Not addressed.** ADR-007's
    `not_authorized` is for in-state exemptions. PA and NC are inspected registrations, not
    exemptions; PDA explicitly addresses out-of-state and internet sales, NC's sources are silent.
  - **Georgia honey = Unclear.** GDA's FAQ says honey is "not considered cottage foods" and refers
    producers to its Food Safety Division — regulated elsewhere, not banned. Same treatment as
    New York honey (separate exemption → Unclear, with reason).

- **ADR-009 (v2.C) — Same rule (ADR-006/008) applied to v2.C.** Five calls:
  - **Farmers market: Arizona = Yes, Tennessee = Not addressed.** Neither names farmers markets.
    Arizona's statute and rule do address selling away from home ("when operating as a temporary
    food establishment", "a location other than from the home kitchen"); Tennessee's law sets no
    location rule for in-person sales and never addresses markets.
  - **Washington online in-state = Yes.** RCW 69.22.020(4): products "may not be sold by internet,
    mail order, or for retail sale outside the state". WAC 16-149-040, the WSDA FAQ, and form
    AGR-2093 allow internet orders picked up or delivered in person within Washington. The
    agency reading is followed and the notes quote both.
  - **New Jersey out-of-state = No, not `not_authorized`.** N.J.A.C. 8:24-11.3(a)6 bans interstate
    delivery explicitly; an explicit ban is "No". `not_authorized` stays for silent exemptions.
  - **New Jersey pickles = No (override).** NJDOH's approved list has no pickled, acidified, or
    fermented category, and its prohibited-ingredient list bars vegetables; matching alone gave
    Unclear.
  - **Virginia caps live in notes, not tiers.** The exemption has no cap for low-risk foods; only
    pickles/acidified vegetables ($9,000/yr) and honey (< 250 gal/yr) are capped. A single
    `SalesCapTier` would read as the overall cap. Virginia honey = "with limits", not Unclear:
    unlike Georgia and New York, its honey exemption is in the same § 3.2-5130.

- **ADR-010 (v2.D) — Guides restate cited facts; nothing else.** Operator rule (2026-10-21): never
  invent anything, always cite. Guide prose is generated from `Fact`s via `guide.ts`, and each
  statement renders with the citation of the Fact it restates. The only uncited text is a definition
  of a site term ("with limits") or a count computed from cited data. A state with sparse facts gets a
  shorter guide, not filler. Overrides, the one place a claim had no citation, now require `sources`.
  The planned sample label was dropped: generating one from free-text rules would imply layout rules
  no source states.

- **ADR-011 (v2.E) — Same rule (ADR-006/008/010) applied to v2.E.** Six calls:
  - **Missouri coffee & tea = No; candy and honey = Unclear.** DHSS says baked goods, canned jams or
    jellies, and dried herbs are "the only items" and other foods "cannot be sold or claimed under the
    Missouri Cottage Law exemption." Candy (freeze-dried, via the Food Code stand exemption where local
    law allows) and honey (a raw agricultural commodity) have a separate route, so they follow the
    Georgia/New York precedent; coffee and tea have none.
  - **Wisconsin honey = Unclear, candy = No (overrides).** Own-hive honey needs no DATCP license under a
    separate exemption (§ 97.29(1)(h)8.), the New York pattern. Candy is unbaked, and since 2024 WI App 69
    the court protection covers only baked goods; the override makes the answer independent of list
    wording ("candies" doesn't match the `candy` term).
  - **Wisconsin channels follow the home-baker route.** DATCP's baker guidance says only "directly to
    consumers": online and delivery are Not addressed, out-of-state is `not_authorized`. The stricter
    home-canned rules (no internet or out-of-state sales) are in the channel notes.
  - **Indiana models the home-based vendor route (IC 16-42-5.3).** HEA 1424's homestead-vendor route
    (IC 16-42-5.4, from 2026-07-01) is described in caveats, as Virginia's permit route is. The schema
    holds one program per state.
  - **Massachusetts out-of-state = Yes.** MA uses a local permit, not an exemption, so `not_authorized`
    doesn't apply; MDPH's Q&A tells sellers going to another state to comply with federal law and that
    state's law, which addresses the channel without barring it (the Pennsylvania case in ADR-008).
    Boston bars it locally; the notes say so. `allows_all_except_prohibited` follows 105 CMR 590.001(C),
    which defines cottage food as non-TCS baked goods, jams, jellies, "and other" non-TCS foods.
  - **Maryland cap = $100,000** from the enacted 2026 chapter law, though COMAR, MDH's guidelines, and the
    General Assembly's statute page still show $50,000; the notes and caveats say so.

- **ADR-012 (v2.G) — A picture of a food is a claim about the law.** The state images come from
  another tool with AI-generated products and alt/caption text ("a popular cottage food in Texas")
  that cites nothing. An image is shown only if its pictured product matches an item in the
  state's cited allowed-food data, recorded per image key in `images.ts` `CHECKED`; otherwise the
  page gets no image. Operator chose the strict reading (2026-11-03): only products the data names
  or clearly covers. Checked 20, shown 10 (AZ, FL, GA, MI, NJ, OH, TN, TX, VA, WA). Left out:
  Indiana sugar cream pie (cream pies prohibited); NC sweet potato pie, MD Smith Island cake
  (perishable icings), MO gooey butter cake (dairy), NY apple butter (fruit butters not listed),
  CA Meyer lemon marmalade (21 CFR 150 fruit not checked) — not supported; IL pumpkin bread,
  MA cranberry bread, PA shoofly pie, WI kringle — food type allowed, product not named. The
  caption is not rendered; the alt text and JSON-LD are used as supplied, because the files are
  regenerated elsewhere. A new or regenerated image stays hidden until checked.
  Re-check 2026-11-03, after imagemill replaced the 10 rejected products and dropped the 30 images
  for uncovered states (40 unused files removed): 9 of the 10 new products pass — CA chocolate chip
  cookies, MO oatmeal cookies, PA sugar cookies, NY bagels, IN sourdough bread, MD blackberry jam
  (each named in the list), MA Concord grape jelly and NC muscadine grape jelly ("jams and jellies"),
  IL banana bread (Illinois allows any food not on its prohibited list). WI cranberry walnut bread
  stays hidden under the same strict rule as MA cranberry bread: Wisconsin's list names only
  non-hazardous baked goods "such as cookies, cakes, and muffins" (operator, 2026-11-03). Shown 19 of 20.

- **ADR-013 (v2.H) — Sitemap `lastmod` is the newest verification date the page shows.** Every
  rendered verification date is a `<time datetime data-verified>`; `astro.config.mjs` reads the
  built page and takes the newest. A page that shows none (`/about/`) gets no `lastmod`. Template
  changes (e.g. v2.D) don't move `lastmod`: it under-reports rather than claim changes to facts
  that weren't re-checked. The "Recently reviewed states" block ranks by `last_reviewed` (the date
  of a state's research pass), not by its newest single `last_verified`, so a re-checked override
  source can't push an old state above a newly added one. State pages link to their 7 "can I sell"
  guides (was v4.G).

- **ADR-014 (v3.B) — The state page answers "<state> cottage food law" with the questions searched.**
  Diagnosis (`docs/keyword-sizing.md`): the page ranked ~80 because its H1 was just the state name, its
  headings were labels, and it had no FAQ or page date, while DR 1.9 and 2.5 sites ranked on page 1.
  The page is now built from `statePage.ts`: each question section is cited statements from
  `guide.ts` (plus the Fact's list, verbatim), and the same objects build the FAQPage, so there is no
  separate FAQ that repeats the body. `dateModified` and the visible "Facts last verified" date are the
  newest verification date shown on the page (ADR-013), never a build date. Start steps restate one fact
  each. Taxes and LLC advice, which page-1 competitors cover, stay out: no cited source in the data.
  The label question gives only the requirement count and the required statement and links the labeling
  guide (v3.C), so the two pages don't carry the same list and compete for label queries. Likewise the
  license-cost guide holds the fee notes and comparison; the state page gives the fee in one sentence and
  links it, and the guide answers permit, training, and cap in one sentence each and links back.

- **ADR-015 (v3.C) — Label items are matched, never paraphrased.** The labeling data is one list of
  free-text lines per state. `labeling.ts` matches lines to 10 common items with regexes; the guide shows
  the matching line verbatim under each item, so a reader sees exactly what the source says, and an
  unmatched item reads "<State>'s cited label rules don't list it" (ADR-006), never "not required".
  Lines no item matches are shown as "other rules", so every line appears. Mismatches found while
  building (AZ's website address, GA's verbal disclosure, NJ's quoted "New Jersey", TX's operation name)
  are regression tests in `labeling.test.js`. A structured per-item label schema would remove the
  regexes; tracked below.

- **ADR-016 (v3.D) — Hubs group states by cited facts; the state page holds the citation.** The home
  and `/foods/` hubs answer cross-state questions by listing which covered states have which value, so
  they show counts and state names rather than a citation per state. That is the computed-from-cited-data
  case in ADR-010: every name links to the page that shows the source, unverified facts form their own
  group, and "Not addressed" channels are never folded into "No". The questions double as the FAQPage.

- **ADR-017 (v3.E) — A fee's term is data, restated from its cited notes.** `license_fee_term_years` is
  not a separate Fact: it repeats what the `license_cost_usd` notes say ("valid for two years",
  "$355 for a two-year permit", "per year") and shares that citation; a test checks the notes state the
  period. Per-year figures are computed (fee ÷ term), shown as such. `/states/` became a directory, so it
  no longer shares the home page's "cottage food laws by state" H1.

- **ADR-018 (v3.F) — Penalty risks are gated before commit, by ratchet.** Google's spam policies
  (scaled content abuse, misleading structured data, hidden text) publish no numbers, so the gate
  (`quality-gate.test.js`) measures the site on 2026-12-24 and forbids getting worse: per-template
  5-word-shingle similarity ceilings and a cap on near-duplicate pairs (> 0.7) can only be lowered;
  JSON-LD is limited to the types the site renders, and its questions, headline, breadcrumbs and images
  must match the visible page. It blocks through a pre-commit hook (operator's choice over a CI-gated
  deploy): fast (~5 s), but local, per-clone and skippable with `--no-verify`. Raising a ceiling is an
  operator decision recorded in the PRD.

## 7. Tracked refactors

- **Text-based food matching.** Status still depends on list wording. v1.D narrowed matching to
  word starts and added `food_status_overrides`, but matches can still be loose (e.g. FL "dried
  goods" is "with limits" because "dried meat" is prohibited). Candidate fix: store explicit
  per-category status with a source in each `StateLaw`, and have v5 checks compare it with the
  list text.
- **Duplicate head tags.** `Layout.astro` emits site-level `og:type`/`og:site_name`/`twitter:card`
  and `Seo.astro` emits per-page `og:type`; `index.astro` hand-writes its own head instead of
  using `Seo.astro`. Consolidate into one head component.

- **One citation per fact.** A `Fact` has a single `source_url`, but some `notes` restate a second
  source (e.g. Virginia's labeling notes come from the VDACS FAQ while the fact cites the statute).
  Guides now show every note with its fact's citation, which makes this visible. Candidate fix: an
  optional `sources` list on `Fact`, like overrides have since v2.D.
- **Image text is uncited.** The supplied `description` (alt) and `caption` assert that each food
  is "popular" or "sold under" the state's law. ADR-012 limits which images show, but the alt text
  and JSON-LD on shown pages still carry that wording. Candidate fix: the image tool emits neutral
  text (e.g. "Homemade pecan pie in a package"), or takes the product from the state data.
  Resolved 2026-11-03: the regenerated `description` and `caption` are neutral ("Homemade pecan pie
  packaged for sale at a farmers market"); the product itself is still a claim, which ADR-012 covers.
- **Label rules are free text.** v3.C classifies `labeling_requirements` lines by regex (ADR-015).
  Candidate fix: store label items as structured fields (item, required/conditional, wording, type
  size) with their own citations; v3.L/v3.N (label checklist, label image) would need the same.
- ~~**Fee term not stored.**~~ Resolved in v3.E: `license_fee_term_years` (NJ 2, WA 2, PA 1) restates the
  cited `license_cost_usd` notes; statements, titles, and the fee table show the term and a per-year cost.

## 8. Known issues

- **Two-hop redirect for `http://` + slashless URLs.** `http://cottagefoodmap.com/states/texas` →
  301 (Cloudflare HTTPS, at the edge) → 308 (Pages trailing slash) → 200. Pages can't merge them;
  a Cloudflare Single Redirect rule could. Only historical URLs take this path (BUG-003), and
  `scripts/crawl-check.mjs` reports it as ↷.
- **Hard-to-fetch official sources** (relevant to the v4 source watcher): cdph.ca.gov serves an
  incomplete TLS certificate chain (strict clients fail); agriculture.ny.gov returns 403 to
  non-browser clients for PDFs and forms; statutes.capitol.texas.gov is a JavaScript shell (use
  tcss.legis.texas.gov for text); agri.ohio.gov 404s some non-browser requests. Added in v2.B: ilga.gov serves an incomplete TLS chain; rules.sos.ga.gov returns 403 to curl; legis.ga.gov and palegis.us statute pages are JavaScript shells (use the PDF views). Added in v2.C: apps.azsos.gov (A.A.C. PDFs) returns a Cloudflare 403 challenge; azdhs.gov loads page sections by POST (JS shell); lis.virginia.gov bill pages are JS shells (LIS public API works) and legacylis.virginia.gov was intermittently down; Tennessee's consolidated code is on Lexis (JS shell; cite session laws); publications.tnsosfiles.com 403s plain curl; old WSDA cottage-food URLs 404 (live: agr.wa.gov/cottagefood). Added in v2.E: www.mass.gov returns 403 to curl and WebFetch (read via a reader proxy); MDH's cottage food page loads its content by JavaScript; dsd.maryland.gov COMAR links redirect to regs.maryland.gov; iga.in.gov serves the JS app unless the request sends `Accept: application/pdf`; in.gov/health/food-protection/home-based-vendors/ 404s; old health.mo.gov /safety/foodsafety/ URLs redirect; DATCP's obvious home-baked URLs 404 (live: /Licenses_Permits/HomeBakers.aspx).
- **Texas sales cap** is CPI-U adjusted by DSHS annually; no adjusted figure was published on the
  official sources checked 2026-09-15, so the site shows the statutory $150,000.
