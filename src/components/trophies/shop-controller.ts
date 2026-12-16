// -family="🏆🛒"
import catalog from './catalog.json';
import { physical_amount_cents } from './constants';
import type { TrophyTier } from './types';

export class TrophyShopController {
  constructor(private readonly root: HTMLElement) {
    root.addEventListener('change', this.refresh);
    root.addEventListener('click', this.purchase);
    window.addEventListener('pageshow', this.refresh);
    this.refresh();
  }
  dispose(): void {
    this.root.removeEventListener('change', this.refresh);
    this.root.removeEventListener('click', this.purchase);
    window.removeEventListener('pageshow', this.refresh);
  }
  private physical(tier: TrophyTier): boolean {
    return (
      this.root.querySelector<HTMLInputElement>(`[data-upgrade="${tier}"]`)
        ?.checked ?? false
    );
  }
  private readonly refresh = (): void => {
    for (const tier of Object.keys(catalog) as TrophyTier[]) {
      const link = this.root.querySelector<HTMLAnchorElement>(
        `[data-buy="${tier}"]`,
      );
      if (!link) continue;
      const item = catalog[tier];
      const physical = this.physical(tier);
      const total = item.amount_cents + (physical ? physical_amount_cents : 0);
      link.href = physical
        ? item.physical_checkout_url
        : item.digital_checkout_url;
      this.root.querySelector(`[data-total="${tier}"]`)!.textContent =
        `$${total / 100}`;
    }
  };
  private readonly purchase = (event: Event): void => {
    const target =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('[data-buy]')
        : null;
    const tier = target?.dataset.buy as TrophyTier | undefined;
    if (!tier) return;
    const query = new URLSearchParams({ tier });
    if (this.physical(tier)) query.set('physical', '1');
    const status = this.root.querySelector<HTMLElement>(
      `[data-status="${tier}"]`,
    )!;
    status.querySelector('a')!.href = `/trophy/?${query}`;
    status.hidden = false;
  };
}
