import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import DashLayout, { DashCard, Metric } from "../../components/DashLayout";
import { Chip, Button } from "../../components/ui";
import { kes, kesShort } from "../../data/vehicles";
import { useVehicles } from "../../hooks/useVehicles";
import { useLeads, useAdminNotifications, useShipments, useInvoices } from "../../hooks/useDashboardData";
import { timeAgo, toMs } from "../../lib/time";

const PERIODS = { Weekly: 7, Monthly: 30, Yearly: 365 } as const;
const DONE = ["Closed", "Completed", "Cancelled", "Declined"];
const KLASS_COLOUR: Record<string, string> = { "Budget-Friendly": "#1b5fa8", "Mid-Range": "#dc3a15", Premium: "#2f7d4f" };

const millis = (v: unknown): number => toMs(v, Date.now());

export default function Overview() {
  const [period, setPeriod] = useState<keyof typeof PERIODS>("Monthly");
  const { vehicles } = useVehicles();
  const { leads } = useLeads();
  const { shipments } = useShipments();
  const { invoices } = useInvoices();
  const notifications = useAdminNotifications();

  const inWindow = useMemo(() => {
    const since = Date.now() - PERIODS[period] * 86400000;
    return leads.filter((l) => millis(l.createdAt) >= since);
  }, [leads, period]);

  const byType = useMemo(() => {
    const m = new Map<string, number>();
    inWindow.forEach((l) => m.set(l.type, (m.get(l.type) ?? 0) + 1));
    return Array.from(m, ([type, count]) => ({ type, count }));
  }, [inWindow]);

  const mix = useMemo(() => {
    const m = new Map<string, number>();
    vehicles.forEach((v) => m.set(v.klass, (m.get(v.klass) ?? 0) + 1));
    return Array.from(m, ([name, value]) => ({ name, value, colour: KLASS_COLOUR[name] ?? "#888" }));
  }, [vehicles]);

  const openLeads = leads.filter((l) => !DONE.includes(l.status)).length;
  const newLeads = leads.filter((l) => l.status === "New").length;
  const atSea = shipments.filter((s) => s.stage >= 1 && s.stage <= 2).length;
  const outstanding = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").reduce((a, i) => a + i.amount, 0);
  const available = vehicles.filter((v) => v.status === "Available").length;
  const stockValue = vehicles.filter((v) => v.status !== "Reserved").reduce((a, v) => a + v.price, 0);

  return (
    <DashLayout
      mode="admin"
      title="Dealer overview"
      lead="The pulse of stock, enquiries and fulfilment across Tesco Auto — all live from your database."
      actions={<div className="flex gap-2">{(Object.keys(PERIODS) as (keyof typeof PERIODS)[]).map((x) => <Button key={x} size="sm" variant={period === x ? "ink" : "soft"} onClick={() => setPeriod(x)}>{x}</Button>)}</div>}
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-card border border-border bg-card md:grid-cols-5 md:divide-y-0">
        <Metric label="Vehicles listed" value={String(vehicles.length)} delta={`${available} available`} tone="text-flame" />
        <Metric label="Stock value" value={kesShort(stockValue)} delta="excl. reserved" />
        <Metric label="Open leads" value={String(openLeads)} delta={`${newLeads} new, untouched`} tone="text-sky" />
        <Metric label="Cars at sea" value={String(atSea)} delta={`${shipments.length} shipments total`} />
        <Metric label="Invoices outstanding" value={kesShort(outstanding)} delta={`${invoices.filter((i) => i.status === "Overdue").length} overdue`} tone="text-acacia" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <DashCard title={`Requests received · last ${PERIODS[period]} days`}>
          <div className="h-72 p-4">
            {byType.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byType}><XAxis dataKey="type" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} tick={{ fontSize: 10 }} /><Tooltip /><Bar dataKey="count" name="Requests" fill="#1b5fa8" radius={[3, 3, 0, 0]} /></BarChart>
              </ResponsiveContainer>
            ) : <p className="flex h-full items-center justify-center text-sm text-muted">No requests in this period yet.</p>}
          </div>
          <p className="px-5 pb-4 font-mono text-[10px] text-muted">{inWindow.length} requests by type</p>
        </DashCard>
        <DashCard title="Stock mix by class">
          <div className="h-72">
            {mix.length ? (
              <ResponsiveContainer><PieChart><Pie data={mix} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88}>{mix.map((x) => <Cell key={x.name} fill={x.colour} />)}</Pie><Legend wrapperStyle={{ fontSize: 11 }} /><Tooltip /></PieChart></ResponsiveContainer>
            ) : <p className="flex h-full items-center justify-center text-sm text-muted">No vehicles listed yet.</p>}
          </div>
        </DashCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <DashCard title="Stock snapshot">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Vehicle</th><th className="px-3 py-3">Origin</th><th className="px-3 py-3">Status</th><th className="px-5 py-3 text-right">Price</th></tr></thead>
              <tbody>
                {vehicles.slice(0, 8).map((v) => (
                  <tr key={v.id} className="border-b border-border-soft hover:bg-paper-deep">
                    <td className="px-5 py-3 font-medium">{v.year} {v.make} {v.model}</td>
                    <td className="px-3 py-3">{v.origin}</td>
                    <td className="px-3 py-3">{v.status}</td>
                    <td className="px-5 py-3 text-right font-mono">{kes(v.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashCard>
        <DashCard title="Latest requests">
          <div className="divide-y divide-border-soft">
            {leads.slice(0, 5).map((l) => (
              <div key={l.id} className="px-5 py-3">
                <div className="flex justify-between gap-3"><p className="text-[13px] font-medium">{l.name}</p><Chip tint="bg-sky-soft" text="text-sky">{l.type}</Chip></div>
                <p className="mt-1 font-mono text-[10px] text-muted">{l.when} · {l.vehicle}</p>
              </div>
            ))}
            {!leads.length && <p className="p-5 text-sm text-muted">No requests yet.</p>}
          </div>
        </DashCard>
      </div>

      <DashCard title="Recent activity" className="mt-6">
        <div className="grid gap-3 p-5 md:grid-cols-2">
          {notifications.map((n) => (
            <div key={n.id} className="flex gap-3"><span className="mt-1.5 h-2 w-2 rounded-pill bg-flame" /><div><p className="text-[13px] font-medium">{n.title}</p><p className="font-mono text-[10px] text-muted">{n.detail} · {timeAgo(n.createdAt)}</p></div></div>
          ))}
          {!notifications.length && <p className="text-sm text-muted">Nothing yet.</p>}
        </div>
      </DashCard>
    </DashLayout>
  );
}