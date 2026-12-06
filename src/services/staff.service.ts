import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

export const STAFF_ROLES = ["Owner", "Manager", "Sales", "Workshop", "Clearing", "Finance", "Read-only"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export type StaffMember = { uid: string; name: string; email: string; role: StaffRole };

export type StaffInvite = {
  id: string;
  email: string;
  role: StaffRole;
  invitedBy: string;
  status: "Pending" | "Accepted" | "Revoked";
  createdAt: unknown;
};

/** What each role may do. Displayed in Users → "Staff roles & permissions". Real write access is enforced by
 *  the database rules in supabase/schema.sql, matching this table; Read-only staff can view but not change anything. */
export const ROLE_CAPS: Record<StaffRole, string[]> = {
  Owner: ["Manage vehicles", "Handle leads", "Manage shipments", "Edit charges", "Issue invoices", "Manage users", "Change settings"],
  Manager: ["Manage vehicles", "Handle leads", "Manage shipments", "Edit charges", "Issue invoices"],
  Sales: ["Manage vehicles", "Handle leads"],
  Workshop: ["Handle leads"],
  Clearing: ["Handle leads", "Manage shipments", "Edit charges"],
  Finance: ["Issue invoices", "Edit charges"],
  "Read-only": ["View only"],
};

export async function getStaff(uid: string): Promise<StaffMember | null> {
  return check(await supabase.from("staff").select("*").eq("uid", uid).maybeSingle()) as StaffMember | null;
}

export function subscribeStaff(cb: (s: StaffMember[]) => void) {
  return live("staff", async () => check(await supabase.from("staff").select("*").order("name")) as StaffMember[], cb);
}

/** Owner promotes an existing registered customer to staff. */
export async function addStaff(m: StaffMember) {
  check(await supabase.from("staff").upsert({ uid: m.uid, name: m.name, email: m.email, role: m.role }));
}
export async function setStaffRole(uid: string, role: StaffRole) {
  check(await supabase.from("staff").update({ role }).eq("uid", uid));
}
export async function removeStaff(uid: string) {
  check(await supabase.from("staff").delete().eq("uid", uid));
}

export function subscribeInvites(cb: (i: StaffInvite[]) => void) {
  return live(
    "staff_invites",
    async () => check(await supabase.from("staff_invites").select("*").order("createdAt", { ascending: false })) as StaffInvite[],
    cb,
  );
}
export async function createInvite(email: string, role: StaffRole, invitedBy: string) {
  check(await supabase.from("staff_invites").insert({ email: email.trim().toLowerCase(), role, invitedBy, status: "Pending" }));
}
export async function setInviteStatus(id: string, status: StaffInvite["status"]) {
  check(await supabase.from("staff_invites").update({ status }).eq("id", id));
}