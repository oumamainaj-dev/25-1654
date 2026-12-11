import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight, ChevronDown, Facebook, Heart, Instagram, LayoutDashboard, MapPin, Menu, MessageCircle,
  Music2, Phone, Search, Timer, User, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { StockProvider, useStock } from "../context/StockContext";
import { useWishlistActions } from "../context/WishlistContext";
import { useFlash } from "../lib/flash";
import { subscribeNewsletter } from "../services/content.service";
import { waLink } from "../lib/contact";
import { usePromo } from "../hooks/usePromo";
import { BRAND, NAV, FOOTER_NAV, SOCIAL_LINKS, SOCIAL_FALLBACK, whatsappUrl } from "../data/site";
import { Chip } from "./ui";
import { ChatWidget, CompareTray, FlashSaleModal, WhatsAppMark, openChat } from "./Popups";

/** The X (formerly Twitter) logo. lucide-react only ships the old bird, so this is a small inline SVG that takes the same className. */
function XIcon({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIALS = [
  { Icon: XIcon, label: "X" },
  { Icon: Instagram, label: "Instagram" },
  { Icon: Music2, label: "TikTok" },
  { Icon: MessageCircle, label: "WhatsApp" },
  { Icon: Facebook, label: "Facebook" },
];

/** Scrolls to /#section links, which the router does not do by itself. */
function ScrollToHash() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    return () => window.clearTimeout(t);
  }, [hash, pathname]);
  return null;
}

/* ---------- header ---------- */

function FlashBar() {
  const promo = usePromo();
  const { vehicles } = useStock();
  const f = useFlash(vehicles);
  const [closed, setClosed] = useState(false);
  if (!promo.flashBarOn || !f.deals.length || closed) return null;
  return (
    <div className="relative flex flex-wrap items-center justify-center gap-x-5 gap-y-1 bg-oxide px-10 py-2 text-[13px] text-bone">
      <span className="flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-gold-soft">
        <Timer size={13} strokeWidth={1.5} /> FLASH SALE
      </span>
      <span>
        {f.deals.length} {f.deals.length === 1 ? "car" : "cars"} marked down, up to {f.maxPct}% off
      </span>
      {f.hasTimer ? (
        <span className="rounded-xs bg-oxide-deep px-2 py-0.5 font-mono text-xs tracking-wider">ENDS IN {f.hms}</span>
      ) : null}
      <Link to="/vehicles?deals=1" className="flex items-center gap-1 border-b border-gold-soft pb-px font-medium hover:border-bone">
        Shop the sale <ArrowRight size={13} strokeWidth={1.5} />
      </Link>
      <button onClick={() => setClosed(true)} aria-label="Dismiss flash sale bar" className="absolute right-3 rounded-xs p-1 text-gold-soft hover:bg-oxide-deep hover:text-bone sm:right-6">
        <X size={14} strokeWidth={1.5} />
      </button>
    </div>
  );
}

