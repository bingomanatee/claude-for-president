// -family="🖌️"
import { component, defineMarkdocConfig } from '@astrojs/markdoc/config';

export default defineMarkdocConfig({
  tags: {
    illustration: {
      attributes: {
        art: { required: true, type: String },
      },
      render: component(
        './src/components/subpoint-illustration/SubpointIllustration.astro',
      ),
      selfClosing: true,
    },
  },
});
