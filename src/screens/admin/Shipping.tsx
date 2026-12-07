import { useEffect, useState } from "react";
import { Check, AlertTriangle, Plus, X } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import RouteMap from "../../components/RouteMap";
import LiveVesselTraffic from "../../components/LiveVesselTraffic";
import { Button, Chip, inputCls, selectCls, Field } from "../../components/ui";
import { SHIP_STAGES, CORRIDORS } from "../../data/site";
import { useShipments, useLeads } from "../../hooks/useDashboardData";
import { useVehicles } from "../../hooks/useVehicles";
import { subscribeAllCustomers, type CustomerProfile } from "../../services/users.service";
import { advanceShipmentStage, updateShipmentMmsi, createShipment, type Shipment } from "../../services/shipments.service";

const EMPTY_FORM = {
  vehicle: "", vessel: "", origin: CORRIDORS[0]?.origin ?? "Yokohama, Japan",
  eta: "", etaDays: 14, customer: "", customerUid: "", bl: "", leadId: "",
};

// Customer requests that can turn into a shipment.
const SHIPPABLE_REQUESTS = ["Reservation", "Purchase", "Enquiry"];

/** Long, random, unguessable shipment ID, e.g. TA-SHP-7K2M-9QXD (about 1 trillion combinations).
 *  Letters that look alike (O/0, I/1) are left out so customers can read it out over the phone. */
function newShipmentId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const c = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return "TA-SHP-" + c.slice(0, 4).join("") + "-" + c.slice(4).join("");
}

