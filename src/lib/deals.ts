import type { Vehicle } from "../data/vehicles";

type DealFields = Pick<Vehicle, "price" | "dealPrice" | "dealEndsAt">;

/** A deal is live when the admin set a deal price below the list price
 *  and the end date (if any) has not passed. */
export function isDealActive(v: DealFields, now: Date = new Date()): boolean {
  const dp = Number(v.dealPrice) || 0;
  if (dp <= 0 || dp >= v.price) return false;
  if (v.dealEndsAt) {
    const end = new Date(v.dealEndsAt + "T23:59:59");
    if (!Number.isNaN(end.getTime()) && end < now) return false;
  }
  return true;
}

/** The price a customer actually pays today. */
export function effectivePrice(v: DealFields): number {
  return isDealActive(v) ? Number(v.dealPrice) : v.price;
}

export function dealSaving(v: DealFields): number {
  return isDealActive(v) ? v.price - Number(v.dealPrice) : 0;
}

export function dealPercent(v: DealFields): number {
  return isDealActive(v) ? Math.round(((v.price - Number(v.dealPrice)) / v.price) * 100) : 0;
}

/** Whole days left, or null when the deal has no end date. */
export function dealDaysLeft(v: DealFields, now: Date = new Date()): number | null {
  if (!v.dealEndsAt) return null;
  const end = new Date(v.dealEndsAt + "T23:59:59");
  if (Number.isNaN(end.getTime())) return null;
  return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86400000));
} 