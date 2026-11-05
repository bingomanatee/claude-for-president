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
const products = defineCollection({
  loader: glob({ base: './src/content/products', pattern: '**/*.json' }),
  schema: z.object({
    artwork: z.enum(['poster', 'shirt', 'sticker']),
    checkout: z.url().or(z.literal('')).default(''),
    description: z.string(),
    name: z.string(),
    order: z.number(),
    price: z.string(),
  }),
});
export const collections = { pages, products };
