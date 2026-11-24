// Every same-site URL the built site emits must be the final 200 URL: https, apex host, trailing
// slash on pages, and backed by a file in dist/. Covers what trailing-slash.test.js (source regex)
// can't see: hrefs built from variables, canonicals, og:url, JSON-LD, and both sitemaps.
// Cloudflare 308s /path → /path/ and 301s http → https; a link to either costs a redirect hop.
// Reads dist/, so run after `pnpm build`.

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = join(process.cwd(), 'dist');
const SITE = 'https://cottagefoodmap.com';
const built = existsSync(DIST);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function jsonStrings(o, out = []) {
  if (Array.isArray(o)) o.forEach((v) => jsonStrings(v, out));
  else if (o && typeof o === 'object') Object.values(o).forEach((v) => jsonStrings(v, out));
  else if (typeof o === 'string' && /^https?:\/\//.test(o)) out.push(o);
  return out;
}

/** [{ url, kind, from }] for every same-site URL in dist/. */
function collect() {
  const refs = [];
  for (const file of walk(DIST)) {
    const from = '/' + relative(DIST, file);
    if (file.endsWith('.html')) {
      const base = SITE + from.replace(/index\.html$/, '');
      const html = readFileSync(file, 'utf8');
      const add = (raw, kind) => {
        if (/^(#|mailto:|tel:|data:|javascript:)/.test(raw)) return;
        const u = new URL(raw, base);
        if (u.hostname.endsWith('cottagefoodmap.com')) refs.push({ url: u.href.split('#')[0], raw, kind, from });
      };
      for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) add(m[1], 'a');
      for (const m of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/g)) add(m[1], 'link');
      for (const m of html.matchAll(/<meta\b[^>]*\bcontent="(https?:\/\/[^"]+)"/g)) add(m[1], 'meta');
      for (const m of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) add(m[1], 'img');
      for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
        jsonStrings(JSON.parse(m[1])).forEach((s) => add(s, 'jsonld'));
    } else if (file.endsWith('.xml')) {
      for (const m of readFileSync(file, 'utf8').matchAll(/<(?:image:)?loc>([^<]+)<\//g))
        refs.push({ url: m[1].trim(), raw: m[1].trim(), kind: 'sitemap', from });
    }
  }
  return refs;
}

const isAsset = (path) => /\.[a-z0-9]+$/i.test(path);

describe.skipIf(!built)('emitted URLs are canonical (dist/)', () => {
  const refs = built ? collect() : [];

  it('collects URLs from every source', () => {
    for (const kind of ['a', 'link', 'meta', 'jsonld', 'sitemap']) {
      expect(refs.some((r) => r.kind === kind), kind).toBe(true);
    }
  });

  it('absolute URLs use https and the apex host', () => {
    const bad = refs
      .filter((r) => /^https?:\/\//.test(r.raw) && !r.raw.startsWith(SITE + '/') && r.raw !== SITE)
      .map((r) => `${r.from} ${r.kind} ${r.raw}`);
    expect(bad).toEqual([]);
  });

  it('page URLs end with a trailing slash', () => {
    const bad = refs
      .filter((r) => {
        const p = new URL(r.url).pathname;
        return !isAsset(p) && !p.endsWith('/');
      })
      .map((r) => `${r.from} ${r.kind} ${r.raw}`);
    expect(bad).toEqual([]);
  });

  it('every URL maps to a built file (served 200 without a redirect)', () => {
    const bad = refs
      .filter((r) => {
        const p = decodeURIComponent(new URL(r.url).pathname);
        if (p.endsWith('/index.html')) return true; // Cloudflare 308s to the directory URL
        return !existsSync(join(DIST, isAsset(p) ? p : join(p, 'index.html')));
      })
      .map((r) => `${r.from} ${r.kind} ${r.raw}`);
    expect([...new Set(bad)]).toEqual([]);
  });
});
