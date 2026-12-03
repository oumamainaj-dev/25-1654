import { useEffect, useState } from "react";
import { Send, Download, Bell, Plus, Check } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls, selectCls } from "../../components/ui";
import { BRAND } from "../../data/site";
import { kes } from "../../data/vehicles";
import { useInvoices } from "../../hooks/useDashboardData";
import { createInvoice, updateInvoiceStatus, type Invoice } from "../../services/invoices.service";
import { createNotification } from "../../services/notifications.service";
import { subscribeAllCustomers, type CustomerProfile } from "../../services/users.service";
import { logAudit } from "../../services/audit.service";
import { printInvoice } from "../../lib/invoicePrint";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (n: number) => iso(new Date(Date.now() + n * 86400000));
const EMPTY = { customerUid: "", customer: "", item: "", amount: "", due: addDays(14) };

export default function Invoices() {
  const [tab, setTab] = useState("All");
  const [selId, setSelId] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [msg, setMsg] = useState("");
  const { invoices } = useInvoices();
  useEffect(() => subscribeAllCustomers(setCustomers), []);

  const today = iso(new Date());
  // An invoice is effectively overdue once it is Sent and past its due date, even if nobody flagged it yet.
  const effective = (i: Invoice): Invoice["status"] => (i.status === "Sent" && Date.parse(i.due) < Date.now() - 86400000 ? "Overdue" : i.status);
  const rows = invoices.filter((x) => tab === "All" || effective(x) === tab);
  const inv = rows.find((x) => x.id === selId) ?? rows[0];

  const outstanding = invoices.filter((i) => ["Sent", "Overdue"].includes(effective(i))).reduce((a, i) => a + i.amount, 0);
  const overdue = invoices.filter((i) => effective(i) === "Overdue").reduce((a, i) => a + i.amount, 0);
  const paid = invoices.filter((i) => i.status === "Paid").reduce((a, i) => a + i.amount, 0);

  async function notify(i: Invoice, title: string, detail: string) {
    if (!i.customerUid) return;
    try { await createNotification({ audience: "customer", recipientUid: i.customerUid, kind: "invoice", title, detail }); } catch { /* ignore */ }
  }

  async function create() {
    const amount = Number(form.amount);
    if (!form.customer.trim() || !form.item.trim() || !amount) { setMsg("Customer, item and amount are required."); return; }
    const no = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    try {
      await createInvoice({
        no, customer: form.customer.trim(), ...(form.customerUid ? { customerUid: form.customerUid } : {}),
        item: form.item.trim(), amount, date: today, due: form.due, status: "Draft",
      });
      logAudit(`Created invoice ${no}`);
      setForm({ ...EMPTY, due: addDays(14) });
      setPanel(false);
      setMsg(`Invoice ${no} saved as Draft.`);
    } catch { setMsg("Could not create the invoice."); }
  }

  async function setStatus(i: Invoice, status: Invoice["status"]) {
    try {
      await updateInvoiceStatus(i.id, status);
      logAudit(`Invoice ${i.no} → ${status}`);
      if (status === "Sent") await notify(i, `Invoice ${i.no} issued`, `${kes(i.amount)} due ${i.due}. Pay via M-Pesa Paybill 400 200.`);
      setMsg(status === "Sent" ? `Invoice ${i.no} sent${i.customerUid ? " — the customer has been notified." : " (no linked account to notify; share the PDF)."}` : `Invoice ${i.no} marked ${status}.`);
    } catch { setMsg("Could not update the invoice."); }
  }

  async function remind(i: Invoice) {
    if (!i.customerUid) { setMsg("This invoice isn't linked to a customer account, so no in-app reminder can be sent. Download the PDF instead."); return; }
    await notify(i, `Reminder: invoice ${i.no}`, `${kes(i.amount)} was due ${i.due}. Pay via M-Pesa Paybill 400 200.`);
    setMsg(`Reminder sent to ${i.customer}.`);
  }

  return (
    <DashLayout mode="admin" title="Invoices" lead="Issue, collect and reconcile customer invoices across every branch." actions={<Button onClick={() => setPanel(!panel)}><Plus className="h-4 w-4" />New invoice</Button>}>
      {panel ? (
        <DashCard title="New invoice" className="mb-6">
          <div className="grid gap-3 p-5 md:grid-cols-3">
            <Field label="Registered customer (optional)">
              <select value={form.customerUid} onChange={(e) => { const c = customers.find((x) => x.uid === e.target.value); setForm({ ...form, customerUid: e.target.value, customer: c ? c.name || c.email : form.customer }); }} className={selectCls}>
                <option value="">Not linked — type a name</option>
                {customers.map((c) => <option key={c.uid} value={c.uid}>{c.name || c.email}</option>)}
              </select>
            </Field>
            <Field label="Customer name"><input value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className={inputCls} /></Field>
            <Field label="Item"><input value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} className={inputCls} placeholder="e.g. Toyota Harrier — deposit" /></Field>
            <Field label="Amount (KES, VAT included)"><input type="number" min={0} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputCls} /></Field>
            <Field label="Due date"><input type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} className={inputCls} /></Field>
            <div className="flex items-end gap-2"><Button onClick={create}>Save as draft</Button><Button variant="outline" onClick={() => setPanel(false)}>Cancel</Button></div>
          </div>
        </DashCard>
      ) : null}
      {msg ? <p className="mb-4 rounded-md bg-paper-deep p-3 text-sm text-ink-soft">{msg}</p> : null}

      <div className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-card border border-border bg-card">
        <div className="p-4"><p className="font-mono text-[10px] uppercase text-muted">Outstanding</p><p className="font-display text-xl font-semibold">{kes(outstanding)}</p></div>
        <div className="p-4"><p className="font-mono text-[10px] uppercase text-muted">Overdue</p><p className="font-display text-xl font-semibold text-flame">{kes(overdue)}</p></div>
        <div className="p-4"><p className="font-mono text-[10px] uppercase text-muted">Collected (paid)</p><p className="font-display text-xl font-semibold text-acacia">{kes(paid)}</p></div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {["All", "Draft", "Sent", "Paid", "Overdue"].map((x) => (
          <Button key={x} size="sm" variant={tab === x ? "ink" : "soft"} onClick={() => { setTab(x); setSelId(null); }}>
            {x} <span className="font-mono text-[10px]">{x === "All" ? invoices.length : invoices.filter((i) => effective(i) === x).length}</span>
          </Button>
        ))}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <DashCard>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Number</th><th>Customer</th><th>Item</th><th className="text-right">Amount</th><th>Due</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((x) => (
                  <tr key={x.id} onClick={() => setSelId(x.id)} className={"cursor-pointer border-b border-border-soft hover:bg-paper-deep " + (inv?.id === x.id ? "bg-paper-deep" : "")}>
                    <td className="px-5 py-3 font-mono text-flame">{x.no}</td><td>{x.customer}</td><td>{x.item}</td>
                    <td className="text-right font-mono">{kes(x.amount)}</td><td className="font-mono text-[10px]">{x.due}</td>
                    <td><Chip tint={x.status === "Paid" ? "bg-acacia-soft" : effective(x) === "Overdue" ? "bg-flame-soft" : "bg-gold-soft"} text={x.status === "Paid" ? "text-acacia" : effective(x) === "Overdue" ? "text-flame" : "text-gold"}>{effective(x)}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <div className="p-8 text-center text-sm text-muted">No invoices here yet. Use “New invoice”.</div>}
          </div>
        </DashCard>

        {inv && (
          <DashCard title="Invoice preview">
            <div className="space-y-5 p-5">
              <div className="flex justify-between"><div><p className="font-display text-xl font-semibold">Tesco<span className="text-flame">Auto</span></p><p className="font-mono text-[10px] text-muted">{BRAND.address}</p></div><p className="font-mono text-[11px]">{inv.no}</p></div>
              <div><p className="font-mono text-[10px] uppercase text-muted">Bill to</p><p className="font-medium">{inv.customer}</p>{inv.customerUid ? null : <p className="font-mono text-[10px] text-muted">Not linked to a customer account</p>}</div>
              <div className="border-y border-border py-3"><div className="flex justify-between"><span>{inv.item}</span><span className="font-mono">{kes(inv.amount)}</span></div><div className="mt-2 flex justify-between text-sm text-muted"><span>VAT (16%) included</span><span className="font-mono">{kes(Math.round((inv.amount * 16) / 116))}</span></div></div>
              <div className="flex justify-between font-display text-xl font-semibold"><span>Total</span><span>{kes(inv.amount)}</span></div>
              <div className="rounded-md bg-acacia-soft p-3 font-mono text-[10px] text-acacia">Pay via M-Pesa Paybill 400 200 · Account {inv.no}</div>
              <div className="flex flex-wrap gap-2">
                {inv.status === "Draft" ? <Button size="sm" onClick={() => setStatus(inv, "Sent")}><Send className="h-4 w-4" />Send</Button> : null}
                {inv.status !== "Paid" ? <Button size="sm" variant="soft" onClick={() => setStatus(inv, "Paid")}><Check className="h-4 w-4" />Mark paid</Button> : null}
                <Button size="sm" variant="soft" onClick={() => { if (!printInvoice(inv)) setMsg("Pop-up blocked — allow pop-ups to download the PDF."); }}><Download className="h-4 w-4" />Download PDF</Button>
                {inv.status !== "Paid" && inv.status !== "Draft" ? <Button size="sm" variant="soft" onClick={() => remind(inv)}><Bell className="h-4 w-4" />Remind</Button> : null}
              </div>
            </div>
          </DashCard>
        )}
      </div>
    </DashLayout>
  );
}