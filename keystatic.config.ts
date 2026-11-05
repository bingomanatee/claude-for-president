// -family="🗂️"
import { collection, config, fields } from '@keystatic/core';
import artwork from './src/components/campaign-hero/artwork.json';
import hero_text from './src/components/campaign-hero/text.json';

export default config({
  storage: { kind: 'local' },
  ui: { brand: { name: 'Campaign command center' } },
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
  },
});
