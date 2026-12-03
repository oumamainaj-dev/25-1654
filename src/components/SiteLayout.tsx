import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Phone, MapPin, MessageCircle, Search, ChevronDown, ShieldCheck, Instagram,
  Facebook, Twitter, Music2, User, LayoutDashboard, Menu,
} from "lucide-react";
import { useState } from "react";
import { BRAND, NAV, FOOTER_NAV, TRUST, SOCIAL_LINKS, SOCIAL_FALLBACK, whatsappUrl } from "../data/site";
import { Button, CarMark, Chip } from "./ui";

const SOCIALS = [
  { Icon: Twitter, label: "X", tint: "hover:bg-ink hover:text-paper" },
  { Icon: Instagram, label: "Instagram", tint: "hover:bg-plum hover:text-white" },
  { Icon: Music2, label: "TikTok", tint: "hover:bg-flame hover:text-white" },
  { Icon: MessageCircle, label: "WhatsApp", tint: "hover:bg-acacia hover:text-white" },
  { Icon: Facebook, label: "Facebook", tint: "hover:bg-sky hover:text-white" },
];

function TopStrip() {
  return (
    <div className="hidden border-b border-ink-soft bg-ink px-6 py-2 text-paper md:block md:px-10">
      <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-6 font-mono text-[11px] tracking-tight">
        <div className="flex items-center gap-6">
          <span className="inline-flex items-center gap-1.5">
            <Phone strokeWidth={1.5} className="h-3.5 w-3.5 text-flame" /> {BRAND.phone}
          </span>
          <span className="inline-flex items-center gap-1.5 text-paper-deep">
            <MapPin strokeWidth={1.5} className="h-3.5 w-3.5 text-gold-bright" /> Westlands · Mombasa · Kiambu Road · Kisumu
          </span>
        </div>
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-1.5 text-paper-deep">
            <ShieldCheck strokeWidth={1.5} className="h-3.5 w-3.5 text-acacia" /> NTSA licence TA/0442/2019
          </span>
          <Link to="/admin" className="inline-flex items-center gap-1.5 text-paper-deep hover:text-white">
            <LayoutDashboard strokeWidth={1.5} className="h-3.5 w-3.5" /> Dealer login
          </Link>
        </div>
      </div>
    </div>
  );
}

function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper">
      <TopStrip />
      <div className="px-6 md:px-10">
        <div className="mx-auto flex h-18 max-w-[1220px] items-center justify-between gap-6">
          <Link to="/" className="shrink-0">
            <CarMark />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => {
              const active = pathname === n.to || (n.to !== "/" && pathname.startsWith(n.to));
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={
                    "rounded-pill px-3.5 py-2 text-sm tracking-tight " +
                    (active ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-deep")
                  }
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/vehicles"
              aria-label="Search stock"
              className="flex h-10 w-10 items-center justify-center rounded-pill border border-border text-ink-soft hover:bg-paper-deep"
            >
              <Search strokeWidth={1.75} className="h-4 w-4" />
            </Link>
            <Link
              to="/account"
              className="hidden h-10 items-center gap-2 rounded-pill border border-border px-3.5 text-sm text-ink-soft hover:bg-paper-deep sm:inline-flex"
            >
              <User strokeWidth={1.75} className="h-4 w-4" /> My garage
            </Link>
            <Button to="/contact" size="sm" className="hidden sm:inline-flex">
              Book test drive
            </Button>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
              className="flex h-10 w-10 items-center justify-center rounded-pill border border-border lg:hidden"
            >
              <Menu strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-card px-6 py-3 lg:hidden">
          <div className="mx-auto grid max-w-[1220px] grid-cols-2 gap-1">
            {NAV.concat([
              { label: "Contact", to: "/contact" },
              { label: "FAQ", to: "/faq" },
              { label: "My garage", to: "/account" },
              { label: "Dealer panel", to: "/admin" },
            ]).map((n) => (
              <Link
                key={n.label}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm text-ink-soft hover:bg-paper-deep"
              >
                {n.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="border-b border-ink-soft px-6 py-10 md:px-10">
        <div className="mx-auto grid max-w-[1220px] gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((t) => (
            <div key={t.label} className="flex items-start gap-3">
              <ShieldCheck strokeWidth={1.5} className="mt-0.5 h-5 w-5 shrink-0 text-acacia" />
              <div>
                <p className="text-sm font-medium tracking-tight text-white">{t.label}</p>
                <p className="font-mono text-[11px] text-faint">{t.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-6 py-14 md:px-10">
        <div className="mx-auto grid max-w-[1220px] gap-12 lg:grid-cols-[1.4fr_2.6fr]">
          <div>
            <CarMark className="text-white" />
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-paper-deep">
              We import, clear, register and hand over vehicles across Kenya — and we publish every charge
              before you pay it.
            </p>
            <div className="mt-7">
              <p className="font-display text-sm font-semibold tracking-tight text-white">Follow us on</p>
              <div className="mt-3 flex items-center gap-2">
                {SOCIALS.map((x) => ({ ...x, url: x.label === "WhatsApp" ? whatsappUrl() : SOCIAL_LINKS[x.label] || SOCIAL_FALLBACK[x.label] })).map(({ Icon, label, tint, url }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className={
                      "flex h-9.5 w-9.5 items-center justify-center rounded-pill border border-ink-soft bg-ink-soft/40 text-paper-deep " +
                      tint
                    }
                  >
                    <Icon strokeWidth={1.75} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
            <div className="mt-7 space-y-1.5 font-mono text-[11px] text-faint">
              <p>{BRAND.address}</p>
              <p>{BRAND.phone} · {BRAND.email}</p>
              <p>{BRAND.hours}</p>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {FOOTER_NAV.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-flame">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="text-sm text-paper-deep hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-ink-soft px-6 py-6 md:px-10">
        <div className="mx-auto flex max-w-[1220px] flex-col gap-3 font-mono text-[11px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {BRAND.name}. Registered in Kenya, PIN P051••••••K.</p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="hover:text-white">Terms of Service</Link>
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/faq" className="hover:text-white">FAQ</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Thin page header used by every inner page. */
export function PageHero({
  eyebrow,
  title,
  lead,
  chips,
  right,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  chips?: { label: string; tint: string; text: string }[];
  right?: ReactNode;
}) {
  return (
    <div className="border-b border-border bg-paper-deep px-6 py-14 md:px-10 md:py-18">
      <div className="mx-auto grid max-w-[1220px] gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-flame">{eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl leading-[1.02] font-semibold tracking-tight text-ink md:text-[3.4rem]">
            {title}
          </h1>
          {lead ? <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">{lead}</p> : null}
          {chips?.length ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {chips.map((c) => (
                <Chip key={c.label} tint={c.tint} text={c.text}>
                  {c.label}
                </Chip>
              ))}
            </div>
          ) : null}
        </div>
        {right ? <div>{right}</div> : null}
      </div>
    </div>
  );
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export { ChevronDown };