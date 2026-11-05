// -family="🧮"
import { maximum_cents } from './constants';
import text from './text.json';

export function purchase_cents(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (
    !Number.isSafeInteger(cents) ||
    cents < 100 ||
    cents > maximum_cents ||
    cents % 5 !== 0
  )
    return null;
  return cents;
}

export function dollars(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    currency: text.currency,
    style: 'currency',
  }).format(cents / 100);
}
