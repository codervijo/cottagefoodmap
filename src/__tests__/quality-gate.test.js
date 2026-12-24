// v3.F quality gate: checks on the built site (dist/) for the Google spam-policy risks that a
// templated, data-driven site can trip — scaled content abuse, fake freshness, misleading
// structured data, hidden text, keyword-stuffed titles. Run after `pnpm build`; the pre-commit
// hook (.githooks/pre-commit) runs the whole suite.
//
// Related checks that already exist elsewhere (not repeated here):
//   crawl.test.js        sitemap lastmod = newest shown verified date; no future lastmod;
//                        unique titles / descriptions / main content; word floors
//   state-pages.test.js  Article dateModified = shown date = lastmod = data
//   guides.test.js       FAQPage text visible on every page; no 8+ word line on >15 pages
//
// Numbers below are not Google thresholds (Google publishes none). Similarity ceilings are
// ratchets: the 2026-12-24 measurement, rounded up, so a change can lower them but not raise them.
// Raising one is a decision for the operator, recorded in docs/prd.md (v3.F).

import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, SITE, built, pages } from './lib/site.js';

// ── scaled content ────────────────────────────────────────────────────────────

/** Page template, from the URL shape. Pages that are one of a kind return null. */
export function template(path) {
  if (/^\/states\/[^/]+\/$/.test(path)) return 'state';
  if (/^\/foods\/[^/]+\/$/.test(path)) return 'food';
  const g = path.match(/^\/guides\/(sell|license-cost|labeling)\/.+\/$/);
  return g ? `guide:${g[1]}` : null;
}

// Max 5-word-shingle Jaccard similarity between two pages of the same template (2026-12-24 measured
// value in the comment). A template without a ceiling fails, so a new template needs a decision.
const SIMILARITY_CEILING = {
  state: 0.13, //             0.125  ohio ~ texas
  food: 0.31, //              0.305  candy ~ dried-goods
  'guide:license-cost': 0.52, // 0.516 florida ~ ohio (shared 20-state fee table)
  'guide:labeling': 0.41, //  0.400  florida ~ ohio
  'guide:sell': 0.85, //      0.842  baked-goods/tennessee ~ honey/tennessee
};
// Pairs above NEAR_DUPLICATE. 2026-12-24: 120, all "can I sell" guides for the same state
// (open question in docs/prd.md §6, v3.F). New pages may not add to it.
const NEAR_DUPLICATE = 0.7;
const MAX_NEAR_DUPLICATE_PAIRS = 120;

const words = (t) => t.toLowerCase().match(/[a-z0-9$]+/g) ?? [];
export function shingles(text, k = 5) {
  const w = words(text);
  const s = new Set();
  for (let i = 0; i + k <= w.length; i++) s.add(w.slice(i, i + k).join(' '));
  return s;
}
export function jaccard(a, b) {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  const union = a.size + b.size - inter;
  return union ? inter / union : 0;
}

// ── structured data ───────────────────────────────────────────────────────────

// Types the site renders. Anything else (Review, AggregateRating, Product, HowTo, …) needs a
// deliberate decision, because self-serving or unsupported markup is a manual-action risk.
const ALLOWED_TYPES = new Set([
  'WebSite', 'Organization', 'BreadcrumbList', 'ListItem', 'FAQPage', 'Question', 'Answer',
  'Article', 'ImageObject',
]);

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const stripTags = (s) => decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

/** Every JSON-LD block on a page: { raw, json | null }. */
export const jsonLd = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
    try {
      return { raw: m[1], json: JSON.parse(m[1]) };
    } catch {
      return { raw: m[1], json: null };
    }
  });

/** Every object with an @type, recursing through @graph and nested values. */
export function typedNodes(v, out = []) {
  if (Array.isArray(v)) v.forEach((x) => typedNodes(x, out));
  else if (v && typeof v === 'object') {
    if (v['@type']) out.push(v);
    for (const x of Object.values(v)) typedNodes(x, out);
  }
  return out;
}

const headings = (html) => [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: +m[1], text: stripTags(m[2]) }));

// ── titles and hidden text ────────────────────────────────────────────────────

/** Words of 4+ letters that appear more than once in a title. */
export const repeatedTitleWords = (title) => {
  const c = {};
  for (const w of words(title)) if (w.length >= 4) c[w] = (c[w] ?? 0) + 1;
  return Object.keys(c).filter((w) => c[w] > 1);
};
export const HIDDEN_RE = /\shidden(?=[\s>=])|display\s*:\s*none|visibility\s*:\s*hidden/i;

