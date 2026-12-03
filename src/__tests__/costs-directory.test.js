// v3.E: fee terms, license-cost guides, and the /states/ directory. Data checks run on src/data;
// page checks read the built site (dist/), so run after `pnpm build`.

import { describe, it, expect } from 'vitest';
import { STATES } from '../data/states';
import { isUnverified } from '../data/schema';
import { notYetCovered, US_STATES } from '../data/hubs';
import { built, pages } from './lib/site.js';

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const TERM_WORDS = { 1: /per year|a year/i, 2: /two[- ]year|two years|valid for two years/i };

describe('fee terms (src/data)', () => {
  it('a term is set only on numeric fees, and the cited fee notes state that period', () => {
    for (const s of STATES) {
      const t = s.license_fee_term_years;
      if (t === undefined) continue;
      const f = s.license_cost_usd;
      expect(isUnverified(f), s.slug).toBe(false);
      expect(typeof f.value, s.slug).toBe('number');
      expect(f.notes ?? '', `${s.slug} notes state a ${t}-year term`).toMatch(TERM_WORDS[t]);
    }
  });

  it('every numeric state fee has a term', () => {
    for (const s of STATES) {
      const f = s.license_cost_usd;
      if (!isUnverified(f) && typeof f.value === 'number' && f.value > 0) expect(s.license_fee_term_years, s.slug).toBeDefined();
    }
  });
});

describe.skipIf(!built)('license-cost guides and /states/ (dist/)', () => {
  const all = pages();

  it('per-year column = fee ÷ term for fee states, "—" otherwise', () => {
    for (const s of STATES) {
      const html = all.get(`/guides/license-cost/${s.slug}/`).html;
      for (const o of STATES) {
        const row = html.match(new RegExp(`href="/guides/license-cost/${o.slug}/"[\\s\\S]*?</tr>|<strong>${o.name}</strong>[\\s\\S]*?</tr>`))?.[0];
        expect(row, `${s.slug} row ${o.slug}`).toBeDefined();
        const f = o.license_cost_usd;
        const want = !isUnverified(f) && typeof f.value === 'number' && f.value > 0 ? String(f.value / (o.license_fee_term_years ?? 1)) : '';
        const m = row.match(/data-per-year(?:="([^"]*)")?/);
        expect(m, `${s.slug} row ${o.slug}`).not.toBeNull();
        expect(m[1] ?? '', `${s.slug} row ${o.slug}`).toBe(want);
      }
    }
  });

  it('fee states show cost over time; every guide shows who issues it and links the state page', () => {
    for (const s of STATES) {
      const html = all.get(`/guides/license-cost/${s.slug}/`).html;
      const f = s.license_cost_usd;
      const numeric = !isUnverified(f) && typeof f.value === 'number' && f.value > 0;
      expect(html.includes('data-over-time'), s.slug).toBe(numeric);
      expect(html, s.slug).toContain('data-where-to-apply');
      expect(html, s.slug).toContain(`href="/states/${s.slug}/"`);
    }
  });

  it('two-year fees say so in the title and the answer', () => {
    for (const s of STATES.filter((x) => x.license_fee_term_years === 2)) {
      const p = all.get(`/guides/license-cost/${s.slug}/`);
      expect(p.title, s.slug).toMatch(/per 2 Years/);
      expect(decode(p.html), s.slug).toContain('permit that lasts two years');
    }
  });

  it('/states/: H1 differs from the home page; every covered state listed once with its guides; uncovered listed', () => {
    const p = all.get('/states/');
    const h1 = (html) => html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').trim();
    expect(h1(p.html)).toBe('State-by-state cottage food law directory');
    expect(h1(p.html)).not.toBe(h1(all.get('/').html));
    for (const s of STATES) {
      expect(p.html.split(`href="/states/${s.slug}/"`).length - 1, s.slug).toBeGreaterThanOrEqual(1);
      expect(p.mainLinks.has(`/guides/license-cost/${s.slug}/`), s.slug).toBe(true);
      expect(p.mainLinks.has(`/guides/labeling/${s.slug}/`), s.slug).toBe(true);
    }
    expect(US_STATES.length).toBe(50);
    const missing = notYetCovered();
    expect(missing.length).toBe(50 - STATES.length);
    expect(decode(p.html)).toContain(`${missing.join(', ')}.`);
  });
});
