import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";
// Import the SAME type your design already defines — we are not inventing a new shape.
import type { Vehicle } from "../data/vehicles";

/** Live subscription — every screen that lists vehicles updates automatically
 *  the moment the admin panel adds, edits, or archives a vehicle. */
export function subscribeVehicles(cb: (vehicles: Vehicle[]) => void, onError?: (e: unknown) => void) {
  return live(
    "vehicles",
    async () => check(await supabase.from("vehicles").select("*").order("year", { ascending: false })) as Vehicle[],
    cb,
    onError,
  );
}

/** Live subscription to a single vehicle by slug — used on VehicleDetail.tsx */
export function subscribeVehicle(slug: string, cb: (vehicle: Vehicle | null) => void) {
  return live("vehicles", () => getVehicleBySlug(slug), cb);
}

export async function getVehicleBySlug(slug: string): Promise<Vehicle | null> {
  return check(await supabase.from("vehicles").select("*").eq("slug", slug).maybeSingle()) as Vehicle | null;
}

/** slug is the primary key, matching how routes.tsx already looks vehicles up (/vehicles/:slug). */
export async function createVehicle(vehicle: Vehicle): Promise<void> {
  check(await supabase.from("vehicles").upsert(vehicle));
}

export async function updateVehicle(slug: string, patch: Partial<Vehicle>): Promise<void> {
  const { slug: _slug, ...rest } = patch;
  check(await supabase.from("vehicles").update(rest).eq("slug", slug));
}

export async function deleteVehicle(slug: string): Promise<void> {
  check(await supabase.from("vehicles").delete().eq("slug", slug));
}