function UtilityStrip() {
  const { isStaff } = useAuth();
  return (
    <div className="hidden items-center justify-between gap-6 bg-teal px-6 py-2 text-xs tracking-[0.08em] text-teal-soft md:flex md:px-10">
      <div className="flex items-center gap-6">
        <span className="flex items-center gap-1.5 whitespace-nowrap text-bone">
          <MapPin size={12} strokeWidth={1.5} /> WESTLANDS · MOMBASA · KIAMBU ROAD · KISUMU
        </span>
        <span className="hidden whitespace-nowrap text-gold-bright xl:inline">LOCAL STOCK · IMPORTS · TRADE-INS</span>
      </div>
      <div className="flex items-center gap-5">
        <a href={"tel:" + BRAND.phone.replace(/[^\d+]/g, "")} className="flex items-center gap-1.5 whitespace-nowrap hover:text-bone">
          <Phone size={12} strokeWidth={1.5} /> {BRAND.phone}
        </a>
        <a href={waLink("Hello Tesco Auto, I have a question.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 whitespace-nowrap rounded-xs border border-gold-bright px-2.5 py-1 text-gold-bright hover:bg-teal-deep">
          <WhatsAppMark className="h-3.5 w-3.5" /> WhatsApp us
        </a>
        {isStaff ? (
          <Link to="/admin" className="flex items-center gap-1.5 hover:text-bone">
            <LayoutDashboard size={12} strokeWidth={1.5} /> Dealer panel
          </Link>
        ) : null}
        <span className="whitespace-nowrap">EN · KES</span>
      </div>
    </div>
  );
}

function Header() {
  const { pathname } = useLocation();
  const { isStaff } = useAuth();
  const wish = useWishlistActions();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  return (
    <>
      <FlashBar />
      <UtilityStrip />
      <header className="sticky top-0 z-30 border-b border-line bg-bone">
        <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-10 md:py-5 lg:gap-5 xl:gap-8">
          <Link to="/" className="flex shrink-0 items-baseline gap-3">
            <span className="font-display text-[24px] font-semibold tracking-tight text-ink md:text-[26px]">
              Tesco <em className="font-normal text-oxide">Auto</em>
            </span>
            <span className="hidden border-l border-line-strong pl-3 text-xs tracking-[0.16em] text-teal 2xl:inline">DEALERS</span>
          </Link>

          <nav className="hidden items-center gap-5 text-[13.5px] font-medium text-ink lg:flex xl:gap-6 xl:text-sm">
            {NAV.map((n) => {
              const active = pathname === n.to || (n.to !== "/" && pathname.startsWith(n.to));
              return (
                <Link key={n.to} to={n.to} className={"whitespace-nowrap border-b-2 pb-0.5 hover:border-line-strong " + (active ? "border-oxide" : "border-transparent")}>
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <Link to="/vehicles" aria-label="Search stock" className="rounded-xs p-2.5 text-muted hover:bg-kraft hover:text-ink">
              <Search size={18} strokeWidth={1.5} />
            </Link>
            <Link to="/account" aria-label={`Saved cars, ${wish.slugs.length}`} className="relative rounded-xs p-2.5 text-muted hover:bg-kraft hover:text-ink">
              <Heart size={18} strokeWidth={1.5} />
              {wish.slugs.length > 0 ? (
                <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-oxide px-1 font-mono text-[10px] text-bone">{wish.slugs.length}</span>
              ) : null}
            </Link>
            <Link to="/account" className="ml-2 hidden items-center gap-2 whitespace-nowrap rounded-xs border border-line-strong px-3.5 py-2.5 text-sm font-medium hover:border-ink 2xl:flex">
              <User size={16} strokeWidth={1.5} /> My garage
            </Link>
            <Link to="/contact" className="ml-2 hidden whitespace-nowrap rounded-xs bg-oxide px-4 py-2.5 text-sm font-medium text-bone hover:bg-oxide-deep md:block">
              Book a Test Drive
            </Link>
            <button type="button" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="ml-1 rounded-xs p-2.5 text-ink hover:bg-kraft lg:hidden">
              <Menu size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {open ? (
          <div className="border-t border-line bg-card px-5 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1">
              {NAV.concat([
                { label: "Contact", to: "/contact" },
                { label: "FAQ", to: "/faq" },
                { label: "My garage", to: "/account" },
                ...(isStaff ? [{ label: "Dealer panel", to: "/admin" }] : []),
              ]).map((n) => (
                <Link key={n.label} to={n.to} className="rounded-xs px-3 py-2.5 text-sm text-ink-soft hover:bg-kraft">
                  {n.label}
                </Link>
              ))}
            </div>
            <a href={"tel:" + BRAND.phone.replace(/[^\d+]/g, "")} className="mt-2 flex items-center gap-2 border-t border-line px-3 pt-3 font-mono text-xs text-muted">
              <Phone size={13} strokeWidth={1.5} /> {BRAND.phone}
            </a>
          </div>
        ) : null}
      </header>
    </>
  );
}

/* ---------- footer ---------- */

function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState("busy");
    try {
      await subscribeNewsletter(email);
      setState("done");
    } catch {
      setState("error");
    }
  }
  return (
    <footer className="bg-ink px-5 pt-12 pb-24 text-paper md:px-10">
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col justify-between gap-8 border-b border-ink-line pb-9 lg:flex-row lg:items-center lg:gap-16">
          <div>
            <p className="text-xs tracking-[0.16em] text-gold-bright">NEWSLETTER</p>
            <h3 className="mt-2 font-display text-[26px] tracking-tight text-bone">New arrivals before anyone else</h3>
            <p className="mt-1 text-sm text-dim">An occasional email when new stock lands, plus first notice of hot deals.</p>
          </div>
          {state === "done" ? (
            <p className="rounded-xs border border-teal-line bg-teal-deep px-4 py-3.5 text-sm text-teal-soft lg:w-[440px]">You&rsquo;re on the list. Thank you.</p>
          ) : (
            <form className="lg:w-[440px]" onSubmit={submit}>
              <div className="flex">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  required
                  aria-label="Email address"
                  placeholder="your@email.com"
                  className="min-w-0 flex-1 rounded-l-xs border border-ink-line bg-ink-soft px-3.5 py-3 text-sm text-bone placeholder:text-muted-2 focus:border-gold-bright focus:outline-none"
                />
                <button disabled={state === "busy"} className="rounded-r-xs bg-gold-bright px-6 py-3 text-sm font-semibold text-ink hover:bg-bone disabled:opacity-60">
                  {state === "busy" ? "…" : "Subscribe"}
                </button>
              </div>
              {state === "error" ? <p role="alert" className="mt-2 text-xs text-oxide">That didn&rsquo;t go through. Please try again.</p> : null}
            </form>
          )}
        </div>

        <div className="grid gap-10 py-10 lg:grid-cols-[1.3fr_2.7fr] lg:gap-14">
          <div className="max-w-xs">
            <p className="font-display text-xl tracking-tight text-bone">
              Tesco <em className="font-normal text-gold-bright">Auto</em> Dealers
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-dim">
              We import, clear, register and hand over vehicles across Kenya, and we publish every charge before you pay it.
            </p>
            <p className="mt-6 text-xs tracking-[0.16em] text-bone">FOLLOW US</p>
            <div className="mt-3 flex gap-2">
              {SOCIALS.map(({ Icon, label }) => {
                const url = label === "WhatsApp" ? whatsappUrl() : SOCIAL_LINKS[label] || SOCIAL_FALLBACK[label];
                return (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="flex h-10 w-10 items-center justify-center rounded-xs border border-ink-line text-dim hover:border-gold-bright hover:text-gold-bright">
                    <Icon strokeWidth={1.5} className="h-[18px] w-[18px]" />
                  </a>
                );
              })}
            </div>
            <div className="mt-6 space-y-1.5 font-mono text-xs text-muted-2">
              <p>{BRAND.address}</p>
              <p>{BRAND.phone} · {BRAND.email}</p>
              <p>{BRAND.hours}</p>
            </div>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FOOTER_NAV.map((col) => (
              <div key={col.title}>
                <p className="text-xs tracking-[0.16em] text-bone">{col.title.toUpperCase()}</p>
                <ul className="mt-3.5 space-y-2.5 text-sm text-dim">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="hover:text-bone">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-ink-line pt-6 text-[13px] text-muted-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {BRAND.name}.</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link to="/privacy" className="hover:text-bone">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-bone">Terms of Service</Link>
            <Link to="/faq" className="hover:text-bone">FAQ</Link>
            <button type="button" onClick={openChat} className="hover:text-bone">Talk to us</button>
          </p>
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

/** Flash sale popup: once per visit, on the home page, and only while there are live deals. */

function CookieNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { setShow(localStorage.getItem("ta-cookie-ok") !== "1"); } catch { setShow(true); }
  }, []);
  if (!show) return null;
  function ok() { try { localStorage.setItem("ta-cookie-ok", "1"); } catch { /* ignore */ } setShow(false); }
  return (
    <div role="region" aria-label="Cookie notice" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-[640px] rounded-sm border border-ink-line bg-ink p-4 text-bone shadow-float sm:bottom-5 sm:left-5 sm:right-auto">
      <p className="text-[13px] leading-relaxed text-dim">
        This site keeps your sign-in session and saved cars on your device so it works properly. See our <Link to="/privacy" className="text-bone underline">Privacy Policy</Link>.
      </p>
      <div className="mt-3 flex justify-end">
        <button onClick={ok} className="rounded-sm bg-bone px-4 py-2 text-[13px] font-medium text-ink hover:bg-kraft">Got it</button>
      </div>
    </div>
  );
}

function ChatToggle() {
  const promo = usePromo();
  return promo.chatOn ? <ChatWidget /> : null;
}

function HomePopups() {
  const promo = usePromo();
  const { pathname } = useLocation();
  const { vehicles } = useStock();
  const f = useFlash(vehicles);
  const [show, setShow] = useState(false);
  const has = f.deals.length > 0;
  useEffect(() => {
    if (pathname !== "/" || !has || !promo.popupOn) return;
    let seen = false;
    try { seen = sessionStorage.getItem("ta-flash-seen") === "1"; } catch { /* ignore */ }
    if (seen) return;
    const t = window.setTimeout(() => setShow(true), Math.max(0, promo.popupDelaySec) * 1000);
    return () => window.clearTimeout(t);
  }, [pathname, has, promo.popupOn, promo.popupDelaySec]);
  if (!show) return null;
  return (
    <FlashSaleModal
      headline={promo.headline}
      onClose={() => {
        setShow(false);
        try { sessionStorage.setItem("ta-flash-seen", "1"); } catch { /* ignore */ }
      }}
    />
  );
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <StockProvider>
      <div className="flex min-h-screen flex-col bg-paper font-sans text-ink">
        <ScrollToHash />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CompareTray />
        <ChatToggle />
        <HomePopups />
        <CookieNotice />
      </div>
    </StockProvider>
  );
}

export { ChevronDown };