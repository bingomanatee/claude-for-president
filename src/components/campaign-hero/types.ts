// -family="🖼️"
import type { ImageMetadata } from 'astro';
import type artwork from './artwork.json';

export type ArtworkKey = keyof typeof artwork;

export interface HeroContent {
  artwork: ArtworkKey;
  description: string;
  eyebrow: string;
  title: string;
}

export interface Props {
  hero: HeroContent;
  home?: boolean;
}

export type ArtworkModules = Record<string, ImageMetadata>;
