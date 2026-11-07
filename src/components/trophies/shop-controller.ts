// -family="🏆🛒"
import catalog from './catalog.json';
import text from './text.json';
import { api_base, physical_amount_cents } from './constants';
import type { TrophyTier } from './types';

export class TrophyShopController {
  private readonly abort = new AbortController();
  private disposed = false;
  private pending = false;
  constructor(private readonly root: HTMLElement) {
    root.addEventListener('change', this.change);
    root.addEventListener('click', this.purchase);
    void this.load();
  }
  dispose(): void {
    this.disposed = true;
    this.abort.abort();
    this.root.removeEventListener('change', this.change);
    this.root.removeEventListener('click', this.purchase);
  }
  private async load(): Promise<void> {
    try {
      const response = await fetch(`${api_base}/catalog`, {
        signal: this.abort.signal,
      });
      if (!response.ok) throw new Error('catalog_unavailable');
      const result = await response.json();
      if (this.disposed) return;
      if (
        result.physical_amount_cents !== physical_amount_cents ||
        Object.entries(catalog).some(
          ([tier, value]) =>
            result.catalog?.[tier]?.amount_cents !== value.amount_cents,
        )
      ) {
        throw new Error('catalog_mismatch');
      }
      for (const button of this.root.querySelectorAll<HTMLButtonElement>(
        '[data-buy]',
      )) {
        button.disabled = !result.enabled;
        if (!result.enabled) button.textContent = text.unavailable;
      }
    } catch {
      if (!this.disposed) {
        console.error({
          operation: 'trophy_catalog',
          url: `${api_base}/catalog`,
          method: 'GET',
        });
        for (const button of this.root.querySelectorAll('[data-buy]')) {
          button.textContent = text.unavailable;
        }
      }
    }
  }
  private readonly change = (): void => {
    for (const tier of Object.keys(catalog) as TrophyTier[]) {
      const upgrade = this.root.querySelector<HTMLInputElement>(
        `[data-upgrade="${tier}"]`,
      );
      if (!upgrade) continue;
      const total =
        catalog[tier].amount_cents +
        (upgrade.checked ? physical_amount_cents : 0);
      this.root.querySelector(`[data-total="${tier}"]`)!.textContent =
        `$${total / 100}`;
    }
  };
  private readonly purchase = async (event: Event): Promise<void> => {
    const target =
      event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>('[data-buy]')
        : null;
    const tier = target?.dataset.buy as TrophyTier | undefined;
    if (!target || !tier || this.pending) return;
    const upgrade = this.root.querySelector<HTMLInputElement>(
      `[data-upgrade="${tier}"]`,
    )!;
    const physical = upgrade.checked;
    const status = this.root.querySelector<HTMLElement>(
      `[data-status="${tier}"]`,
    )!;
    this.pending = true;
    target.disabled = true;
    status.textContent = text.checkout_working;
    const key = `claude-trophy-checkout-${tier}-${physical}`;
    try {
      let id: string;
      try {
        id = sessionStorage.getItem(key) || crypto.randomUUID();
        sessionStorage.setItem(key, id);
      } catch {
        id = crypto.randomUUID();
      }
      const response = await fetch(`${api_base}/checkout`, {
        body: JSON.stringify({ id, physical, tier }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        signal: this.abort.signal,
      });
      if (this.disposed) return;
      if (!response.ok) {
        const failure = await response.json();
        if (this.disposed) return;
        if (failure.code === 'order_expired') {
          try {
            sessionStorage.removeItem(key);
          } catch {}
        }
        console.error({
          operation: 'trophy_checkout',
          status: response.status,
          request_id: response.headers.get('X-Request-ID'),
        });
        throw new Error('checkout_unavailable');
      }
      const result = await response.json();
      if (this.disposed) return;
      if (upgrade.checked !== physical) {
        status.textContent = '';
        return;
      }
      if (
        typeof result.url !== 'string' ||
        !(
          result.url.startsWith('https://checkout.stripe.com/') ||
          result.url.startsWith(`${location.origin}/trophy/`)
        )
      ) {
        throw new Error('invalid_checkout');
      }
      location.assign(result.url);
    } catch {
      if (!this.disposed) status.textContent = text.checkout_error;
    } finally {
      this.pending = false;
      if (!this.disposed) target.disabled = false;
    }
  };
}
