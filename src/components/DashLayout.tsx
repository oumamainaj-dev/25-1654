import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bell, Search, LayoutDashboard, Car, Users, Ship, Receipt, Settings, Newspaper,
  Coins, ClipboardList, Images, Heart, Wrench, Landmark, UserRound, MessageCircle, LogOut, X,
  Ship as ShipIcon, FileText, KeyRound, CalendarClock, UserPlus,
} from "lucide-react";
import { BRAND, whatsappUrl } from "../data/site";
import { CarMark, Chip } from "./ui";
import { useAdminNotifications, useMyNotifications, useMyProfile } from "../hooks/useDashboardData";
import { useAuth } from "../context/AuthContext";
import { markAllNotificationsRead } from "../services/notifications.service";
import { timeAgo } from "../lib/time";

export const ADMIN_NAV = [
  { label: "Overview", to: "/admin", Icon: LayoutDashboard },
  { label: "Vehicles", to: "/admin/vehicles", Icon: Car },
  { label: "Catalogue photos", to: "/admin/catalogue", Icon: Images },
  { label: "Leads & bookings", to: "/admin/leads", Icon: ClipboardList },
  { label: "Shipping", to: "/admin/shipping", Icon: Ship },
  { label: "Import charges", to: "/admin/charges", Icon: Coins },
  { label: "Invoices", to: "/admin/invoices", Icon: Receipt },
  { label: "Content", to: "/admin/content", Icon: Newspaper },
  { label: "Users & roles", to: "/admin/users", Icon: Users },
  { label: "Security & settings", to: "/admin/settings", Icon: Settings },
];

export const ACCOUNT_NAV = [
  { label: "My garage", to: "/account", Icon: LayoutDashboard },
  { label: "Bookings & orders", to: "/account/bookings", Icon: ClipboardList },
  { label: "Shipping & delivery", to: "/account/shipping", Icon: Ship },
  { label: "Finance & insurance", to: "/account/finance", Icon: Landmark },
  { label: "Service & parts", to: "/account/service", Icon: Wrench },
  { label: "Invoices", to: "/account/invoices", Icon: Receipt },
  { label: "Profile & alerts", to: "/account/profile", Icon: UserRound },
];

const KIND_ICON: Record<string, { Icon: typeof Bell; tint: string; text: string }> = {
  shipping: { Icon: ShipIcon, tint: "bg-sky-soft", text: "text-sky" },
  invoice: { Icon: FileText, tint: "bg-plum-soft", text: "text-plum" },
  pickup: { Icon: Car, tint: "bg-acacia-soft", text: "text-acacia" },
  account: { Icon: UserPlus, tint: "bg-gold-soft", text: "text-gold" },
  login: { Icon: KeyRound, tint: "bg-clay-soft", text: "text-clay" },
  service: { Icon: CalendarClock, tint: "bg-flame-soft", text: "text-flame" },
};

