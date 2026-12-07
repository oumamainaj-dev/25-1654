import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Shield, Upload } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls, selectCls } from "../../components/ui";
import { INSURERS, LENDERS } from "../../data/site";
import { premiumRange, type CoverType } from "../../lib/insurance";
import { kes } from "../../data/vehicles";
import { useAuth } from "../../context/AuthContext";
import { useMyLeads, useMyProfile } from "../../hooks/useDashboardData";
import { createLead } from "../../services/leads.service";
import { uploadCustomerDocument } from "../../services/storage.service";
import { setDocument } from "../../services/users.service";

const DOCS = [
  { key: "national-id", label: "National ID" },
  { key: "kra-pin", label: "KRA PIN certificate" },
  { key: "payslips", label: "Payslips" },
  { key: "bank-statements", label: "Bank statements" },
];

export default function Finance() {
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const { leads } = useMyLeads(user?.uid);
  const application = leads.find((l) => l.type === "Financing" && l.status !== "Cancelled");

  const [lender, setLender] = useState(LENDERS[0].name);
  const [deposit, setDeposit] = useState(20);
  const [months, setMonths] = useState(48);
  const [price, setPrice] = useState(application?.amount ?? 5000000);
  const [cover, setCover] = useState<CoverType>("Comprehensive");
  useEffect(() => { if (application?.amount) setPrice(application.amount); }, [application?.id, application?.amount]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [requested, setRequested] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingKey = useRef<string>("");

  const L = LENDERS.find((x) => x.name === lender) ?? LENDERS[0];
  const term = Math.min(months, L.maxTerm);
  const dep = Math.max(deposit, L.deposit);
  const principal = Math.round(price * (1 - dep / 100));
  const r = L.rate / 100 / 12;
  const emi = useMemo(() => {
    if (principal <= 0) return 0;
    const m = Math.pow(1 + r, term);
    return Math.round((principal * r * m) / (m - 1));
  }, [principal, r, term]);

  // Real amortisation: interest is charged on the running balance.
  const schedule = useMemo(() => {
    let bal = principal;
    return Array.from({ length: Math.min(6, term) }, (_, i) => {
      const interest = Math.round(bal * r);
      const princ = emi - interest;
      const open = bal;
      bal = Math.max(0, bal - princ);
      return { n: i + 1, open, interest, princ, close: bal };
    });
  }, [principal, r, emi, term]);

  const docs = profile?.documents ?? {};
  const outstanding = DOCS.filter((d) => !docs[d.key]).length;

  function pick(key: string) {
    pendingKey.current = key;
    fileRef.current?.click();
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;
    const key = pendingKey.current;
    const doc = DOCS.find((d) => d.key === key);
    if (!doc) return;
    setUploading(key);
    setMsg("");
    try {
      const up = await uploadCustomerDocument(user.uid, doc.label, file);
      await setDocument(user.uid, key, { name: up.name, url: up.url });
      setMsg(`${doc.label} uploaded.`);
    } catch {
      setMsg("Could not upload that document. Please try again, or bring it to the branch or email it instead.");
    } finally {
      setUploading(null);
    }
  }

  async function request(kind: "quote" | "certificate", label: string) {
    if (!user) return;
    const id = kind + label;
    try {
      await createLead({
        name: profile?.name || user.email || "Customer",
        email: user.email ?? "",
        phone: profile?.phone ?? "",
        type: "Enquiry",
        vehicle: kind === "quote" ? `[Insurance] ${label} quote` : "[Insurance] Certificate copy requested",
        when: "ASAP",
        message: kind === "quote" ? `Customer asked ${label} for a ${cover} quote on a ${kes(price)} vehicle. Indicative range ${kes(premiumRange(price, cover).low)}–${kes(premiumRange(price, cover).high)} a year.` : "Customer asked for a copy of their insurance certificate.",
        customerUid: user.uid,
      });
      setRequested((s) => new Set(s).add(id));
    } catch {
      setMsg("Could not send that request. Please try again.");
    }
  }

  return (
    <DashLayout mode="account" title="Finance & insurance" lead="Your application, repayment options and cover in one place.">
      <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={onFile} />
      <div className="space-y-6">
        <DashCard title={application ? "Your finance application" : "Finance application"} action={application ? <Chip tint="bg-gold-soft" text="text-gold">{application.status}</Chip> : undefined}>
          {application ? (
            <div className="grid gap-4 p-5 sm:grid-cols-4">
              <p><span className="font-mono text-[10px] text-muted">REFERENCE</span><br /><strong>{application.ref}</strong></p>
              <p><span className="font-mono text-[10px] text-muted">VEHICLE</span><br /><strong>{application.vehicle || "—"}</strong></p>
              <p><span className="font-mono text-[10px] text-muted">AMOUNT</span><br /><strong>{application.amount ? kes(application.amount) : "—"}</strong></p>
              <p><span className="font-mono text-[10px] text-muted">DOCUMENTS</span><br /><strong className={outstanding ? "text-gold" : "text-acacia"}>{outstanding ? `${outstanding} of ${DOCS.length} outstanding` : "All received"}</strong></p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm text-muted">
              <span>You have no finance application yet. Start one and its progress appears here.</span>
              <Button to="/financing" variant="outline" size="sm">Apply for finance</Button>
            </div>
          )}
          <div className="flex flex-wrap gap-3 border-t border-border-soft p-5">
            {DOCS.map((d) => {
              const got = docs[d.key];
              return (
                <div key={d.key} className="flex items-center gap-2 rounded-md bg-paper-deep px-3 py-2 text-xs">
                  <Check className={"h-3.5 w-3.5 " + (got ? "text-acacia" : "text-faint")} />
                  {d.label}
                  {got ? <a href={got.url} target="_blank" rel="noopener noreferrer" className="font-mono text-[10px] text-sky underline">view</a> : <span className="font-mono text-[10px] text-muted">missing</span>}
                  <button type="button" disabled={uploading === d.key} onClick={() => pick(d.key)} className="ml-1 inline-flex items-center gap-1 font-mono text-[10px] text-flame disabled:opacity-50">
                    <Upload className="h-3 w-3" />{uploading === d.key ? "Uploading…" : got ? "Replace" : "Upload"}
                  </button>
                </div>
              );
            })}
          </div>
          {msg ? <p className="px-5 pb-4 font-mono text-[11px] text-muted">{msg}</p> : null}
        </DashCard>

        <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
          <DashCard title="Loan calculator">
            <div className="space-y-4 p-5">
              <Field label="Vehicle price (KES)"><input type="number" min={0} step={50000} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} className={inputCls} /></Field>
              <Field label="Lender"><select value={lender} onChange={(e) => setLender(e.target.value)} className={selectCls}>{LENDERS.map((x) => <option key={x.name}>{x.name}</option>)}</select></Field>
              <Field label={"Deposit " + dep + "%"}><input type="range" min={L.deposit} max="60" step="5" value={dep} onChange={(e) => setDeposit(+e.target.value)} className="w-full accent-sky" /></Field>
              <div className="flex gap-2">
                {[24, 36, 48, 60].map((m) => (
                  <button key={m} disabled={m > L.maxTerm} onClick={() => setMonths(m)} className={"flex-1 rounded-md border py-2 font-mono text-[11px] disabled:opacity-40 " + (m === term ? "border-ink bg-ink text-paper" : "border-border")}>{m}m</button>
                ))}
              </div>
              <div className="rounded-md bg-sky-soft p-4">
                <p className="font-mono text-[10px] uppercase text-sky">Monthly instalment</p>
                <p className="mt-1 font-display text-3xl font-semibold">{kes(emi)}</p>
                <p className="mt-2 font-mono text-[10px] text-sky">Interest {kes(emi * term - principal)} · Total payable {kes(emi * term)}</p>
                <p className="mt-1 font-mono text-[10px] text-sky">Indicative at {L.rate}% p.a. — the lender confirms the final rate.</p>
              </div>
            </div>
          </DashCard>
          <DashCard title="Repayment schedule (first months)">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-paper-deep font-mono text-[10px] text-muted"><tr>{["Month", "Opening", "Instalment", "Interest", "Principal", "Closing"].map((x) => <th key={x} className="px-3 py-3 text-right">{x}</th>)}</tr></thead>
                <tbody>
                  {schedule.map((s) => (
                    <tr key={s.n} className="border-t border-border-soft">
                      <td className="px-3 py-3 text-right">{s.n}</td>
                      <td className="px-3 py-3 text-right font-mono">{kes(s.open)}</td>
                      <td className="px-3 py-3 text-right font-mono">{kes(emi)}</td>
                      <td className="px-3 py-3 text-right font-mono">{kes(s.interest)}</td>
                      <td className="px-3 py-3 text-right font-mono">{kes(s.princ)}</td>
                      <td className="px-3 py-3 text-right font-mono">{kes(s.close)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DashCard>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold">Insurance quotes</h2>
          <p className="mt-1 text-xs text-muted">A market range for the vehicle price above, levies included. Choose an insurer and we request a firm quote from them; their underwriting decides the final premium.</p>
          <div className="mt-3 flex flex-wrap items-end gap-4 rounded-card border border-border bg-card p-5">
            <Field label="Cover type">
              <select value={cover} onChange={(e) => setCover(e.target.value as CoverType)} className={selectCls}>
                <option>Comprehensive</option>
                <option>Third-party only</option>
              </select>
            </Field>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Indicative annual premium</p>
              <p className="mt-1 font-display text-xl font-semibold text-flame">{kes(premiumRange(price, cover).low)} – {kes(premiumRange(price, cover).high)}</p>
            </div>
          </div>
          <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {INSURERS.map((i) => {
              const done = requested.has("quote" + i.name);
              return (
                <div key={i.name} className="rounded-card border border-border bg-card p-5">
                  <Chip tint={i.tint} text={i.text}>Insurer</Chip>
                  <p className="mt-3 font-display text-lg font-semibold">{i.name}</p>
                  <p className="mt-2 text-xs text-muted">Rate set by the insurer after underwriting.</p>
                  <Button variant="outline" size="sm" className="mt-4 w-full" disabled={done} onClick={() => request("quote", i.name)}>{done ? "Request sent" : "Request a quote"}</Button>
                </div>
              );
            })}
          </div>
        </div>

        <DashCard title="Insurance certificate" action={<Button variant="outline" size="sm" disabled={requested.has("certificateCertificate")} onClick={() => request("certificate", "Certificate")}><Shield className="h-3.5 w-3.5" />{requested.has("certificateCertificate") ? "Request sent" : "Request a copy"}</Button>}>
          <div className="p-5 text-sm text-muted">Already insured through Tesco Auto? Request a copy of your certificate and our insurance desk will send it to the email on your profile.</div>
        </DashCard>
      </div>
    </DashLayout>
  );
}