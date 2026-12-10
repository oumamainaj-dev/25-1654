import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

async function loadSetting(id: string): Promise<Record<string, unknown>> {
  const row = check(await supabase.from("settings").select("data").eq("id", id).maybeSingle()) as { data: Record<string, unknown> } | null;
  return row?.data ?? {};
}

async function mergeSetting(id: string, patch: Record<string, unknown>) {
  const current = await loadSetting(id);
  check(await supabase.from("settings").upsert({ id, data: { ...current, ...patch } }));
}

/** import-charge overrides: { [chargeKey]: amount } */
export type ChargeOverrides = Record<string, number>;
export const chargeKey = (code: string, label: string) => `${code}__${label.replace(/[^a-z0-9]+/gi, "_")}`;

export function subscribeChargeOverrides(cb: (o: ChargeOverrides) => void) {
  return live("settings", async () => ((await loadSetting("charges")).amounts ?? {}) as ChargeOverrides, cb);
}
export async function saveChargeOverrides(amounts: ChargeOverrides) {
  const current = ((await loadSetting("charges")).amounts ?? {}) as ChargeOverrides;
  await mergeSetting("charges", { amounts: { ...current, ...amounts } });
}

export type SiteSettings = { mpesa: boolean; card: boolean; bank: boolean };
export const DEFAULT_SETTINGS: SiteSettings = { mpesa: true, card: false, bank: true };

export function subscribeSiteSettings(cb: (s: SiteSettings) => void) {
  return live("settings", async () => ({ ...DEFAULT_SETTINGS, ...((await loadSetting("site")) as Partial<SiteSettings>) }), cb);
}
export async function saveSiteSettings(patch: Partial<SiteSettings>) {
  await mergeSetting("site", patch);
}

/** Site promotions: which pop-ups and bars are switched on. Cars and prices come from each vehicle's hot deal. */
export type PromoSettings = { flashBarOn: boolean; popupOn: boolean; popupDelaySec: number; chatOn: boolean; headline: string };
export const DEFAULT_PROMO: PromoSettings = { flashBarOn: true, popupOn: true, popupDelaySec: 3.5, chatOn: true, headline: "" };

export function subscribePromo(cb: (p: PromoSettings) => void) {
  return live("settings", async () => ({ ...DEFAULT_PROMO, ...((await loadSetting("promo")) as Partial<PromoSettings>) }), cb);
}
export async function savePromo(p: PromoSettings) {
  await mergeSetting("promo", p as unknown as Record<string, unknown>);
}