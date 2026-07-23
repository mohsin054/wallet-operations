export function toCents(amount: string | number): number {
  const normalized = Number(amount).toFixed(2);
  return Math.round(Number(normalized) * 100);
}

export function fromCents(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function addAmounts(left: string | number, right: string | number): string {
  return fromCents(toCents(left) + toCents(right));
}

export function subtractAmounts(
  left: string | number,
  right: string | number,
): string {
  return fromCents(toCents(left) - toCents(right));
}

export function isGreaterThan(
  left: string | number,
  right: string | number,
): boolean {
  return toCents(left) > toCents(right);
}
