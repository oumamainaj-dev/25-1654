/** Indicative Kenyan motor-insurance estimate. These are market ranges, not an insurer's quote:
 *  comprehensive is commonly 3%–7.5% of the vehicle's value a year, with a minimum premium of about KES 37,500;
 *  third-party-only for a private car is a flat KES 5,000–15,000 a year.
 *  Levies added by law: Insurance Training Levy 0.2%, Policyholders Compensation Fund 0.25%, stamp duty KES 40. */
export type CoverType = "Comprehensive" | "Third-party only";

export const COVER = {
  comprehensive: { low: 0.03, high: 0.075, minimum: 37_500 },
  thirdParty: { low: 5_000, high: 15_000 },
  trainingLevy: 0.002,
  pcf: 0.0025,
  stampDuty: 40,
} as const;

function withLevies(premium: number) {
  return Math.round(premium * (1 + COVER.trainingLevy + COVER.pcf) + COVER.stampDuty);
}

export function premiumRange(value: number, cover: CoverType) {
  const v = Number.isFinite(value) && value > 0 ? value : 0;
  if (cover === "Third-party only") return { low: withLevies(COVER.thirdParty.low), high: withLevies(COVER.thirdParty.high) };
  const c = COVER.comprehensive;
  return { low: withLevies(Math.max(c.minimum, v * c.low)), high: withLevies(Math.max(c.minimum, v * c.high)) };
} 