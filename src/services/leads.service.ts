import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";
import { createNotification } from "./notifications.service";

export type LeadType =
  | "Test drive"
  | "Financing"
  | "Trade-in"
  | "Reservation"
  | "Purchase"
  | "Enquiry"
  | "Service"
  | "Parts order";

export type TimelineEntry = { text: string; by: string; at: number };

export type Lead = {
  id: string;
  ref: string; // customer-facing reference, e.g. TA-TD-483920
  name: string;
  email?: string;
  type: LeadType;
  vehicle: string;
  status: string;
  phone: string;
  when: string; // free-text requested/scheduled time
  message?: string;
  amount?: number;
  assignedTo?: string;
  customerUid?: string; // set when the customer was signed in
  timeline?: TimelineEntry[];
  createdAt: unknown; // ISO timestamp string
};

const REF_PREFIX: Record<LeadType, string> = {
  "Test drive": "TA-BK",
  Financing: "TA-FIN",
  "Trade-in": "TA-TRD",
  Reservation: "TA-RES",
  Purchase: "TA-PUR",
  Enquiry: "TA-ENQ",
  Service: "TA-SVC",
  "Parts order": "TA-PART",
};

export function makeRef(type: LeadType) {
  return `${REF_PREFIX[type]}-${Math.floor(100000 + Math.random() * 899999)}`;
}

/** Staff view — every request, newest first. */
export function subscribeLeads(cb: (leads: Lead[]) => void) {
  return live(
    "leads",
    async () => check(await supabase.from("leads").select("*").order("createdAt", { ascending: false })) as Lead[],
    cb,
  );
}

/** Customer view — only the signed-in customer's own requests. */
export function subscribeMyLeads(uid: string, cb: (leads: Lead[]) => void) {
  return live(
    "leads",
    async () => check(await supabase.from("leads").select("*").eq("customerUid", uid).order("createdAt", { ascending: false })) as Lead[],
    cb,
  );
}

/** Public forms (Contact, VehicleDetail, Services, Financing) and signed-in screens.
 *  Returns the reference shown to the customer. Also drops an admin notification so
 *  the dealer's bell lights up. */
export async function createLead(
  input: Omit<Lead, "id" | "ref" | "createdAt" | "status" | "timeline"> & { status?: string; ref?: string },
): Promise<string> {
  const ref = input.ref ?? makeRef(input.type);
  check(
    await supabase.from("leads").insert({
      ...input,
      ref,
      status: input.status ?? "New",
      timeline: [{ text: `${input.type} request received via website`, by: "System", at: Date.now() }],
    }),
  );
  // Best-effort — a failed notification must never lose the lead itself.
  try {
    await createNotification({
      audience: "admin",
      kind: "lead",
      title: `New ${input.type.toLowerCase()} · ${input.name}`,
      detail: `${input.vehicle || "General"} · ${ref}`,
    });
  } catch {
    /* ignore */
  }
  return ref;
}

/** Staff: change a lead's status and (optionally) tell the customer. */
export async function updateLeadStatus(id: string, status: string, notify?: { uid?: string; ref: string; type: string }) {
  check(await supabase.from("leads").update({ status }).eq("id", id));
  if (notify?.uid) {
    try {
      await createNotification({
        audience: "customer",
        recipientUid: notify.uid,
        kind: "service",
        title: `${notify.type} ${notify.ref}: ${status}`,
        detail: "Your Tesco Auto request status was updated.",
      });
    } catch {
      /* ignore */
    }
  }
}

/** Customer: cancel or reschedule their own request (the database only lets them change status / when / timeline). */
export async function customerUpdateLead(id: string, patch: { status?: string; when?: string }, note: string) {
  check(
    await supabase.rpc("customer_update_lead", {
      p_id: id,
      p_status: patch.status ?? null,
      p_when: patch.when ?? null,
      p_entry: { text: note, by: "Customer", at: Date.now() },
    }),
  );
}

export async function addLeadNote(id: string, text: string, by: string) {
  check(await supabase.rpc("lead_timeline_append", { p_id: id, p_entry: { text, by, at: Date.now() } }));
}

export async function assignLead(id: string, assignedTo: string) {
  check(await supabase.from("leads").update({ assignedTo }).eq("id", id));
}