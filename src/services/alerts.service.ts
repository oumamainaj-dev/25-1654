import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

export type PriceAlert = {
  id: string;
  vehicle: string; // label, e.g. "Toyota Harrier"
  slug?: string; // set when picked from live stock
  target: number; // KES
  channel: "Email" | "SMS" | "WhatsApp";
  createdAt?: unknown;
};

export function subscribeAlerts(uid: string, cb: (a: PriceAlert[]) => void) {
  return live(
    "alerts",
    async () => check(await supabase.from("alerts").select("*").eq("userUid", uid).order("createdAt", { ascending: false })) as PriceAlert[],
    cb,
  );
}

export async function addAlert(uid: string, a: Omit<PriceAlert, "id" | "createdAt">) {
  check(await supabase.from("alerts").insert({ ...a, userUid: uid }));
}

export async function removeAlert(uid: string, id: string) {
  check(await supabase.from("alerts").delete().eq("id", id).eq("userUid", uid));
}