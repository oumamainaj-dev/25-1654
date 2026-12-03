import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

export type Notification = {
  id: string;
  kind: string;
  title: string;
  detail: string;
  createdAt: unknown; // ISO timestamp string
  unread: boolean;
  audience: "admin" | "customer";
  recipientUid?: string; // set when audience === "customer"
};

export function subscribeAdminNotifications(cb: (n: Notification[]) => void) {
  return live(
    "notifications",
    async () =>
      check(await supabase.from("notifications").select("*").eq("audience", "admin").order("createdAt", { ascending: false }).limit(100)) as Notification[],
    cb,
  );
}

export function subscribeMyNotifications(uid: string, cb: (n: Notification[]) => void) {
  return live(
    "notifications",
    async () =>
      check(
        await supabase.from("notifications").select("*").eq("audience", "customer").eq("recipientUid", uid).order("createdAt", { ascending: false }).limit(100),
      ) as Notification[],
    cb,
  );
}

export async function createNotification(n: Pick<Notification, "audience" | "kind" | "title" | "detail"> & { recipientUid?: string }) {
  check(await supabase.from("notifications").insert({ ...n, unread: true }));
}

export async function markNotificationRead(id: string) {
  check(await supabase.rpc("mark_notifications_read", { p_ids: [id] }));
}

/** Marks every currently-unread item in the list as read in one call. */
export async function markAllNotificationsRead(items: Pick<Notification, "id" | "unread">[]) {
  const ids = items.filter((i) => i.unread).map((i) => i.id);
  if (!ids.length) return;
  check(await supabase.rpc("mark_notifications_read", { p_ids: ids }));
}