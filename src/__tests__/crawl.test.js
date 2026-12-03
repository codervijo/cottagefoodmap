// v2.H crawl-efficiency and discoverability checks. Reads the built site (dist/), so run after
// `pnpm build`. Redirect-free URLs (https, apex host, trailing slash, built target) are checked in
// canonical-urls.test.js; Googlebot access through Cloudflare is checked live by
// scripts/crawl-check.mjs, not here.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, SITE, built, pages, sitemapEntries, clickDepth, inboundMain } from './lib/site.js';
import { STATES } from '../data/states';
import { FOODS } from '../data/foods';
import { recentlyReviewed } from '../data/recent';

const MAX_DEPTH = 3;
const MIN_INBOUND = 2;
// Floors guard against regressions; they are not targets. ADR-010: a state with few facts gets a
// shorter page, never filler, so the "No" guides (~190 words) set the floor for /guides/sell/.
const MIN_WORDS = [
  [/^\/states\/[^/]+\/$/, 600],
  [/^\/foods\/[^/]+\/$/, 800],
  [/^\/compare\/$/, 800],
  // 450 since the v3.C follow-up: permit, training, and cap detail moved to the state page; the guide
  // keeps the fee answer, fee notes, and the cited fee table (497–600 words).
  [/^\/guides\/license-cost\/[^/]+\/$/, 450],
  [/^\/guides\/labeling\/[^/]+\/$/, 200],
  [/^\/guides\/sell\/[^/]+\/[^/]+\/$/, 150],
  [/^\/about\/$/, 120],
  [/^\/(foods\/)?$/, 500], // v3.D: home and /foods/ hubs
  [/^\/(states|guides)\/$/, 80],
];
const VERIFIED_RE = /<time\b[^>]*\bdatetime="(\d{4}-\d{2}-\d{2})"[^>]*\bdata-verified/gi;
const isLeaf = (p) => /^\/(states|foods)\/[^/]+\/$|^\/guides\/[^/]+\/[^/]+\//.test(p);

