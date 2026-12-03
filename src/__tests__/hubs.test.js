// v3.D home and /foods/ hubs. Reads the built site (dist/), so run after `pnpm build`.
// FAQPage-matches-visible-text is checked for every page in guides.test.js.

import { describe, it, expect } from 'vitest';
import { built, pages } from './lib/site.js';
import { STATES } from '../data/states';
import { FOODS, statusForFood } from '../data/foods';
import { homeQuestions, foodStatusGroups } from '../data/hubs';

const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/\s+/g, ' ');

describe.skipIf(!built)('hubs (dist/)', () => {
  const all = pages();

  it('home: H1, direct-answer counts, and each question group match the data', () => {
    const p = all.get('/');
    expect(strip(p.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1]).trim()).toBe('Cottage food laws by state');
    const qs = homeQuestions();
    const n = (id, label) => qs.find((q) => q.id === id).groups.find((g) => g.label === label).states.length;
    const answer = strip(p.html.match(/data-direct-answer>([\s\S]*?)<\/p>/)[1]);
    expect(answer).toContain(`Of the ${STATES.length} states covered here, ${n('permit', 'Permit or registration required')} require a permit or registration, ${n('fee', 'No state fee')} charge no state fee, and ${n('cap', 'No overall cap')} set no overall sales cap.`);
    const text = strip(p.html);
    for (const q of qs) {
      expect(text).toContain(q.q);
      for (const g of q.groups) expect(text, `${q.id} ${g.label}`).toContain(`${g.label} (${g.states.length}): ${g.states[0].name}`);
    }
    // Every state appears once per question across its groups.
    for (const q of qs) expect(q.groups.reduce((a, g) => a + g.states.length, 0), q.id).toBe(STATES.length);
  });

  it('home: links every covered state and every food category', () => {
    const p = all.get('/');
    for (const s of STATES) expect(p.mainLinks.has(`/states/${s.slug}/`), s.slug).toBe(true);
    for (const f of FOODS) expect(p.mainLinks.has(`/foods/${f.slug}/`), f.slug).toBe(true);
  });

  it('/foods/: grid has a cell per state × food, with the computed status, linking to its guide', () => {
    const p = all.get('/foods/');
    for (const s of STATES) {
      for (const f of FOODS) {
        const re = new RegExp(`<a href="/guides/sell/${f.slug}/${s.slug}/"[^>]*data-status="([a-z]+)"`);
        expect(p.html.match(re)?.[1], `${s.slug}/${f.slug}`).toBe(statusForFood(s, f));
      }
    }
  });

  it('/foods/: each category section lists every state once, grouped by status', () => {
    const text = strip(all.get('/foods/').html);
    for (const f of FOODS) {
      const groups = foodStatusGroups(f).filter((g) => g.states.length);
      expect(groups.reduce((a, g) => a + g.states.length, 0), f.slug).toBe(STATES.length);
      for (const g of groups) expect(text, `${f.slug} ${g.label}`).toContain(`${g.label} (${g.states.length}): ${g.states.map((s) => s.name).join(', ')}.`);
    }
  });
});
