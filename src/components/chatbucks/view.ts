// -family="🧾"
import { dollars, purchase_cents } from './helpers';
import text from './text.json';
import type { SaleState } from './types';

export class SaleView {
  readonly amount: HTMLInputElement;
  readonly button: HTMLButtonElement;
  private readonly root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.amount = root.querySelector<HTMLInputElement>('[name=amount]')!;
    this.button = root.querySelector<HTMLButtonElement>('[type=submit]')!;
  }

  quote(): void {
    const cents = purchase_cents(this.amount.value);
    this.amount.setCustomValidity(cents === null ? text.invalid_amount : '');
    const contribution = cents === null ? '—' : dollars(cents / 5);
    const purchase = cents === null ? '—' : dollars((cents * 4) / 5);
    const tokens = cents === null ? '—' : String((cents * 4) / 500);
    this.set_text('contribution', contribution);
    this.set_text('purchase', purchase);
    this.set_text('tokens', tokens);
  }

  render(state: SaleState): void {
    this.button.disabled = state.busy || state.uncertain;
    this.button.textContent = state.busy ? text.working : text.demo_buy;
    this.amount.disabled = state.busy || state.uncertain;
    this.set_text('status', state.status);
    this.set_text('wallet-address', state.wallet_address);
    this.set_text('balance', state.balance);
    const wallet = this.root.querySelector<HTMLElement>('[data-wallet]')!;
    wallet.hidden = !state.wallet_address;
    const receipt =
      this.root.querySelector<HTMLAnchorElement>('[data-receipt]')!;
    receipt.hidden = !state.receipt_url;
    receipt.href = state.receipt_url;
  }

  private set_text(name: string, value: string): void {
    this.root.querySelector<HTMLElement>(`[data-${name}]`)!.textContent = value;
  }
}
