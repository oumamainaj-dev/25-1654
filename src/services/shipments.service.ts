import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

// Matches SHIPMENTS in data/site.ts
export type Shipment = {
  id: string;
  vehicle: string;
  vessel: string;
  origin: string;
  stage: number; // index into SHIP_STAGES
  eta: string;
  etaDays: number;
  customer: string;
  customerUid?: string; // auth user id, so a customer can query "my shipments"
  bl: string;
  mmsi?: string; // real vessel MMSI (from the Bill of Lading / freight forwarder) — enables the
                 // live AIS position widget. Leave unset if the real vessel's MMSI isn't known;
                 // a made-up number would just point at the wrong ship, so it's better left blank.
};

/** What the public tracker may see: no customer name and no account id. */
export type PublicShipment = Pick<Shipment, "id" | "vehicle" | "vessel" | "origin" | "stage" | "eta" | "etaDays" | "bl" | "mmsi">;

/** Staff view — every shipment. Customers only receive their own rows (database rule), so
 *  public visitors get nothing here; the public tracker uses trackShipment() instead. */
export function subscribeShipments(cb: (shipments: Shipment[]) => void) {
  return live(
    "shipments",
    async () => check(await supabase.from("shipments").select("*").order("etaDays", { ascending: true })) as Shipment[],
    cb,
  );
}

/** Customer view — only their own shipments, for account/Shipping.tsx. */
export function subscribeMyShipments(uid: string, cb: (shipments: Shipment[]) => void) {
  return live(
    "shipments",
    async () => check(await supabase.from("shipments").select("*").eq("customerUid", uid).order("etaDays", { ascending: true })) as Shipment[],
    cb,
  );
}

/** Public tracker: look up ONE shipment by its exact shipment ID or Bill of Lading number.
 *  Runs through the track_shipment() database function (see shipments-privacy.sql). */
export async function trackShipment(query: string): Promise<PublicShipment | null> {
  const rows = check(await supabase.rpc("track_shipment", { p_query: query })) as PublicShipment[] | null;
  return rows && rows.length ? rows[0] : null;
}

/** Staff creates a shipment record when a sold/reserved vehicle is booked onto a vessel. */
export async function createShipment(shipment: Shipment): Promise<void> {
  check(await supabase.from("shipments").upsert(shipment));
}

/** Staff attaches the real vessel's MMSI once known, so the live tracker shows the exact ship. */
export async function updateShipmentMmsi(id: string, mmsi: string) {
  check(await supabase.from("shipments").update({ mmsi }).eq("id", id));
}
export async function advanceShipmentStage(id: string, stage: number, eta?: string, etaDays?: number) {
  check(
    await supabase
      .from("shipments")
      .update({ stage, ...(eta ? { eta } : {}), ...(etaDays !== undefined ? { etaDays } : {}) })
      .eq("id", id),
  );
}