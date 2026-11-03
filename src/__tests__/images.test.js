// v2.G state-image checks (ADR-012). Reads the built HTML (dist/), so run after `pnpm build`.

import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { STATES } from '../data/states';
import { CHECKED, imageForState, imagePath } from '../data/images';
import entries from '../data/images.jsonld.json';

const page = (slug) => {
  const f = join(process.cwd(), 'dist', 'states', slug, 'index.html');
  return existsSync(f) ? readFileSync(f, 'utf8') : '';
};
const built = existsSync(join(process.cwd(), 'dist', 'states'));
const ldBlocks = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

describe('image data', () => {
  it('every checked key exists in images.jsonld.json and its file exists', () => {
    for (const key of Object.keys(CHECKED)) {
      expect(entries[key], key).toBeTruthy();
      expect(existsSync(join(process.cwd(), 'public', imagePath(entries[key])))).toBe(true);
    }
  });

  it('every state image file in public/images has a JSON-LD entry (no orphans)', () => {
    const files = readdirSync(join(process.cwd(), 'public', 'images'))
      .filter((f) => f.includes('-cottage-food-') && f.endsWith('.webp'));
    for (const f of files) expect(entries[f.replace(/\.webp$/, '')], f).toBeTruthy();
  });

  it('unchecked images are never returned', () => {
    for (const s of STATES) {
      const img = imageForState(s.slug);
      if (!img) continue;
      const key = Object.keys(entries).find((k) => entries[k] === img);
      expect(CHECKED[key], s.slug).toBeTruthy();
    }
  });
});

describe.skipIf(!built)('state pages (dist/)', () => {
  it('a checked state shows its image with alt, dimensions, lazy loading, and ImageObject JSON-LD', () => {
    for (const s of STATES) {
      const img = imageForState(s.slug);
      if (!img) continue;
      const html = page(s.slug);
      const tag = html.match(new RegExp(`<img[^>]*src="${imagePath(img)}"[^>]*>`))?.[0];
      expect(tag, s.slug).toBeTruthy();
      expect(tag).toContain(`alt="${esc(img.description)}"`);
      expect(tag).toContain(`width="${img.width}"`);
      expect(tag).toContain(`height="${img.height}"`);
      expect(tag).toContain('loading="lazy"');
      expect(ldBlocks(html).find((b) => b['@type'] === 'ImageObject')).toEqual(img);
    }
  });

  it('a state without a checked image shows no state image and no ImageObject', () => {
    for (const s of STATES) {
      if (imageForState(s.slug)) continue;
      const html = page(s.slug);
      expect(html, s.slug).not.toContain('/images/');
      expect(ldBlocks(html).some((b) => b['@type'] === 'ImageObject'), s.slug).toBe(false);
    }
  });
});
