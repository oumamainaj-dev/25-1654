import { useEffect, useState } from "react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip } from "../../components/ui";
import { BRAND } from "../../data/site";
import { useAuth } from "../../context/AuthContext";
import { useAudit, useSiteSettings } from "../../hooks/useDashboardData";
import { saveSiteSettings, type SiteSettings } from "../../services/settings.service";
import { subscribeAllCustomers, type CustomerProfile } from "../../services/users.service";
import { logAudit } from "../../services/audit.service";
import { downloadText, toCsv } from "../../lib/clipboard";
import { timeAgo } from "../../lib/time";

const METHODS: { key: keyof SiteSettings; title: string; name: string; note: string }[] = [
  { key: "mpesa", title: "M-Pesa Paybill", name: "Paybill 400 200", note: "Shown on invoices and at checkout." },
  { key: "bank", title: "Bank transfer", name: "Bank / escrow transfer", note: "Shown as an option on invoices." },
  { key: "card", title: "Card payments", name: "Card option", note: "Not available: no card gateway is connected yet. The switch is locked until one is set up." },
];

export default function Settings() {
  const { user, staff } = useAuth();
  const settings = useSiteSettings();
  const audit = useAudit();
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => subscribeAllCustomers(setCustomers), []);

  // Card payments stay off until a real gateway exists.
  const on = (key: keyof SiteSettings) => key !== "card" && settings[key];

  async function toggle(key: keyof SiteSettings) {
    if (key === "card") return;
    setErr("");
    try {
      const patch: Partial<SiteSettings> = {};
      patch[key] = !settings[key];
      await saveSiteSettings(patch);
      logAudit(`${settings[key] ? "Disabled" : "Enabled"} payment option: ${key}`);
    } catch {
      setErr("Could not save the setting. Check that you are signed in as staff.");
    }
  }

  return (
    <DashLayout mode="admin" title="Security & settings" lead="Payment options, access and data protection for the dealer account.">
      {err ? <p className="mb-4 font-mono text-[11px] text-flame">{err}</p> : null}
      <div className="grid gap-6 md:grid-cols-3">
        {METHODS.map((m) => (
          <DashCard key={m.key} title={m.title}>
            <div className="space-y-3 p-5">
              <p className="font-display text-lg font-semibold">{m.name}</p>
              <p className="text-xs text-muted">{m.note}</p>
              <div className="flex items-center justify-between">
                <Chip tint={on(m.key) ? "bg-acacia-soft" : "bg-paper-deep"} text={on(m.key) ? "text-acacia" : "text-muted"}>{m.key === "card" ? "Unavailable" : on(m.key) ? "Enabled" : "Disabled"}</Chip>
                <button type="button" role="switch" disabled={m.key === "card"} aria-checked={on(m.key)} aria-label={`Toggle ${m.title}`} onClick={() => toggle(m.key)} className={"h-6 w-11 rounded-pill p-1 disabled:cursor-not-allowed disabled:opacity-50 " + (on(m.key) ? "bg-acacia" : "bg-paper-deep")}>
                  <span className={"block h-4 w-4 rounded-pill bg-card " + (on(m.key) ? "ml-5" : "")} />
                </button>
              </div>
            </div>
          </DashCard>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <DashCard title="Your access">
          <div className="space-y-2 p-5 text-sm">
            <p><span className="font-mono text-[10px] uppercase text-muted">Signed in as</span><br />{user?.email}</p>
            <p><span className="font-mono text-[10px] uppercase text-muted">Role</span><br />{staff?.role ?? "—"}</p>
            <p className="pt-2 font-mono text-[10px] leading-relaxed text-muted">Sign-in, password rules and multi-factor options are managed in the Supabase dashboard (Authentication). Staff roles are managed under Users &amp; roles.</p>
          </div>
        </DashCard>
        <DashCard title="Data protection">
          <div className="space-y-4 p-5">
            <p className="text-sm leading-relaxed text-muted">Customer data is processed under our ODPC registration {BRAND.odpc}. Export the registered-customer list below; account erasure is done by the customer from their profile, or by an Owner in the Supabase dashboard.</p>
            <Button size="sm" variant="soft" disabled={!customers.length} onClick={() => { downloadText("customers.csv", toCsv([["Name", "Email", "Phone", "Joined", "KRA PIN", "Branch"], ...customers.map((c) => [c.name, c.email, c.phone, c.since, c.kra, c.branch])])); logAudit("Exported customer list"); }}>Export customers (CSV)</Button>
          </div>
        </DashCard>
      </div>

      <DashCard title="Recent audit log" className="mt-6">
        {audit.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Actor</th><th>Action</th><th>When</th></tr></thead>
              <tbody>{audit.map((a) => <tr key={a.id} className="border-b border-border-soft"><td className="px-5 py-3 font-medium">{a.actor}</td><td>{a.action}</td><td className="font-mono text-[10px] text-muted">{timeAgo(a.createdAt)}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <div className="p-6 text-sm text-muted">No recorded actions yet. Changes to rates, settings, posts and invoices are logged here.</div>}
      </DashCard>
    </DashLayout>
  );
}