// -family="🗂️"
import { collection, config, fields } from '@keystatic/core';
import { block } from '@keystatic/core/content-components';
import illustration_text from './src/components/subpoint-illustration/text.json';
import artwork from './src/components/campaign-hero/artwork.json';
import hero_text from './src/components/campaign-hero/text.json';

export default config({
  storage: { kind: 'local' },
  ui: { brand: { name: 'Campaign command center' } },
  collections: {
    illustrations: collection({
      format: { data: 'json' },
      label: illustration_text.collection,
      path: 'src/content/illustrations/*',
      schema: {
        alt: fields.text({ label: illustration_text.alt }),
        caption: fields.text({ label: illustration_text.caption }),
        file: fields.text({ label: illustration_text.file }),
        name: fields.slug({
          name: { label: illustration_text.name },
        }),
      },
      slugField: 'name',
    }),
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
        body: fields.markdoc({
          components: {
            illustration: block({
              label: illustration_text.tag,
              schema: {
                art: fields.text({ label: illustration_text.art }),
              },
            }),
          },
          label: illustration_text.body,
        }),
      },
    }),
  },
});
