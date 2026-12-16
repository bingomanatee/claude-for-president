// -family="🏆🗂️"
import type catalog from './catalog.json';

export type TrophyTier = keyof typeof catalog;
export type TrophyDefinition = (typeof catalog)[TrophyTier];
export interface TrophyOrder {
  physical: boolean;
  tier: TrophyTier;
}
export interface PortraitDraft {
  name: string;
  photo: string;
  skill: string;
}
