// Parse the built site (dist/) into page records and an internal link graph.
// Shared by the v2.H crawl tests. Pure Node, no DOM.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

export const DIST = join(process.cwd(), 'dist');
export const SITE = 'https://cottagefoodmap.com';
export const built = existsSync(join(DIST, 'index.html'));

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/** Visible text of <main>, tags and scripts stripped. */
export function mainText(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  return decode(
    main
      .replace(/<script\b[\s\S]*?<\/script>/g, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

export const wordCount = (text) => (text.match(/[A-Za-z0-9$][\w$.,'’%-]*/g) ?? []).length;

/** Same-site page path for an href on `base`, or null (external, asset, fragment-only). */
export function pagePath(href, base) {
  if (/^(#|mailto:|tel:|data:|javascript:)/.test(href)) return null;
  const u = new URL(decode(href), base);
  if (u.hostname !== 'cottagefoodmap.com') return null;
  if (/\.[a-z0-9]+$/i.test(u.pathname)) return null;
  return u.pathname;
}

let cache;
/** Map path → { path, file, html, title, description, canonical, robots, links: Set<path>, mainLinks: Set<path>, text, words } */
export function pages() {
  if (cache) return cache;
  cache = new Map();
  for (const file of walk(DIST)) {
    if (!file.endsWith('index.html') && !file.endsWith('404.html')) continue;
    const rel = '/' + relative(DIST, file);
    const path = rel.endsWith('/404.html') ? '/404.html' : rel.replace(/index\.html$/, '');
    const html = readFileSync(file, 'utf8');
    const base = SITE + path;
    const attr = (re) => {
      const m = html.match(re);
      return m ? decode(m[1]) : null;
    };
    const links = new Set();
    for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const p = pagePath(m[1], base);
      if (p && p !== path) links.add(p);
    }
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    const mainLinks = new Set();
    for (const m of main.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const p = pagePath(m[1], base);
      if (p && p !== path) mainLinks.add(p);
    }
    const text = mainText(html);
    cache.set(path, {
      path,
      file,
      html,
      title: attr(/<title>([^<]*)<\/title>/),
      description: attr(/<meta name="description" content="([^"]*)"/),
      canonical: attr(/<link rel="canonical" href="([^"]*)"/),
      robots: attr(/<meta name="robots" content="([^"]*)"/),
      links,
      mainLinks,
      text,
      words: wordCount(text),
    });
  }
  return cache;
}

/** Sitemap entries: [{ loc, lastmod }] from dist/sitemap-*.xml (not the index). */
export function sitemapEntries() {
  const out = [];
  for (const f of readdirSync(DIST).filter((n) => /^sitemap-\d+\.xml$/.test(n))) {
    const xml = readFileSync(join(DIST, f), 'utf8');
    for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      out.push({
        loc: m[1].match(/<loc>([^<]+)<\/loc>/)[1],
        lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null,
      });
    }
  }
  return out;
}

/** BFS click depth from `/` over all <a> links (nav included). Map path → depth. */
export function clickDepth() {
  const p = pages();
  const depth = new Map([['/', 0]]);
  const queue = ['/'];
  while (queue.length) {
    const cur = queue.shift();
    for (const next of p.get(cur)?.links ?? []) {
      if (!depth.has(next) && p.has(next)) {
        depth.set(next, depth.get(cur) + 1);
        queue.push(next);
      }
    }
  }
  return depth;
}

/** Inbound link count per path: number of distinct other pages linking to it from <main>. */
export function inboundMain() {
  const counts = new Map();
  for (const pg of pages().values()) {
    if (pg.path === '/404.html') continue;
    for (const to of pg.mainLinks) counts.set(to, (counts.get(to) ?? 0) + 1);
  }
  return counts;
}
