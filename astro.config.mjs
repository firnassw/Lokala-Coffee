import { defineConfig } from 'astro/config';

// Static output: no server, no framework JS shipped by default.
export default defineConfig({
  site: 'https://lokala-coffee.vercel.app',
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
});
