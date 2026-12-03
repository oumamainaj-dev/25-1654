import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

export type CustomerProfile = {
  uid: string;
  name: string;
  email: string;
  phone: string;
  since: string;
  kra: string;
  location: string;
  branch: string;
  idNumber?: string;
  wishlist: string[]; // vehicle slugs
  prefs?: Record<string, boolean>; // notification preferences, key "event|channel"
  documents?: Record<string, { name: string; url: string; at: number }>; // finance documents, keyed by slug
};

async function loadProfile(uid: string): Promise<CustomerProfile | null> {
  return check(await supabase.from("users").select("*").eq("uid", uid).maybeSingle()) as CustomerProfile | null;
}

export async function getProfile(uid: string): Promise<CustomerProfile | null> {
  return loadProfile(uid);
}

export function subscribeProfile(uid: string, cb: (p: CustomerProfile | null) => void) {
  return live("users", () => loadProfile(uid), cb);
}

/** The profile row is created automatically at sign-up (database trigger); this is kept as a safe upsert. */
export async function createProfile(profile: CustomerProfile): Promise<void> {
  check(await supabase.from("users").upsert(profile));
}

export async function updateProfile(uid: string, patch: Partial<CustomerProfile>): Promise<void> {
  const { uid: _uid, ...rest } = patch;
  check(await supabase.from("users").update(rest).eq("uid", uid));
}

/** Atomic on the server — two quick taps from two tabs can't overwrite each other. */
export async function addToWishlist(_uid: string, slug: string) {
  check(await supabase.rpc("wishlist_add", { p_slug: slug }));
}
export async function removeFromWishlist(_uid: string, slug: string) {
  check(await supabase.rpc("wishlist_remove", { p_slug: slug }));
}

export async function deleteProfile(uid: string) {
  check(await supabase.from("users").delete().eq("uid", uid));
}

export function subscribeAllCustomers(cb: (customers: CustomerProfile[]) => void) {
  return live(
    "users",
    async () => check(await supabase.from("users").select("*").order("since", { ascending: false })) as CustomerProfile[],
    cb,
  );
}

/** Notification preference toggle. Keys like "Shipping updates|Email" are safe (stored as JSON). */
export async function setPref(_uid: string, key: string, value: boolean) {
  check(await supabase.rpc("set_pref", { p_key: key, p_value: value }));
}

/** Records an uploaded finance document against the customer's profile. */
export async function setDocument(_uid: string, key: string, d: { name: string; url: string }) {
  check(await supabase.rpc("set_document", { p_key: key, p_doc: { ...d, at: Date.now() } }));
}