describe.skipIf(!built)('v2.H crawl checks (dist/)', () => {
  const all = pages();
  const indexable = [...all.values()].filter((p) => p.path !== '/404.html');
  const entries = sitemapEntries();
  const sitemapPaths = entries.map((e) => new URL(e.loc).pathname);

  describe('sitemap', () => {
    it('lists every indexable page exactly once, and nothing else', () => {
      expect(new Set(sitemapPaths).size).toBe(sitemapPaths.length);
      expect([...sitemapPaths].sort()).toEqual(indexable.map((p) => p.path).sort());
    });

    it('lastmod is the newest verification date the page shows; none if it shows none', () => {
      const bad = [];
      for (const e of entries) {
        const html = all.get(new URL(e.loc).pathname).html;
        const dates = [...html.matchAll(VERIFIED_RE)].map((m) => m[1]).sort();
        const want = dates.length ? dates[dates.length - 1] : null;
        const got = e.lastmod ? e.lastmod.slice(0, 10) : null;
        if (got !== want) bad.push(`${e.loc} lastmod=${got} shown=${want}`);
      }
      expect(bad).toEqual([]);
    });

    it('state-page lastmod matches the newest last_verified among the facts the page renders', () => {
      // Cross-check from the data, not the HTML: the state page renders every top-level fact
      // (and every cap tier) but not food_status_overrides.
      const newest = (state) => {
        const dates = [];
        const walk = (o) => {
          if (Array.isArray(o)) o.forEach(walk);
          else if (o && typeof o === 'object')
            for (const [k, v] of Object.entries(o)) {
              if (k === 'food_status_overrides') continue;
              if (k === 'last_verified') dates.push(v);
              else walk(v);
            }
        };
        walk(state);
        return dates.sort().at(-1);
      };
      for (const s of STATES) {
        const e = entries.find((x) => x.loc === `${SITE}/states/${s.slug}/`);
        expect(e?.lastmod?.slice(0, 10), s.slug).toBe(newest(s));
      }
    });

    it('no lastmod is in the future', () => {
      const today = new Date().toISOString().slice(0, 10);
      expect(entries.filter((e) => e.lastmod && e.lastmod.slice(0, 10) > today)).toEqual([]);
    });
  });

  describe('discoverability', () => {
    it(`every indexable page is reachable from / within ${MAX_DEPTH} clicks`, () => {
      const depth = clickDepth();
      const bad = indexable.filter((p) => !(depth.get(p.path) <= MAX_DEPTH)).map((p) => `${p.path} ${depth.get(p.path)}`);
      expect(bad).toEqual([]);
    });

    it(`every indexable page has ≥ ${MIN_INBOUND} other pages linking to it (no orphans)`, () => {
      const inbound = new Map();
      for (const p of indexable) for (const to of p.links) inbound.set(to, (inbound.get(to) ?? 0) + 1);
      const bad = indexable.filter((p) => p.path !== '/' && (inbound.get(p.path) ?? 0) < MIN_INBOUND).map((p) => p.path);
      expect(bad).toEqual([]);
    });

    it(`every state, food, and guide page has ≥ ${MIN_INBOUND} in-content links (not just nav)`, () => {
      const inbound = inboundMain();
      const bad = indexable
        .filter((p) => isLeaf(p.path) && (inbound.get(p.path) ?? 0) < MIN_INBOUND)
        .map((p) => `${p.path} ${inbound.get(p.path) ?? 0}`);
      expect(bad).toEqual([]);
    });

    it('every state page links to its 7 "can I sell" guides', () => {
      for (const s of STATES) {
        const links = all.get(`/states/${s.slug}/`).mainLinks;
        for (const f of FOODS) expect(links.has(`/guides/sell/${f.slug}/${s.slug}/`), `${s.slug} → ${f.slug}`).toBe(true);
      }
    });

    it('home and hubs link to the most recently reviewed states', () => {
      const want = recentlyReviewed(5).map((r) => `/states/${r.slug}/`);
      const newestDate = [...STATES].map((s) => s.last_reviewed).sort().at(-1);
      // The newest review batch is always included (up to the block size).
      const newestBatch = STATES.filter((s) => s.last_reviewed === newestDate).map((s) => `/states/${s.slug}/`);
      for (const n of newestBatch.slice(0, 5)) expect(want).toContain(n);
      for (const hub of ['/', '/states/', '/guides/', '/foods/']) {
        const html = all.get(hub).html;
        const block = html.match(/<section\b[^>]*data-recently-reviewed[\s\S]*?<\/section>/)?.[0] ?? '';
        expect(block, hub).not.toBe('');
        const linked = [...block.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        expect(linked, hub).toEqual(want);
      }
    });
  });

  describe('canonical and robots', () => {
    it('every indexable page has exactly one canonical, pointing to itself', () => {
      const bad = indexable
        .filter((p) => (p.html.match(/<link rel="canonical"/g) ?? []).length !== 1 || p.canonical !== SITE + p.path)
        .map((p) => `${p.path} → ${p.canonical}`);
      expect(bad).toEqual([]);
    });

    it('no indexable page carries noindex/nofollow; the 404 page is noindex', () => {
      const bad = indexable.filter((p) => /noindex|nofollow|none/i.test(p.robots ?? '')).map((p) => `${p.path} ${p.robots}`);
      expect(bad).toEqual([]);
      expect(all.get('/404.html').robots).toMatch(/noindex/);
    });

    it('robots.txt allows everything and lists both sitemaps, which exist', () => {
      const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
      expect(robots).toMatch(/^User-agent: \*$/m);
      expect(robots).not.toMatch(/^Disallow:\s*\S/m);
      for (const sm of ['sitemap-index.xml', 'image-sitemap.xml']) {
        expect(robots).toContain(`Sitemap: ${SITE}/${sm}`);
        expect(() => readFileSync(join(DIST, sm))).not.toThrow();
      }
    });

    it('_headers sends no X-Robots-Tag and no redirects', () => {
      const headers = readFileSync(join(DIST, '_headers'), 'utf8');
      expect(headers).not.toMatch(/X-Robots-Tag/i);
      expect(() => readFileSync(join(DIST, '_redirects'))).toThrow();
    });
  });

  describe('duplicates and thin content', () => {
    for (const key of ['title', 'description', 'canonical']) {
      it(`every indexable page has a unique, non-empty ${key}`, () => {
        const seen = new Map();
        const bad = [];
        for (const p of indexable) {
          if (!p[key]) bad.push(`${p.path} (missing)`);
          else if (seen.has(p[key])) bad.push(`${p.path} = ${seen.get(p[key])}`);
          else seen.set(p[key], p.path);
        }
        expect(bad).toEqual([]);
      });
    }

    it('no two pages have identical main content', () => {
      const seen = new Map();
      const bad = [];
      for (const p of indexable) {
        if (seen.has(p.text)) bad.push(`${p.path} = ${seen.get(p.text)}`);
        else seen.set(p.text, p.path);
      }
      expect(bad).toEqual([]);
    });

    it('every page meets its type\'s minimum word count', () => {
      const bad = [];
      for (const p of indexable) {
        const floor = MIN_WORDS.find(([re]) => re.test(p.path))?.[1];
        expect(floor, `no word floor for ${p.path}`).toBeDefined();
        if (p.words < floor) bad.push(`${p.path} ${p.words} < ${floor}`);
      }
      expect(bad).toEqual([]);
    });
  });
});
