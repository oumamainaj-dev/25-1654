import { useState } from "react";
import { Check, MessageCircle, Phone } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls, selectCls } from "../../components/ui";
import { BRAND, SERVICES, SHOWROOMS } from "../../data/site";
import { useAuth } from "../../context/AuthContext";
import { useMyLeads, useMyProfile } from "../../hooks/useDashboardData";
import { createLead, customerUpdateLead } from "../../services/leads.service";
import { fmtDate } from "../../lib/time";
import { confirmAction } from "../../lib/confirm";

const OPEN = ["New", "Contacted", "Qualified", "Confirmed", "Reschedule requested"];

export default function Service() {
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const { leads } = useMyLeads(user?.uid);
  const services = leads.filter((l) => l.type === "Service");
  const parts = leads.filter((l) => l.type === "Parts order");
  const upcoming = services.filter((l) => OPEN.includes(l.status));
  const history = services.filter((l) => !OPEN.includes(l.status));
  const next = upcoming[0];

  const [type, setType] = useState(SERVICES[0].name);
  const [branch, setBranch] = useState(SHOWROOMS[0].city);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [doneRef, setDoneRef] = useState("");
  const [error, setError] = useState("");
  const [resched, setResched] = useState(false);
  const [newWhen, setNewWhen] = useState("");

  const today = new Date().toISOString().slice(0, 10);

  async function book() {
    if (!user || !date) { setError("Pick a date for the booking."); return; }
    setBusy(true);
    setError("");
    try {
      const ref = await createLead({
        name: profile?.name || user.email || "Customer",
        email: user.email ?? "",
        phone: profile?.phone ?? "",
        type: "Service",
        vehicle: type,
        when: `${date}${time ? " " + time : ""} · ${branch}`,
        message: notes.trim() || undefined,
        customerUid: user.uid,
      });
      setDoneRef(ref);
      setNotes("");
    } catch {
      setError("Could not place the booking. Please try again or call the workshop.");
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    if (!next || !(await confirmAction("Cancel this service booking?", { confirmLabel: "Cancel booking" }))) return;
    try { await customerUpdateLead(next.id, { status: "Cancelled" }, "Cancelled by customer"); } catch { setError("Could not cancel. Please call the workshop."); }
  }
  async function reschedule() {
    if (!next || !newWhen.trim()) return;
    try {
      await customerUpdateLead(next.id, { when: newWhen.trim(), status: "Reschedule requested" }, `Customer asked to reschedule to ${newWhen.trim()}`);
      setResched(false);
      setNewWhen("");
    } catch { setError("Could not send the request. Please call the workshop."); }
  }

  return (
    <DashLayout mode="account" title="Service & parts" lead="Book workshop visits and follow your parts orders.">
      <div className="space-y-6">
        <DashCard title="Next service booking" action={next ? <Chip tint="bg-gold-soft" text="text-gold">{next.status}</Chip> : undefined}>
          {next ? (
            <div className="grid gap-4 p-5 sm:grid-cols-4">
              <p><span className="font-mono text-[10px] text-muted">REFERENCE</span><br /><strong>{next.ref}</strong></p>
              <p><span className="font-mono text-[10px] text-muted">SERVICE</span><br /><strong>{next.vehicle}</strong></p>
              <p><span className="font-mono text-[10px] text-muted">WHEN / WHERE</span><br /><strong>{next.when}</strong></p>
              <div>
                {resched ? (
                  <div className="space-y-2">
                    <input value={newWhen} onChange={(e) => setNewWhen(e.target.value)} placeholder="New date / time" className={inputCls} />
                    <div className="flex gap-2"><Button size="sm" disabled={!newWhen.trim()} onClick={reschedule}>Send</Button><Button size="sm" variant="outline" onClick={() => setResched(false)}>Back</Button></div>
                  </div>
                ) : (
                  <><Button variant="outline" size="sm" onClick={() => setResched(true)}>Reschedule</Button> <button type="button" onClick={cancel} className="ml-2 font-mono text-[10px] text-flame">Cancel</button></>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 text-sm text-muted">No upcoming service bookings. Book one using the form below.</div>
          )}
        </DashCard>

        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <DashCard title="Service history">
            {history.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-paper-deep font-mono text-[10px] text-muted"><tr>{["Date", "Reference", "Service", "Status"].map((x) => <th key={x} className="px-4 py-3">{x}</th>)}</tr></thead>
                  <tbody>
                    {history.map((l) => (
                      <tr key={l.id} className="border-t border-border-soft">
                        <td className="px-4 py-3">{fmtDate(l.createdAt)}</td>
                        <td className="px-4 py-3 font-mono">{l.ref}</td>
                        <td className="px-4 py-3">{l.vehicle}</td>
                        <td className="px-4 py-3">{l.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-muted">Your completed and cancelled workshop visits will be listed here.</div>
            )}
          </DashCard>

          <DashCard title="Book a new service">
            {doneRef ? (
              <div className="p-6 text-center">
                <Check className="mx-auto h-8 w-8 text-acacia" />
                <p className="mt-3 font-display text-xl font-semibold">Booking request received</p>
                <p className="mt-1 font-mono text-[11px] text-muted">{doneRef} · the workshop will confirm the slot</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => setDoneRef("")}>Book another</Button>
              </div>
            ) : (
              <div className="space-y-3 p-5">
                <Field label="Service type"><select value={type} onChange={(e) => setType(e.target.value)} className={selectCls}>{SERVICES.map((s) => <option key={s.name}>{s.name}</option>)}</select></Field>
                <Field label="Branch"><select value={branch} onChange={(e) => setBranch(e.target.value)} className={selectCls}>{SHOWROOMS.map((s) => <option key={s.city}>{s.city}</option>)}</select></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Date"><input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></Field>
                  <Field label="Time"><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputCls} /></Field>
                </div>
                <Field label="Notes"><input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Vehicle, registration, anything we should know?" className={inputCls} /></Field>
                {error ? <p className="text-xs text-flame">{error}</p> : null}
                <Button onClick={book} disabled={busy} className="w-full">{busy ? "Sending…" : "Confirm booking"}</Button>
              </div>
            )}
          </DashCard>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <DashCard title="Spare-parts orders">
            {parts.length ? (
              <div className="divide-y divide-border-soft">
                {parts.map((p) => (
                  <div key={p.id} className="p-5">
                    <div className="flex justify-between gap-3">
                      <div><p className="font-mono text-[10px] text-muted">{p.ref}</p><p className="mt-1 text-sm font-medium">{p.vehicle}</p></div>
                      <Chip tint="bg-sky-soft" text="text-sky">{p.status}</Chip>
                    </div>
                    {p.message ? <p className="mt-2 text-xs text-muted">{p.message}</p> : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-muted">No parts orders yet. <a href="/services" className="text-flame underline">Browse parts</a></div>
            )}
          </DashCard>

          <DashCard title="Talk to the workshop">
            <div className="space-y-4 p-5 text-sm">
              <p className="text-muted">For urgent breakdowns or questions about a booking, reach the team directly.</p>
              <Button href={`tel:${BRAND.phone.replace(/\s/g, "")}`} variant="outline" size="sm"><Phone className="h-4 w-4" />{BRAND.phone}</Button>{" "}
              <Button href={`https://wa.me/${BRAND.whatsapp.replace(/\D/g, "")}`} variant="outline" size="sm"><MessageCircle className="h-4 w-4" />WhatsApp</Button>
            </div>
          </DashCard>
        </div>
      </div>
    </DashLayout>
  );
}