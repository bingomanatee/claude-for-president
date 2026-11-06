// -family="📚"
import { defineCollection } from 'astro:content';
import { z } from 'zod';
import { glob } from 'astro/loaders';
import { artwork_keys } from './components/campaign-hero/constants';

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.mdoc' }),
  schema: z.object({
    description: z.string(),
    eyebrow: z.string(),
    hero_art: z.enum(artwork_keys).default('home'),
    label: z.string(),
    order: z.number(),
    title: z.string(),
  }),
});
const illustrations = defineCollection({
  loader: glob({
    base: './src/content/illustrations',
    pattern: '**/*.json',
  }),
  schema: z.object({
    alt: z.string().min(1),
    caption: z.string().min(1),
    file: z.string().regex(/^[a-z0-9-]+\.png$/),
    name: z.string(),
  }),
});
export const collections = { illustrations, pages };
