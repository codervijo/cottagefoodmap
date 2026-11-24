#!/usr/bin/env node
// v2.H live crawl check against the deployed site (what a crawler sees through Cloudflare).
// Not part of `pnpm test`: it needs the network and checks production, not dist/.
//
//   node scripts/crawl-check.mjs [--base https://cottagefoodmap.com] [--sample 20]
//
// Steps (one line each, ✓ ok · ↷ transient/warning · ✗ needs action):
//   1. robots.txt and every sitemap answer 200 with the right type and no Cloudflare challenge
//   2. every sitemap URL (pages + images) answers 200 directly — no redirect, no error
//   3. a sample of pages fetched with a Googlebot user agent answers 200, unchallenged
//      (Cloudflare verifies real Googlebot by IP; this only shows nothing blocks on user agent.
//       Real crawler access: GSC → Settings → Crawl stats → Host status, and URL Inspection.)
//   4. historical URL forms (no trailing slash, http://) reach the canonical URL; hop count shown
// Exit code 1 if any ✗.

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const BASE = opt('base', 'https://cottagefoodmap.com').replace(/\/$/, '');
const SAMPLE = Number(opt('sample', 20));
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const UA = 'cottagefoodmap-crawl-check/1.0';

const tty = process.stdout.isTTY;
const color = (c, s) => (tty ? `\x1b[${c}m${s}\x1b[0m` : s);
let failures = 0;
const ok = (msg) => console.log(`${color(32, '✓')} ${msg}`);
const warn = (msg) => console.log(`${color(33, '↷')} ${msg}`);
const fail = (msg) => {
  failures++;
  console.log(`${color(31, '✗')} ${msg}`);
};

async function get(url, { ua = UA, follow = false, tries = 3 } = {}) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { redirect: follow ? 'follow' : 'manual', headers: { 'user-agent': ua } });
      const body = res.status === 200 ? await res.text() : '';
      return { status: res.status, headers: res.headers, body, location: res.headers.get('location') };
    } catch (e) {
      if (i >= tries) return { status: 0, error: e.message, headers: new Headers(), body: '' };
      await new Promise((r) => setTimeout(r, 500 * i));
    }
  }
}

const challenged = (r) =>
  r.headers.get('cf-mitigated') === 'challenge' || /cf-chl-|challenge-platform|<title>Just a moment/i.test(r.body);

async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx]);
      }
    }),
  );
  return out;
}

/** Follow redirects by hand; returns { hops, final, status }. */
async function trace(url, max = 5) {
  let cur = url;
  for (let hops = 0; hops <= max; hops++) {
    const r = await get(cur);
    if (r.status >= 300 && r.status < 400 && r.location) {
      cur = new URL(r.location, cur).href;
      continue;
    }
    return { hops, final: cur, status: r.status };
  }
  return { hops: max + 1, final: cur, status: 0 };
}

