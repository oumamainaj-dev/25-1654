/** Reducing-balance monthly instalment. Indicative only: each lender sets its own terms. */
export function monthly(price: number, depositPct: number, months: number, annualRatePct = 14): number {
  const principal = price * (1 - depositPct / 100);
  const r = annualRatePct / 1200;
  if (principal <= 0 || months <= 0) return 0;
  if (r === 0) return Math.round(principal / months);
  const f = Math.pow(1 + r, months);
  return Math.round((principal * r * f) / (f - 1));
}