describe.skipIf(!built)('v3.F quality gate (dist/)', () => {
  const all = [...pages().values()].filter((p) => p.path !== '/404.html');
  const today = new Date().toISOString().slice(0, 10);

  describe('scaled content', () => {
    const byTemplate = new Map();
    for (const p of all) {
      const t = template(p.path);
      if (t) (byTemplate.get(t) ?? byTemplate.set(t, []).get(t)).push(p);
    }
    const pairs = [];
    for (const [t, ps] of byTemplate) {
      const sh = ps.map((p) => shingles(p.text));
      for (let i = 0; i < ps.length; i++)
        for (let j = i + 1; j < ps.length; j++) pairs.push({ t, a: ps[i].path, b: ps[j].path, sim: jaccard(sh[i], sh[j]) });
    }

    it('every template with 2+ pages has a similarity ceiling', () => {
      const missing = [...byTemplate].filter(([t, ps]) => ps.length > 1 && !(t in SIMILARITY_CEILING)).map(([t]) => t);
      expect(missing).toEqual([]);
    });

    it('no two pages of a template are more alike than its ceiling', () => {
      const bad = pairs
        .filter((x) => x.sim > (SIMILARITY_CEILING[x.t] ?? 0))
        .map((x) => `${x.t} ${x.sim.toFixed(3)} > ${SIMILARITY_CEILING[x.t]}: ${x.a} ~ ${x.b}`);
      expect(bad).toEqual([]);
    });

    it(`near-duplicate pairs (> ${NEAR_DUPLICATE}) do not grow past ${MAX_NEAR_DUPLICATE_PAIRS}`, () => {
      const near = pairs.filter((x) => x.sim > NEAR_DUPLICATE);
      expect(near.length, near.slice(0, 5).map((x) => `${x.a} ~ ${x.b}`).join('\n')).toBeLessThanOrEqual(MAX_NEAR_DUPLICATE_PAIRS);
    });
  });

  describe('structured data', () => {
    it('every JSON-LD block parses and uses only the types the site renders', () => {
      const bad = [];
      for (const p of all)
        for (const { raw, json } of jsonLd(p.html)) {
          if (!json) bad.push(`${p.path} unparseable: ${raw.slice(0, 60)}`);
          else for (const n of typedNodes(json)) for (const t of [n['@type']].flat()) if (!ALLOWED_TYPES.has(t)) bad.push(`${p.path} ${t}`);
        }
      expect(bad).toEqual([]);
    });

    it('no JSON-LD date is in the future, and dateModified is not before datePublished', () => {
      const bad = [];
      for (const p of all)
        for (const { json } of jsonLd(p.html))
          for (const n of typedNodes(json ?? {})) {
            for (const k of ['datePublished', 'dateModified', 'uploadDate'])
              if (n[k] && String(n[k]).slice(0, 10) > today) bad.push(`${p.path} ${k}=${n[k]}`);
            if (n.datePublished && n.dateModified && String(n.dateModified) < String(n.datePublished))
              bad.push(`${p.path} dateModified ${n.dateModified} < datePublished ${n.datePublished}`);
          }
      expect(bad).toEqual([]);
    });

    it('every FAQPage question is a visible heading on its page', () => {
      const bad = [];
      let checked = 0;
      for (const p of all) {
        const hs = new Set(headings(p.html).map((h) => h.text));
        for (const { json } of jsonLd(p.html))
          for (const n of typedNodes(json ?? {}))
            if (n['@type'] === 'Question') {
              checked++;
              if (!hs.has(n.name.replace(/\s+/g, ' ').trim())) bad.push(`${p.path}: ${n.name}`);
            }
      }
      expect(checked).toBeGreaterThan(0);
      expect(bad).toEqual([]);
    });

    it('Article headline is the page H1', () => {
      const bad = [];
      for (const p of all) {
        const h1 = headings(p.html).filter((h) => h.level === 1).map((h) => h.text);
        for (const { json } of jsonLd(p.html))
          for (const n of typedNodes(json ?? {}))
            if (n['@type'] === 'Article' && !(h1.length === 1 && h1[0] === n.headline)) bad.push(`${p.path}: "${n.headline}" vs H1 ${JSON.stringify(h1)}`);
      }
      expect(bad).toEqual([]);
    });

    it('breadcrumb items are built pages, ending at the page itself', () => {
      const bad = [];
      const built = new Set(all.map((p) => SITE + p.path));
      for (const p of all)
        for (const { json } of jsonLd(p.html))
          for (const n of typedNodes(json ?? {}))
            if (n['@type'] === 'BreadcrumbList') {
              const items = n.itemListElement.map((i) => i.item);
              for (const u of items) if (!built.has(u)) bad.push(`${p.path}: ${u} is not a built page`);
              if (items.at(-1) !== SITE + p.path) bad.push(`${p.path}: last crumb ${items.at(-1)}`);
            }
      expect(bad).toEqual([]);
    });

    it('every ImageObject is a file in dist/ shown on the same page', () => {
      const bad = [];
      for (const p of all)
        for (const { json } of jsonLd(p.html))
          for (const n of typedNodes(json ?? {}))
            if (n['@type'] === 'ImageObject') {
              const path = new URL(n.contentUrl).pathname;
              if (!existsSync(join(DIST, path))) bad.push(`${p.path}: ${path} missing`);
              if (!p.html.includes(`src="${path}"`)) bad.push(`${p.path}: ${path} not shown`);
            }
      expect(bad).toEqual([]);
    });
  });

  describe('hidden text and titles', () => {
    it('no hidden elements inside <main>', () => {
      const bad = all.filter((p) => HIDDEN_RE.test(p.html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '')).map((p) => p.path);
      expect(bad).toEqual([]);
    });

    it('no title repeats a word of 4+ letters', () => {
      const bad = all.map((p) => [p.path, repeatedTitleWords(p.title)]).filter(([, w]) => w.length).map(([p, w]) => `${p}: ${w.join(', ')}`);
      expect(bad).toEqual([]);
    });
  });
});
