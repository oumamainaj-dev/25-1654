import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Car, Check, Wrench, Package, X } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls } from "../../components/ui";
import { kes } from "../../data/vehicles";
import { useAuth } from "../../context/AuthContext";
import { useMyLeads } from "../../hooks/useDashboardData";
import { customerUpdateLead, type Lead } from "../../services/leads.service";
import { fmtDate } from "../../lib/time";
import { confirmAction } from "../../lib/confirm";

const TABS: { label: string; types: Lead["type"][] | null }[] = [
  { label: "All", types: null },
  { label: "Test drives", types: ["Test drive"] },
  { label: "Reservations", types: ["Reservation"] },
  { label: "Purchases", types: ["Purchase"] },
  { label: "Trade-ins", types: ["Trade-in"] },
  { label: "Parts & service", types: ["Parts order", "Service"] },
];

const CLOSED = ["Completed", "Cancelled", "Declined", "Closed"];

function TypeIcon({ type }: { type: Lead["type"] }) {
  const cls = "h-5 w-5";
  if (type === "Service") return <Wrench className={cls} />;
  if (type === "Parts order") return <Package className={cls} />;
  if (type === "Test drive") return <Calendar className={cls} />;
  return <Car className={cls} />;
}

export default function Bookings() {
  const { user } = useAuth();
  const { leads, loading } = useMyLeads(user?.uid);
  const [tab, setTab] = useState("All");
  const [selId, setSelId] = useState<string | null>(null);
  const [resched, setResched] = useState(false);
  const [newWhen, setNewWhen] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const types = TABS.find((t) => t.label === tab)?.types ?? null;
  const filtered = leads.filter((l) => !types || types.includes(l.type));
  const sel = leads.find((l) => l.id === selId) ?? filtered[0] ?? null;
  const open = sel ? !CLOSED.includes(sel.status) : false;

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch {
      setError("Could not update this request. Please try again or call the branch.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashLayout mode="account" title="Bookings & orders" lead="Reservations, purchases, trade-ins and parts — all in one place.">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.label}
              onClick={() => { setTab(t.label); setSelId(null); setResched(false); }}
              className={"rounded-pill border px-4 py-2 font-mono text-[10px] uppercase tracking-[.12em] " + (tab === t.label ? "border-ink bg-ink text-paper" : "border-border bg-card text-muted")}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <DashCard title={loading ? "Loading…" : filtered.length ? `${filtered.length} record${filtered.length === 1 ? "" : "s"}` : "Nothing here yet"}>
            {filtered.length ? (
              <div className="divide-y divide-border-soft">
                {filtered.map((l) => (
                  <button key={l.id} onClick={() => { setSelId(l.id); setResched(false); setError(""); }} className={"flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-paper " + (sel?.id === l.id ? "bg-paper" : "")}>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-paper-deep text-ink-soft"><TypeIcon type={l.type} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] text-muted">{l.ref} · {l.type}</p>
                      <p className="mt-1 truncate text-sm font-medium">{l.vehicle || "General enquiry"}</p>
                      <p className="mt-1 font-mono text-[10px] text-faint">{fmtDate(l.createdAt) || "Just now"}{l.when ? ` · ${l.when}` : ""}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-xs">{l.amount ? kes(l.amount) : "—"}</p>
                      <Chip tint={l.status === "Completed" || l.status === "Closed" ? "bg-acacia-soft" : l.status === "Cancelled" || l.status === "Declined" ? "bg-paper-deep" : "bg-gold-soft"} text={l.status === "Completed" || l.status === "Closed" ? "text-acacia" : l.status === "Cancelled" || l.status === "Declined" ? "text-muted" : "text-gold"}>{l.status}</Chip>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted">
                {leads.length ? `No ${tab.toLowerCase()} yet.` : "You have no requests yet. Book a test drive or reserve a car and it will appear here."}
                <div className="mt-4"><Button to="/vehicles" variant="outline" size="sm">Browse vehicles</Button></div>
              </div>
            )}
          </DashCard>

          <DashCard title={sel ? sel.vehicle || sel.type : "Details"}>
            {sel ? (
              <div className="p-5">
                <p className="font-mono text-[10px] text-muted">{sel.ref} · {sel.type}</p>
                {sel.message ? <p className="mt-3 text-sm text-ink-soft">{sel.message}</p> : null}
                <div className="mt-5 space-y-4">
                  {(sel.timeline ?? []).map((t, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-pill bg-acacia text-white"><Check className="h-3.5 w-3.5" /></span>
                      <div>
                        <p className="text-sm font-medium">{t.text}</p>
                        <p className="font-mono text-[10px] text-faint">{t.by} · {new Date(t.at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 border-t border-border-soft pt-4 font-mono text-[10px] uppercase tracking-widest text-muted">Current status: <span className="text-ink">{sel.status}</span></p>

                {open ? (
                  resched ? (
                    <div className="mt-4 space-y-3">
                      <Field label="New preferred date / time"><input value={newWhen} onChange={(e) => setNewWhen(e.target.value)} placeholder="e.g. Sat 14 Mar, 10:00" className={inputCls} /></Field>
                      <div className="flex gap-2">
                        <Button size="sm" disabled={busy || !newWhen.trim()} onClick={() => run(async () => { await customerUpdateLead(sel.id, { when: newWhen.trim(), status: "Reschedule requested" }, `Customer asked to reschedule to ${newWhen.trim()}`); setResched(false); setNewWhen(""); })}>Send request</Button>
                        <Button size="sm" variant="outline" onClick={() => setResched(false)}>Back</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {sel.type !== "Parts order" ? <Button variant="outline" size="sm" onClick={() => setResched(true)}>Reschedule</Button> : null}
                      <Button variant="outline" size="sm" disabled={busy} onClick={async () => { if (await confirmAction("Cancel this request?", { confirmLabel: "Cancel request" })) run(() => customerUpdateLead(sel.id, { status: "Cancelled" }, "Cancelled by customer")); }}><X className="h-3.5 w-3.5" />Cancel request</Button>
                    </div>
                  )
                ) : null}
                {error ? <p className="mt-3 text-xs text-flame">{error}</p> : null}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted">Select a record to see its timeline. <Link to="/vehicles" className="text-flame underline">Browse vehicles</Link></div>
            )}
          </DashCard>
        </div>
      </div>
    </DashLayout>
  );
}