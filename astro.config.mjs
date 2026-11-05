import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';

export default defineConfig({
  integrations: [
    markdoc(),
    ...(process.env.NODE_ENV !== 'production' ? [react(), keystatic()] : []),
  ],
});