function NotificationBell({ mode }: { mode: "admin" | "account" }) {
  const [open, setOpen] = useState(false);
  const [markErr, setMarkErr] = useState(false);
  const { user } = useAuth();
  const adminItems = useAdminNotifications(mode === "admin");
  const accountItems = useMyNotifications(mode === "account" ? user?.uid : undefined);
  const items = mode === "admin" ? adminItems : accountItems;
  const unread = items.filter((i) => i.unread).length;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-pill border border-border bg-card text-ink-soft hover:bg-paper-deep"
      >
        <Bell strokeWidth={1.75} className="h-4 w-4" />
        {unread ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-pill bg-flame font-mono text-[9px] text-white">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-[340px] overflow-hidden rounded-card border border-border bg-card shadow-lift">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="font-display text-sm font-semibold tracking-tight text-ink">Notifications</p>
            <div className="flex items-center gap-2">
              <Chip tint="bg-flame-soft" text="text-flame">{unread} new</Chip>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-muted hover:text-ink">
                <X strokeWidth={2} className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="max-h-[380px] overflow-y-auto">
            {items.length === 0 ? <p className="px-4 py-6 text-center text-[12px] text-muted">No notifications yet.</p> : null}
            {items.map((n, i) => {
              const meta = KIND_ICON[n.kind] ?? KIND_ICON.account;
              const Icon = meta.Icon;
              return (
                <div
                  key={n.id}
                  className={
                    "flex gap-3 px-4 py-3.5 " +
                    (i > 0 ? "border-t border-border-soft " : "") +
                    (n.unread ? "bg-paper" : "bg-card")
                  }
                >
                  <span className={"flex h-8 w-8 shrink-0 items-center justify-center rounded-md " + meta.tint}>
                    <Icon strokeWidth={1.75} className={"h-4 w-4 " + meta.text} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] leading-snug font-medium tracking-tight text-ink">{n.title}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-muted">{n.detail}</p>
                    <p className="mt-1 font-mono text-[10px] text-faint">{timeAgo(n.createdAt)}</p>
                  </div>
                  {n.unread ? <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-pill bg-flame" /> : null}
                </div>
              );
            })}
          </div>
          <div className="border-t border-border bg-paper-deep px-4 py-3">
            <button
              type="button"
              disabled={!unread}
              onClick={() => { setMarkErr(false); markAllNotificationsRead(items).catch(() => setMarkErr(true)); }}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-flame disabled:opacity-40"
            >
              Mark all as read
            </button>
            {markErr ? <span className="ml-3 font-mono text-[10px] text-flame">Could not update. Try again.</span> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function DashCard({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={"overflow-hidden rounded-card border border-border bg-card " + className}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <p className="font-display text-sm font-semibold tracking-tight text-ink">{title}</p>
          {action}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function Metric({
  label,
  value,
  delta,
  tone = "text-ink",
}: {
  label: string;
  value: string;
  delta?: string;
  tone?: string;
}) {
  return (
    <div className="border-border px-5 py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className={"mt-1.5 font-display text-2xl font-semibold tracking-tight " + tone}>{value}</p>
      {delta ? <p className="mt-1 font-mono text-[10px] text-faint">{delta}</p> : null}
    </div>
  );
}

export default function DashLayout({
  mode,
  title,
  lead,
  actions,
  children,
}: {
  mode: "admin" | "account";
  title: string;
  lead?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const nav = mode === "admin" ? ADMIN_NAV : ACCOUNT_NAV;
  const { user, logout } = useAuth();
  const { profile } = useMyProfile(mode === "account" ? user?.uid : undefined);
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  return (
    <div className="flex min-h-screen bg-paper">
      {/* Sidebar */}
      <aside className="hidden w-[250px] shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="border-b border-border px-5 py-4">
          <Link to="/">
            <CarMark />
          </Link>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {mode === "admin" ? "Dealer panel" : "Customer panel"}
          </p>
        </div>

        <nav className="flex-1 p-3">
          {nav.map((n) => {
            const Icon = n.Icon;
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={
                  "mb-0.5 flex items-center gap-2.5 rounded-md px-3 py-2.5 text-[13px] tracking-tight " +
                  (active ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-deep")
                }
              >
                <Icon strokeWidth={1.75} className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}

          {mode === "account" ? (
            <a
              href={whatsappUrl("Hello Tesco Auto, I need help with my account.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center gap-2.5 rounded-md bg-acacia-soft px-3 py-2.5 text-[13px] tracking-tight text-acacia"
            >
              <MessageCircle strokeWidth={1.75} className="h-4 w-4" /> Chat with us on WhatsApp
            </a>
          ) : null}
        </nav>

        <div className="border-t border-border p-3">
          <Link
            to={mode === "admin" ? "/account" : "/admin"}
            className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-[13px] text-muted hover:bg-paper-deep"
          >
            <Heart strokeWidth={1.75} className="h-4 w-4" />
            {mode === "admin" ? "Customer view" : "Dealer view"}
          </Link>
          <Link to="/" className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-[13px] text-muted hover:bg-paper-deep">
            <LogOut strokeWidth={1.75} className="h-4 w-4" /> Back to site
          </Link>
          <button
            type="button"
            onClick={async () => { await logout(); navigate("/"); }}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-[13px] text-flame hover:bg-flame-soft"
          >
            <LogOut strokeWidth={1.75} className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-paper px-5 py-3.5 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <form
              className="relative hidden max-w-sm flex-1 md:block"
              onSubmit={(e) => {
                e.preventDefault();
                const term = search.trim();
                if (!term) return;
                navigate((mode === "admin" ? "/admin/vehicles" : "/vehicles") + "?q=" + encodeURIComponent(term));
              }}
            >
              <Search strokeWidth={1.75} className="absolute top-3 left-3 h-4 w-4 text-faint" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search vehicles"
                placeholder="Search vehicles… (press Enter)"
                className="h-10 w-full rounded-pill border border-border bg-card pr-4 pl-9 text-sm text-ink placeholder:text-faint focus:border-ink focus:outline-none"
              />
            </form>
            <Link to="/" className="lg:hidden">
              <CarMark />
            </Link>
            <div className="flex items-center gap-2.5">
              <NotificationBell mode={mode} />
              <div className="flex items-center gap-2.5 rounded-pill border border-border bg-card py-1.5 pr-3.5 pl-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-pill bg-ink font-mono text-[11px] text-paper">
                  {mode === "admin" ? (user?.email?.slice(0, 2).toUpperCase() ?? "AD") : (profile?.name ? profile.name.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase() : "ME")}
                </span>
                <div className="hidden sm:block">
                  <p className="text-[12px] leading-none font-medium tracking-tight text-ink">
                    {mode === "admin" ? (user?.email ?? "Not signed in") : (profile?.name || user?.email || "My account")}
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] text-muted">
                    {mode === "admin" ? "Staff" : (profile?.since ? "Customer since " + profile.since : "")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="border-b border-border bg-paper-deep px-5 py-6 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-flame">
                {mode === "admin" ? BRAND.short + " · dealer" : "Welcome back"}
              </p>
              <h1 className="mt-2 font-display text-3xl leading-tight font-semibold tracking-tight text-ink">{title}</h1>
              {lead ? <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{lead}</p> : null}
            </div>
            {actions ? <div className="flex flex-wrap gap-2.5">{actions}</div> : null}
          </div>
        </div>

        <main className="flex-1 px-5 py-7 md:px-8">
          <div className="mx-auto w-full max-w-[1180px]">{children}</div>
        </main>
      </div>
    </div>
  );
}