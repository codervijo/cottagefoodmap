// v3.C labeling guides. Data checks run on src/data; page checks read the built site (dist/), so
// run after `pnpm build`. FAQPage-matches-visible-text and the repeated-sentence check are in
// guides.test.js.

import { describe, it, expect } from 'vitest';
import { STATES, STATES_BY_SLUG } from '../data/states';
import { LABEL_ITEMS, labelLines, linesFor, otherLines, statesListing } from '../data/labeling';
import { built, pages } from './lib/site.js';

const item = (id) => LABEL_ITEMS.find((x) => x.id === id);
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

describe('label line matching (src/data)', () => {
  it('every line is either matched to an item or shown as an "other" rule', () => {
    for (const s of STATES) {
      for (const l of labelLines(s)) {
        const matched = LABEL_ITEMS.some((it) => it.match(l));
        expect(matched || otherLines(s).includes(l), `${s.slug}: ${l}`).toBe(true);
      }
    }
  });

  // Regressions for lines that were misclassified during v3.C.
  it.each([
    ['arizona', 'name-address', /ADHS website address/, false],
    ['georgia', 'allergens', /Telephone or custom orders/, false],
    ['georgia', 'phone', /Telephone or custom orders/, false],
    ['new-jersey', 'statement', /^Municipality/, false],
    ['texas', 'product-name', /^Name of the cottage food production operation/, false],
    ['new-york', 'statement', /^Recommended/, false],
    ['texas', 'statement', /^Disclosure/, true],
    ['missouri', 'statement', /^A statement that/, true],
    ['new-jersey', 'allergens', /"Contains"/, true],
  ])('%s %s: line %s matched = %s', (slug, id, re, want) => {
    const line = labelLines(STATES_BY_SLUG[slug]).find((l) => re.test(l));
    expect(line, `${slug} has a line matching ${re}`).toBeDefined();
    expect(item(id).match(line)).toBe(want);
  });
});

describe.skipIf(!built)('labeling guides (dist/)', () => {
  const all = pages();

  for (const s of STATES) {
    const path = `/guides/labeling/${s.slug}/`;
    it(`${s.slug}: H1 targets the query; every label line is on the page; counts match the data`, () => {
      const p = all.get(path);
      const h1 = p.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].trim();
      expect(h1).toBe(`${s.name} cottage food label requirements`);
      expect(p.title).not.toBe(h1);
      const html = decode(p.html);
      for (const l of labelLines(s)) expect(html, `${s.slug}: ${l}`).toContain(l);
      const rows = [...html.matchAll(/<tr[^>]*>\s*<td[^>]*>([^<]+)<\/td>\s*<td[^>]*>(Listed|Not listed)<\/td>\s*<td[^>]*>(\d+) of (\d+)<\/td>\s*<\/tr>/g)];
      expect(rows.length).toBe(LABEL_ITEMS.length);
      for (const [, name, listed, k] of rows) {
        const it = LABEL_ITEMS.find((x) => x.name === name);
        expect(Number(k), `${s.slug} ${name}`).toBe(statesListing(it).length);
        expect(listed === 'Listed', `${s.slug} ${name}`).toBe(linesFor(s, it).length > 0);
      }
    });
  }
});
