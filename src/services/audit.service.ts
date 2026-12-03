import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

export type AuditEntry = { id: string; actor: string; action: string; createdAt: unknown };

/** Fire-and-forget: an audit failure must never block the real action. */
export function logAudit(action: string) {
  supabase.auth
    .getSession()
    .then(({ data }) => {
      const actor = data.session?.user.email ?? "unknown";
      return supabase.from("audit_log").insert({ actor, action });
    })
    .catch(() => {});
}

export function subscribeAudit(cb: (a: AuditEntry[]) => void, n = 25) {
  return live(
    "audit_log",
    async () => check(await supabase.from("audit_log").select("*").order("createdAt", { ascending: false }).limit(n)) as AuditEntry[],
    cb,
  );
}