// v3.B state pages for "<state> cottage food law". Reads the built site (dist/), so run after
// `pnpm build`. FAQPage-matches-visible-text is checked for every page in guides.test.js.

import { describe, it, expect } from 'vitest';
import { built, pages, sitemapEntries, SITE } from './lib/site.js';
import { STATES } from '../data/states';
import { stateQuestions, newestShownDate } from '../data/statePage';
import { labelLines, isStatementLine } from '../data/labeling';

const ld = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const VERIFIED_RE = /<time\b[^>]*\bdatetime="(\d{4}-\d{2}-\d{2})"[^>]*\bdata-verified/gi;

describe.skipIf(!built)('state pages target "<state> cottage food law" (dist/)', () => {
  const all = pages();
  const lastmod = new Map(sitemapEntries().map((e) => [new URL(e.loc).pathname, e.lastmod?.slice(0, 10)]));

  for (const s of STATES) {
    const path = `/states/${s.slug}/`;

    it(`${s.slug}: title and H1 name the state and "Cottage Food Law"; H1 differs from title`, () => {
      const p = all.get(path);
      const h1 = p.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').trim();
      expect(h1).toBe(`${s.name} Cottage Food Law`);
      expect(p.title.startsWith(`${s.name} Cottage Food Law`)).toBe(true);
      expect(p.title).not.toBe(h1);
      expect(p.description.length).toBeLessThanOrEqual(165);
    });

    it(`${s.slug}: question headings are the FAQ, and every question is an H2`, () => {
      const p = all.get(path);
      const faq = ld(p.html).find((b) => b['@type'] === 'FAQPage');
      const qs = stateQuestions(s).map((x) => x.q);
      expect(faq.mainEntity.map((q) => q.name)).toEqual(qs);
      const h2s = [...p.html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/&#39;/g, "'").replace(/<[^>]+>/g, '').trim());
      for (const q of qs) expect(h2s).toContain(q);
    });

    it(`${s.slug}: "last verified", Article dateModified, and sitemap lastmod agree with the newest shown date`, () => {
      const p = all.get(path);
      const shown = [...p.html.matchAll(VERIFIED_RE)].map((m) => m[1]).sort().at(-1);
      expect(shown).toBe(newestShownDate(s));
      expect(p.html.match(/data-updated>[\s\S]*?<time datetime="([\d-]+)"/)[1]).toBe(shown);
      expect(ld(p.html).find((b) => b['@type'] === 'Article').dateModified).toBe(shown);
      expect(lastmod.get(path)).toBe(shown);
    });

    it(`${s.slug}: label question is a summary that links the labeling guide, not the full list (v3.C/D overlap)`, () => {
      const p = all.get(path);
      const sec = p.html.match(/<section[^>]*id="labels"[\s\S]*?<\/section>/)?.[0] ?? '';
      const text = sec.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
      expect(sec).toContain(`href="/guides/labeling/${s.slug}/"`);
      for (const l of labelLines(s).filter((l) => !isStatementLine(l))) expect(text, l).not.toContain(l);
    });

    it(`${s.slug}: permit question gives the fee in one sentence and links the license-cost guide; the guide doesn't repeat permit, training, or cap details`, () => {
      const dec = (h) => h.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
      const sec = dec(all.get(path).html.match(/<section[^>]*id="permit"[\s\S]*?<\/section>/)?.[0] ?? '');
      expect(sec).toContain(`href="/guides/license-cost/${s.slug}/"`);
      const feeNotes = s.license_cost_usd.notes;
      if (feeNotes) expect(sec).not.toContain(feeNotes);
      const guide = dec(all.get(`/guides/license-cost/${s.slug}/`).html);
      expect(guide).toContain(`href="/states/${s.slug}/"`);
      for (const f of [s.permit_details.value, s.permit_details.notes, s.permit_required.notes, s.training_required.notes, s.inspection_required.notes, s.sales_cap_usd_annual.notes]) {
        if (typeof f === 'string' && f.length > 40) expect(guide).not.toContain(f);
      }
    });

    it(`${s.slug}: direct answer, start steps, and lists each carry a citation`, () => {
      const p = all.get(path);
      const answer = p.html.match(/data-direct-answer>([\s\S]*?)<\/div>\s*<div class="mt-4">/)[1];
      expect((answer.match(/<p class="leading-relaxed">/g) ?? []).length).toBe((answer.match(/class="citation"/g) ?? []).length);
      const steps = p.html.match(/data-start-steps>([\s\S]*?)<\/section>/)?.[1] ?? '';
      expect((steps.match(/<li>/g) ?? []).length).toBe((steps.match(/class="citation"/g) ?? []).length);
      expect(p.html).toContain(`<link rel="canonical" href="${SITE}${path}"`);
    });
  }
});
