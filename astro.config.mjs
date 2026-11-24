// astro.config.mjs
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('./dist/', import.meta.url));

// v2.H: sitemap <lastmod> = the newest "Verified" date the built page shows. Every rendered
// verification date is a <time datetime="YYYY-MM-DD" data-verified> (Cite.astro, Fact.tsx,
// compare.astro, RecentlyVerified.astro). A page that shows none (e.g. /about/) gets no lastmod.
// @astrojs/sitemap runs after the pages are written, so the HTML is on disk here.
function lastmodFor(url) {
  const file = DIST + new URL(url).pathname.replace(/^\//, '') + 'index.html';
  if (!existsSync(file)) return undefined;
  const dates = [...readFileSync(file, 'utf8').matchAll(/<time\b[^>]*\bdatetime="(\d{4}-\d{2}-\d{2})"[^>]*\bdata-verified/gi)]
    .map((m) => m[1])
    .sort();
  return dates.length ? dates[dates.length - 1] : undefined;
}

export default defineConfig({
  site: 'https://cottagefoodmap.com',
  integrations: [
    sitemap({
      serialize(item) {
        const lastmod = lastmodFor(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    react(),
  ],
  output: 'static',
  // Cloudflare serves directory-format pages at /path/ and 308s /path → /path/.
  // Keep canonicals, internal links, and the sitemap on the final 200 URL.
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
});
