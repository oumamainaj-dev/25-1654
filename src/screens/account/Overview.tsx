import { ArrowRight, Bell } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Eyebrow, Photo } from "../../components/ui";
import VehicleCard from "../../components/VehicleCard";
import { realPhoto, kes } from "../../data/vehicles";
import { SHIP_STAGES } from "../../data/site";
import { useVehicles } from "../../hooks/useVehicles";
import { useAlerts, useMyInvoices, useMyLeads, useMyNotifications, useMyProfile, useMyShipments } from "../../hooks/useDashboardData";
import { useAuth } from "../../context/AuthContext";
import { timeAgo } from "../../lib/time";
import { Link } from "react-router-dom";

const DONE = ["Closed", "Completed", "Cancelled", "Declined"];

export default function Overview() {
  const { vehicles } = useVehicles();
  const { user } = useAuth();
  const notifications = useMyNotifications(user?.uid);
  const { profile } = useMyProfile(user?.uid);
  const { shipments } = useMyShipments(user?.uid);
  const { invoices } = useMyInvoices(user?.uid);
  const { leads } = useMyLeads(user?.uid);
  const alerts = useAlerts(user?.uid);
  const wishlist = vehicles.filter((v) => (profile?.wishlist ?? []).includes(v.slug));

  const ship = shipments.find((s) => s.stage < SHIP_STAGES.length - 1) ?? shipments[0];
  const shipVehicle = ship ? vehicles.find((v) => `${v.year} ${v.make} ${v.model}` === ship.vehicle) : undefined;
  const unpaid = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue");
  const openLeads = leads.filter((l) => !DONE.includes(l.status));

  const openItems: { title: string; sub: string; tone: string; to: string }[] = [
    ...unpaid.map((i) => ({ title: `Invoice ${i.no}`, sub: `${kes(i.amount)} ${i.status === "Overdue" ? "overdue" : "unpaid"}`, tone: "text-flame", to: "/account/invoices" })),
    ...openLeads.slice(0, 5).map((l) => ({ title: `${l.type} ${l.ref}`, sub: `${l.status}${l.vehicle ? " · " + l.vehicle : ""}`, tone: "text-sky", to: "/account/bookings" })),
  ];

  return (
    <DashLayout mode="account" title="My garage" lead="Everything you have bought, reserved, and saved with Tesco Auto." actions={<Button to="/vehicles" variant="outline">Browse vehicles <ArrowRight className="h-4 w-4" /></Button>}>
      <div className="space-y-6">
        {ship ? (
          <section className="overflow-hidden rounded-card border border-ink bg-ink text-paper">
            <div className="grid lg:grid-cols-[1.1fr_1fr]">
              <Photo id={realPhoto(shipVehicle?.photo)} w={900} h={650} alt={ship.vehicle} className="aspect-[4/3] lg:aspect-auto" />
              <div className="p-6 md:p-8">
                <Eyebrow className="text-gold-bright">Your shipment · {ship.id}</Eyebrow>
                <h2 className="mt-3 font-display text-3xl font-semibold text-white">{ship.vehicle}</h2>
                <p className="mt-2 text-sm text-paper-deep">{SHIP_STAGES[ship.stage]} · from {ship.origin}{ship.vessel && ship.vessel !== "TBD" ? ` on ${ship.vessel}` : ""}. ETA <strong className="text-white">{ship.eta}</strong>.</p>
                <div className="mt-7 flex h-2 gap-1">{SHIP_STAGES.map((_, i) => <span key={i} className={"flex-1 rounded-pill " + (i <= ship.stage ? "bg-flame" : "bg-ink-soft")} />)}</div>
                <div className="mt-3 grid grid-cols-5 gap-2 font-mono text-[9px] text-paper-deep">{SHIP_STAGES.map((x, i) => <span key={x} className={i <= ship.stage ? "text-white" : ""}>{x}</span>)}</div>
                <div className="mt-7 flex flex-wrap gap-2">
                  <Button to="/account/shipping" variant="flame" size="sm">Track shipment</Button>
                  <Button to="/account/invoices" variant="soft" size="sm" className="bg-transparent text-white hover:bg-white/10">View invoices</Button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-card border border-border bg-card p-6 md:p-8">
            <Eyebrow>No shipments yet</Eyebrow>
            <h2 className="mt-3 font-display text-2xl font-semibold">Your imported car will be tracked here</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">When you buy a car that ships from Japan, Dubai or South Africa, the dealership links the shipment to your account and you can follow it from port to handover.</p>
            <div className="mt-5 flex gap-2"><Button to="/vehicles" size="sm">Browse vehicles</Button><Button to="/shipping" variant="outline" size="sm">How shipping works</Button></div>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <DashCard title="Open items" action={<Chip tint="bg-paper-deep" text="text-muted">{openItems.length}</Chip>}>
            <div className="divide-y divide-border-soft">
              {openItems.length ? openItems.map((x, i) => (
                <Link key={i} to={x.to} className="flex items-center justify-between px-5 py-4 hover:bg-paper">
                  <div><p className="text-sm font-medium">{x.title}</p><p className={"mt-1 font-mono text-[10px] " + x.tone}>{x.sub}</p></div>
                  <ArrowRight className="h-4 w-4 text-faint" />
                </Link>
              )) : <p className="p-5 text-sm text-muted">Nothing needs your attention right now.</p>}
            </div>
          </DashCard>
          <DashCard title="Active price alerts" action={<Button to="/account/profile" variant="outline" size="sm">Manage</Button>}>
            <div className="divide-y divide-border-soft">
              {alerts.length ? alerts.map((a) => (
                <div key={a.id} className="flex justify-between px-5 py-4">
                  <div><p className="text-sm font-medium">{a.vehicle}</p><p className="font-mono text-[10px] text-muted">{a.channel} · Target {kes(a.target)}</p></div>
                  <Chip tint="bg-gold-soft" text="text-gold">Watching</Chip>
                </div>
              )) : <p className="p-5 text-sm text-muted">No price alerts yet.</p>}
            </div>
          </DashCard>
        </div>

        <div>
          <Eyebrow>Saved for later</Eyebrow>
          <div className="mt-3 flex gap-4 overflow-x-auto pb-2">
            {wishlist.length ? wishlist.map((v) => <VehicleCard key={v.id} v={v} wide />) : <p className="text-sm text-muted">Nothing saved yet — tap the heart on any listing to save it.</p>}
          </div>
        </div>

        <DashCard title="Recent notifications">
          <div className="divide-y divide-border-soft">
            {notifications.slice(0, 5).map((n) => (
              <div key={n.id} className="flex gap-3 px-5 py-3.5"><Bell className="mt-0.5 h-4 w-4 text-flame" /><div><p className="text-[13px] font-medium">{n.title}</p><p className="mt-1 text-xs text-muted">{n.detail}</p><p className="mt-1 font-mono text-[10px] text-faint">{timeAgo(n.createdAt)}</p></div></div>
            ))}
            {!notifications.length && <p className="p-5 text-sm text-muted">No notifications yet.</p>}
          </div>
        </DashCard>
      </div>
    </DashLayout>
  );
}