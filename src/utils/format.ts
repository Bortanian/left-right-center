import type { CurrencyMode } from '../types';

export function formatAmount(amount: number, mode: CurrencyMode): string {
  if (mode === 'usd') {
    return `$${amount.toLocaleString()}`;
  }
  return `${amount} ${amount === 1 ? 'chip' : 'chips'}`;
}

export function formatPot(amount: number, mode: CurrencyMode): string {
  if (mode === 'usd') {
    return `Pot: $${amount.toLocaleString()}`;
  }
  return `Pot: ${amount} ${amount === 1 ? 'chip' : 'chips'}`;
}

export function unitLabel(mode: CurrencyMode): string {
  return mode === 'usd' ? 'Dollars' : 'Chips';
}
