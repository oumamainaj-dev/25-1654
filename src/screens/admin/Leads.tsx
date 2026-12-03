import { useState } from "react";
import { Phone, MessageCircle, Check } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls, selectCls } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useLeads, useStaffList } from "../../hooks/useDashboardData";
import { addLeadNote, assignLead, updateLeadStatus, type Lead } from "../../services/leads.service";
import { timeAgo } from "../../lib/time";

const TABS: { label: string; types: Lead["type"][] | null }[] = [
  { label: "All", types: null },
  { label: "Test drives", types: ["Test drive"] },
  { label: "Financing", types: ["Financing"] },
  { label: "Trade-ins", types: ["Trade-in"] },
  { label: "Reservations", types: ["Reservation", "Purchase"] },
  { label: "Service & parts", types: ["Service", "Parts order"] },
  { label: "Enquiries", types: ["Enquiry"] },
];

const DONE = ["Closed", "Completed", "Cancelled", "Declined"];
const digits = (s: string) => s.replace(/\D/g, "");

export default function Leads() {
  const { staff: me } = useAuth();
  const staff = useStaffList();
  const [tab, setTab] = useState("All");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const { leads } = useLeads();

  const types = TABS.find((t) => t.label === tab)?.types ?? null;
  const rows = leads.filter((l) => !types || types.includes(l.type));
  const active = rows.find((l) => l.id === activeId) ?? rows[0] ?? null;

  const closed = leads.filter((l) => DONE.includes(l.status) && l.status !== "Cancelled" && l.status !== "Declined").length;
  const openCount = leads.filter((l) => !DONE.includes(l.status)).length;
  const rate = leads.length ? Math.round((closed / leads.length) * 1000) / 10 : 0;

  async function setStatus(l: Lead, status: string) {
    setErr("");
    try { await updateLeadStatus(l.id, status, l.customerUid ? { uid: l.customerUid, ref: l.ref, type: l.type } : undefined); }
    catch { setErr("Could not update this lead."); }
  }
  async function saveNote() {
    if (!active || !note.trim()) return;
    setErr("");
    try { await addLeadNote(active.id, note.trim(), me?.name ?? "Staff"); setNote(""); }
    catch { setErr("Could not save the note."); }
  }

  return (
    <DashLayout mode="admin" title="Leads & bookings" lead="Every customer conversation, next action and booking in one place.">
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((x) => <Button key={x.label} size="sm" variant={tab === x.label ? "ink" : "soft"} onClick={() => { setTab(x.label); setActiveId(null); }}>{x.label}</Button>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <DashCard title={`${rows.length} leads`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Customer</th><th>Type</th><th>Vehicle</th><th>When</th><th>Status</th><th>Assigned</th><th /></tr></thead>
              <tbody>
                {rows.map((l) => (
                  <tr onClick={() => setActiveId(l.id)} key={l.id} className={"cursor-pointer border-b border-border-soft hover:bg-paper-deep " + (active?.id === l.id ? "bg-paper-deep" : "")}>
                    <td className="px-5 py-3"><p className="font-medium">{l.name}</p><p className="font-mono text-[10px] text-muted">{l.phone}</p></td>
                    <td><Chip tint="bg-sky-soft" text="text-sky">{l.type}</Chip></td>
                    <td>{l.vehicle}</td>
                    <td className="font-mono text-muted">{l.when}</td>
                    <td><Chip tint="bg-gold-soft" text="text-gold">{l.status}</Chip></td>
                    <td>{l.assignedTo || <span className="text-muted">Unassigned</span>}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-2">
                        <a href={`tel:${l.phone.replace(/\s/g, "")}`} title="Call" aria-label={`Call ${l.name}`}><Phone className="h-4 w-4 text-acacia" /></a>
                        <a href={`https://wa.me/${digits(l.phone)}`} target="_blank" rel="noopener noreferrer" title="WhatsApp" aria-label={`WhatsApp ${l.name}`}><MessageCircle className="h-4 w-4 text-acacia" /></a>
                        <button type="button" title="Mark contacted" aria-label="Mark contacted" onClick={() => setStatus(l, "Contacted")}><Check className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <div className="p-10 text-center text-muted">No leads in this tab.</div>}
          </div>
        </DashCard>

        <DashCard title="Lead detail">
          <div className="space-y-5 p-5">
            {active ? (
              <>
                <div>
                  <p className="font-display text-xl font-semibold">{active.name}</p>
                  <p className="text-sm text-muted">{active.vehicle} · {active.phone}</p>
                  {active.email ? <p className="font-mono text-[11px] text-muted">{active.email}</p> : null}
                  <p className="mt-1 font-mono text-[10px] text-flame">{active.ref} · received {timeAgo(active.createdAt)}</p>
                  {active.message ? <p className="mt-3 rounded-md bg-paper-deep p-3 text-sm text-ink-soft">{active.message}</p> : null}
                </div>
                <Field label="Assigned to">
                  <select value={active.assignedTo ?? ""} onChange={(e) => assignLead(active.id, e.target.value)} className={selectCls}>
                    <option value="">Unassigned</option>
                    {staff.map((s) => <option key={s.uid} value={s.name}>{s.name} · {s.role}</option>)}
                  </select>
                </Field>
                <div className="space-y-3">
                  {(active.timeline ?? []).map((t, i) => (
                    <div key={i} className="border-l-2 border-flame pl-4">
                      <p className="font-mono text-[10px] uppercase text-flame">{new Date(t.at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })} · {t.by}</p>
                      <p className="mt-1 text-sm">{t.text}</p>
                    </div>
                  ))}
                </div>
                <Field label="Notes">
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} className={inputCls + " h-24 py-3"} placeholder="Add a note…" />
                </Field>
                <Button size="sm" variant="outline" disabled={!note.trim()} onClick={saveNote}>Save note</Button>
                <div className="flex flex-wrap gap-2 border-t border-border-soft pt-4">
                  <Button size="sm" onClick={() => setStatus(active, "Contacted")}>Mark contacted</Button>
                  <Button size="sm" variant="soft" onClick={() => setStatus(active, "Qualified")}>Qualified</Button>
                  <Button size="sm" variant="soft" onClick={() => setStatus(active, "Confirmed")}>Confirm</Button>
                  <Button size="sm" variant="soft" onClick={() => setStatus(active, "Completed")}>Completed</Button>
                  <Button size="sm" variant="soft" onClick={() => setStatus(active, "Closed")}>Close lead</Button>
                </div>
                {err ? <p className="text-xs text-flame">{err}</p> : null}
              </>
            ) : <p className="text-muted">Select a lead to view its timeline.</p>}
          </div>
        </DashCard>
      </div>
      <div className="mt-6 rounded-card border border-acacia bg-acacia-soft p-5">
        <p className="font-mono text-[10px] uppercase text-acacia">Closed or completed</p>
        <p className="mt-1 font-display text-3xl font-semibold">{rate}%</p>
        <p className="text-sm text-acacia">{closed} of {leads.length} requests closed or completed · {openCount} still open</p>
      </div>
    </DashLayout>
  );
}