const locs = (xml) => [...xml.matchAll(/<(?:image:)?loc>([^<]+)<\//g)].map((m) => m[1].trim());

console.log(`crawl-check ${BASE}`);

// 1. robots.txt + sitemaps
const robots = await get(`${BASE}/robots.txt`);
if (robots.status !== 200) fail(`robots.txt → ${robots.status || robots.error}`);
else if (challenged(robots)) fail('robots.txt → Cloudflare challenge');
else if (/^Disallow:\s*\/\s*$/m.test(robots.body)) fail('robots.txt disallows everything');
else ok(`robots.txt 200 (${robots.headers.get('content-type')})`);

const sitemapUrls = [...robots.body.matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
if (!sitemapUrls.length) fail('robots.txt lists no sitemaps');
const pageUrls = new Set();
const imageUrls = new Set();
const queue = [...sitemapUrls];
while (queue.length) {
  const sm = queue.shift();
  const r = await get(sm);
  if (r.status !== 200 || challenged(r)) {
    (r.status === 0 ? warn : fail)(`${sm} → ${r.status || r.error}${challenged(r) ? ' (challenge)' : ''}`);
    continue;
  }
  if (!/xml/.test(r.headers.get('content-type') ?? '')) warn(`${sm} content-type ${r.headers.get('content-type')}`);
  if (/<sitemapindex/.test(r.body)) {
    queue.push(...locs(r.body));
    ok(`${sm} 200 (index, ${locs(r.body).length} sitemaps)`);
  } else {
    for (const u of locs(r.body)) (/\.(webp|png|jpe?g|gif|svg)$/i.test(u) ? imageUrls : pageUrls).add(u);
    ok(`${sm} 200 (${locs(r.body).length} locs)`);
  }
}

// 2. every sitemap URL answers 200 directly
const urls = [...pageUrls, ...imageUrls];
const results = await pool(urls, 8, async (u) => ({ u, r: await get(u) }));
const not200 = results.filter(({ r }) => r.status !== 200);
for (const { u, r } of not200.slice(0, 20)) {
  const msg = `${u} → ${r.status || r.error}${r.location ? ` → ${r.location}` : ''}`;
  r.status === 0 || r.status >= 500 || r.status === 429 ? warn(msg) : fail(msg);
}
if (not200.length > 20) fail(`… ${not200.length - 20} more`);
const challengedCount = results.filter(({ r }) => r.status === 200 && challenged(r)).length;
if (challengedCount) fail(`${challengedCount} sitemap URLs served a Cloudflare challenge`);
if (!not200.length && !challengedCount)
  ok(`${pageUrls.size} pages + ${imageUrls.size} images: all 200, no redirects`);

// 3. Googlebot user agent on a sample
const sample = [...pageUrls].filter((_, i, a) => i % Math.max(1, Math.floor(a.length / SAMPLE)) === 0).slice(0, SAMPLE);
const gb = await pool(sample, 4, async (u) => ({ u, r: await get(u, { ua: GOOGLEBOT }) }));
const gbBad = gb.filter(({ r }) => r.status !== 200 || challenged(r));
for (const { u, r } of gbBad) fail(`Googlebot UA ${u} → ${r.status || r.error}${challenged(r) ? ' (challenge)' : ''}`);
if (!gbBad.length) ok(`Googlebot UA: ${gb.length} sampled pages 200, no challenge (server: ${gb[0]?.r.headers.get('server')})`);
warn('real Googlebot access is verified by IP at Cloudflare: check GSC → Settings → Crawl stats → Host status');

// 4. historical URL forms
const legacySample = sample.filter((u) => new URL(u).pathname !== '/').slice(0, 5);
const forms = legacySample.flatMap((u) => {
  const slashless = u.replace(/\/$/, '');
  return [
    { label: 'no slash', from: slashless, to: u },
    { label: 'http', from: u.replace(/^https:/, 'http:'), to: u },
    { label: 'http + no slash', from: slashless.replace(/^https:/, 'http:'), to: u },
  ];
});
const traced = await pool(forms, 4, async (f) => ({ ...f, t: await trace(f.from) }));
for (const label of ['no slash', 'http', 'http + no slash']) {
  const set = traced.filter((x) => x.label === label);
  const wrong = set.filter((x) => new URL(x.t.final).href !== new URL(x.to).href || x.t.status !== 200);
  const maxHops = Math.max(...set.map((x) => x.t.hops));
  if (wrong.length) for (const x of wrong) fail(`${label}: ${x.from} ended at ${x.t.final} (${x.t.status})`);
  else if (maxHops > 1) warn(`${label}: reaches canonical in ${maxHops} hops (redirect chain; edge rule needed)`);
  else ok(`${label}: reaches canonical in ${maxHops} hop`);
}

console.log(failures ? color(31, `${failures} problem(s)`) : color(32, 'all checks passed'));
process.exit(failures ? 1 : 0);
