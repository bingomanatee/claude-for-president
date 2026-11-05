// -family="🗂️"
import { collection, config, fields } from '@keystatic/core';
import artwork from './src/components/campaign-hero/artwork.json';
import hero_text from './src/components/campaign-hero/text.json';

export default config({
  storage: { kind: 'local' },
  ui: { brand: { name: 'Campaign headquarters' } },
  collections: {
    pages: collection({
      label: 'Campaign pages',
      slugField: 'title',
      path: 'src/content/pages/*',
      format: { contentField: 'body' },
      schema: {
        hero_art: fields.select({
          defaultValue: 'home',
          label: hero_text.artwork_label,
          options: Object.entries(artwork).map(([value, art]) => ({
            label: art.label,
            value,
          })),
        }),
        title: fields.slug({ name: { label: 'Page title' } }),
        label: fields.text({ label: 'Navigation label' }),
        eyebrow: fields.text({ label: 'Section heading' }),
        description: fields.text({ label: 'Introduction', multiline: true }),
        order: fields.integer({ label: 'Display order', defaultValue: 1 }),
        body: fields.markdoc({ label: 'Page content' }),
      },
    }),
    products: collection({
      label: 'Campaign swag',
      slugField: 'name',
      path: 'src/content/products/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({ name: { label: 'Product name' } }),
        description: fields.text({ label: 'Description', multiline: true }),
        price: fields.text({ label: 'Display price (match Stripe)' }),
        artwork: fields.select({
          label: 'Artwork',
          options: [
            { label: 'Poster', value: 'poster' },
            { label: 'T-shirt', value: 'shirt' },
            { label: 'Sticker', value: 'sticker' },
          ],
          defaultValue: 'poster',
        }),
        checkout: fields.url({ label: 'Stripe Payment Link' }),
        order: fields.integer({ label: 'Display order', defaultValue: 1 }),
      },
    }),
  },
});