export default function Shipping() {
  const [sel, setSel] = useState(0);
  const [mmsiInput, setMmsiInput] = useState("");
  const [panel, setPanel] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const { shipments } = useShipments();
  const { vehicles } = useVehicles();
  const { leads } = useLeads();
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  useEffect(() => subscribeAllCustomers(setCustomers), []);
  const s = shipments[sel];

  const requests = leads.filter((l) => SHIPPABLE_REQUESTS.includes(l.type));

  function field<K extends keyof typeof EMPTY_FORM>(key: K) {
    return {
      value: form[key] as string | number,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [key]: key === "etaDays" ? Number(e.target.value) : e.target.value })),
    };
  }

  /** Pick a customer request: fills the customer's name and links their account when one exists. */
  function pickRequest(id: string) {
    const lead = requests.find((l) => l.id === id);
    if (!lead) {
      setForm((f) => ({ ...f, leadId: "" }));
      return;
    }
    const email = lead.email?.toLowerCase();
    const account =
      customers.find((c) => c.uid === lead.customerUid) ??
      (email ? customers.find((c) => c.email?.toLowerCase() === email) : undefined);
    setForm((f) => ({ ...f, leadId: id, customer: lead.name, customerUid: account?.uid ?? "" }));
  }

  async function handleCreate() {
    if (!form.vehicle || !form.customer) return;
    const id = newShipmentId();
    const shipment: Shipment = {
      id,
      vehicle: form.vehicle,
      vessel: form.vessel || "TBD",
      origin: form.origin,
      stage: 0,
      eta: form.eta || "TBD",
      etaDays: form.etaDays,
      customer: form.customer,
      ...(form.customerUid ? { customerUid: form.customerUid } : {}),
      bl: form.bl || "Pending",
    };
    await createShipment(shipment);
    setForm(EMPTY_FORM);
    setPanel(false);
    setSel(0);
  }

  return (
    <DashLayout
      mode="admin"
      title="Shipping & delivery"
      lead="Track every imported vehicle from origin to customer handover."
      actions={
        <Button onClick={() => setPanel(true)}>
          <Plus className="h-4 w-4" /> New shipment
        </Button>
      }
    >
      {panel && (
        <DashCard title="Book a new shipment" className="mb-6">
          <div className="grid gap-3 p-5 md:grid-cols-3">
            <Field label="Start from a customer request (optional)" className="md:col-span-3">
              <select className={selectCls} value={form.leadId} onChange={(e) => pickRequest(e.target.value)}>
                <option value="">None — choose the customer below</option>
                {requests.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.ref} · {l.name}{l.vehicle ? ` · ${l.vehicle}` : ""} · {l.status}
                  </option>
                ))}
              </select>
              {form.leadId && !form.customerUid ? (
                <p className="mt-2 font-mono text-[10px] text-gold">
                  This customer has no account yet, so the shipment will not appear in their garage until they sign up and you link it.
                </p>
              ) : null}
            </Field>
            <Field label="Vehicle" className="md:col-span-2">
              <select className={selectCls} {...field("vehicle")}>
                <option value="">Select a vehicle in stock…</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={`${v.year} ${v.make} ${v.model}`}>
                    {v.year} {v.make} {v.model} — {v.id}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Customer">
              <select
                className={selectCls}
                value={form.customerUid}
                onChange={(e) => {
                  const c = customers.find((x) => x.uid === e.target.value);
                  setForm((f) => ({ ...f, customerUid: e.target.value, customer: c ? c.name || c.email : f.customer }));
                }}
              >
                <option value="">Not a registered customer (type name below)</option>
                {customers.map((c) => <option key={c.uid} value={c.uid}>{c.name || c.email} — {c.email}</option>)}
              </select>
              <input className={inputCls + " mt-2"} placeholder="Customer name" {...field("customer")} />
            </Field>
            <Field label="Origin">
              <select className={selectCls} {...field("origin")}>
                {CORRIDORS.map((c) => <option key={c.origin} value={c.origin}>{c.origin}</option>)}
              </select>
            </Field>
            <Field label="Vessel name (if already booked)"><input className={inputCls} placeholder="e.g. MV Höegh Tracer" {...field("vessel")} /></Field>
            <Field label="Bill of Lading number"><input className={inputCls} {...field("bl")} /></Field>
            <Field label="ETA (date)"><input className={inputCls} placeholder="e.g. 14 Mar 2026" {...field("eta")} /></Field>
            <Field label="ETA (days from now)"><input type="number" className={inputCls} {...field("etaDays")} /></Field>
            <div className="md:col-span-3 flex gap-2">
              <Button onClick={handleCreate} disabled={!form.vehicle || !form.customer}>Create shipment</Button>
              <Button variant="outline" onClick={() => { setPanel(false); setForm(EMPTY_FORM); }}>
                <X className="h-4 w-4" /> Cancel
              </Button>
            </div>
          </div>
        </DashCard>
      )}

      {!s ? (
        <DashCard><div className="p-10 text-center text-muted">No active shipments yet — click "New shipment" above to book one.</div></DashCard>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <DashCard title="Active shipments">
            <div className="divide-y divide-border-soft">
              {shipments.map((x, i) => (
                <button
                  key={x.id}
                  onClick={() => { setSel(i); setMmsiInput(""); }}
                  className={"w-full p-4 text-left hover:bg-paper-deep " + (i === sel ? "bg-paper-deep" : "")}
                >
                  <div className="flex justify-between">
                    <span className="font-mono text-[10px] text-flame">{x.id}</span>
                    <Chip tint="bg-sky-soft" text="text-sky">{SHIP_STAGES[x.stage]}</Chip>
                  </div>
                  <p className="mt-2 text-[13px] font-medium">{x.vehicle}</p>
                  <p className="font-mono text-[10px] text-muted">{x.customer} · ETA {x.eta}</p>
                </button>
              ))}
            </div>
          </DashCard>

          <div className="space-y-6">
            <RouteMap origin={s.origin} vessel={s.vessel} stage={s.stage} eta={s.eta} />
            {s.stage >= 1 && s.stage < 3 ? (
              <LiveVesselTraffic origin={s.origin} mmsi={s.mmsi} vesselName={s.mmsi ? s.vessel : undefined} />
            ) : null}

            <div className="grid gap-6 md:grid-cols-2">
              <DashCard title="Shipment milestones">
                <div className="space-y-3 p-5">
                  {SHIP_STAGES.map((x, i) => (
                    <div key={x} className="flex items-center gap-3">
                      <span className={"flex h-7 w-7 items-center justify-center rounded-pill " + (i <= s.stage ? "bg-acacia text-white" : "bg-paper-deep text-muted")}>
                        {i <= s.stage ? <Check className="h-4 w-4" /> : i + 1}
                      </span>
                      <span className="flex-1 text-sm">{x}</span>
                      <Button size="sm" variant="soft" onClick={() => advanceShipmentStage(s.id, i)}>Update</Button>
                    </div>
                  ))}
                </div>
              </DashCard>

              <DashCard title="Documents & port costs">
                <div className="space-y-4 p-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-muted">Bill of Lading</p>
                    <p className="mt-1 font-mono text-sm">{s.bl}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase text-muted">KPA free days</p>
                    <p className="mt-1 font-display text-2xl font-semibold text-acacia">{Math.max(0, 4 - s.stage)} days</p>
                  </div>
                  {s.stage >= 3 && (
                    <div className="flex gap-2 rounded-md bg-flame-soft p-3 text-sm text-flame">
                      <AlertTriangle className="h-4 w-4" /> Demurrage may apply after free days.
                    </div>
                  )}
                  <div className="border-t border-border-soft pt-4">
                    <Field label="Real vessel MMSI (from the Bill of Lading, once known)">
                      <div className="flex gap-2">
                        <input
                          value={mmsiInput}
                          onChange={(e) => setMmsiInput(e.target.value)}
                          placeholder={s.mmsi || "e.g. 258628000"}
                          className={inputCls}
                        />
                        <Button
                          size="sm"
                          onClick={async () => {
                            if (mmsiInput.trim()) {
                              await updateShipmentMmsi(s.id, mmsiInput.trim());
                              setMmsiInput("");
                            }
                          }}
                        >
                          Save
                        </Button>
                      </div>
                    </Field>
                    {s.mmsi ? (
                      <p className="mt-2 font-mono text-[10px] text-acacia">Tracking the confirmed real vessel (MMSI {s.mmsi}) above.</p>
                    ) : (
                      <p className="mt-2 font-mono text-[10px] text-muted">No confirmed MMSI yet — the map above shows a real, representative vessel for this corridor until one is entered.</p>
                    )}
                  </div>
                </div>
              </DashCard>
            </div>

            <DashCard title="Shipment status board">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead className="border-b border-border font-mono text-[10px] uppercase text-muted">
                    <tr><th className="px-5 py-3">Vehicle</th><th>Customer</th><th>Origin</th><th>Vessel</th><th>ETA</th><th>Stage</th></tr>
                  </thead>
                  <tbody>
                    {shipments.map((x) => (
                      <tr key={x.id} className="border-b border-border-soft">
                        <td className="px-5 py-3 font-medium">{x.vehicle}</td>
                        <td>{x.customer}</td>
                        <td>{x.origin}</td>
                        <td>{x.vessel}</td>
                        <td className="font-mono">{x.eta}</td>
                        <td>{SHIP_STAGES[x.stage]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DashCard>
          </div>
        </div>
      )}
    </DashLayout>
  );
}