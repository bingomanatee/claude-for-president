// -family="🏆🗂️"
import type catalog from './catalog.json';

export type TrophyTier = keyof typeof catalog;
export type TrophyDefinition = (typeof catalog)[TrophyTier];
export interface TrophyOrder {
  coupon_ready: boolean;
  id: string;
  physical: boolean;
  redeemed: boolean;
  state: string;
  tier: TrophyTier;
}
export interface PortraitDraft {
  name: string;
  photo: string;
  skill: string;
}
