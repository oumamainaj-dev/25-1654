import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Columns3, MessageCircle, Phone, Send, Timer, X } from "lucide-react";
import { useStock } from "../context/StockContext";
import { useAuth } from "../context/AuthContext";
import { useMyProfile } from "../hooks/useDashboardData";
import { useFlash } from "../lib/flash";
import { useCompare } from "../lib/compare";
import { effectivePrice } from "../lib/deals";
import { createLead } from "../services/leads.service";
import { waLink, telLink } from "../lib/contact";
import { BRAND } from "../data/site";
import { kes, realPhoto, type Vehicle } from "../data/vehicles";
import { Photo } from "./ui";

/** Open the "Talk to us" panel from anywhere (buttons in the page, the footer, etc.). */
export const openChat = () => window.dispatchEvent(new Event("ta:open-chat"));

function WhatsAppMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.85L3.5 20.5l4.28-1.15A8.5 8.5 0 1 0 12 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 8.6c0 3.1 2.3 5.4 5.4 5.4v-1.4l-1.7-.7-.9 1a5.6 5.6 0 0 1-1.7-1.7l1-.9-.7-1.7H9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
export { WhatsAppMark };

const inputCls =
  "w-full rounded-xs border border-line-strong bg-card px-3.5 py-3 text-sm text-ink placeholder:text-muted-2 focus:border-teal focus:outline-none";

/* ---------- flash sale popup ---------- */

export function FlashSaleModal({ onClose }: { onClose: () => void }) {
  const { vehicles } = useStock();
  const f = useFlash(vehicles);
  const { user } = useAuth();
  const [phone, setPhone] = useState("");
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const hero = f.best;
  if (!hero) return null;

  async function join(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return;
    setBusy(true);
    setErr("");
    try {
      await createLead({
        type: "Enquiry",
        name: "Hot deals alert",
        phone: phone.trim(),
        vehicle: "Hot deals: first pick",
        when: "ASAP",
        message: "Asked to be sent the hot deals list on WhatsApp.",
        customerUid: user?.uid,
      });
      setJoined(true);
    } catch {
      setErr("We couldn't save that number. Check it and try again, or message us on WhatsApp.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center overflow-y-auto bg-ink/70 p-4 sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Flash sale"
        onClick={(e) => e.stopPropagation()}
        className="grid w-full max-w-[860px] overflow-hidden rounded-sm bg-bone shadow-float md:grid-cols-[1fr_1.1fr]"
      >
        <div className="relative hidden min-h-[460px] bg-ink md:block">
          <Photo
            id={realPhoto(hero.photo)}
            w={820}
            h={920}
            alt={`${hero.year} ${hero.make} ${hero.model}`}
            className="absolute inset-0 h-full w-full"
            imgClass="opacity-80"
          />
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/30 to-transparent" />
          <span className="absolute top-5 left-5 -rotate-6 border-2 border-gold-bright px-3 py-1.5 font-mono text-xs leading-tight tracking-[0.14em] text-gold-bright">
            {f.deals.length} {f.deals.length === 1 ? "CAR" : "CARS"}
            <br />
            ON SALE
          </span>
          <div className="absolute inset-x-5 bottom-5">
            <p className="font-mono text-xs tracking-[0.14em] text-dim">BIGGEST CUT IN THE SALE</p>
            <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-bone">
              {hero.year} {hero.make} {hero.model}
            </p>
            <p className="mt-1 flex items-baseline gap-2.5 font-mono">
              <span className="text-lg text-gold-bright">{kes(effectivePrice(hero))}</span>
              <span className="text-sm text-dim line-through">{kes(hero.price)}</span>
            </p>
          </div>
        </div>

        <div className="relative flex flex-col p-6 sm:p-9">
          <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-xs text-muted hover:bg-kraft hover:text-ink">
            <X size={18} strokeWidth={1.5} />
          </button>
          <p className="flex items-center gap-2 text-xs tracking-[0.16em] text-oxide">
            <Timer size={14} strokeWidth={1.5} />
            FLASH SALE · HOT DEALS
          </p>
          <h2 className="mt-3 font-display text-[32px] leading-[1.04] font-semibold tracking-tight sm:text-[40px]">
            Up to <em className="text-oxide">{f.maxPct}% off</em>
            {f.hasTimer ? ", for a short time." : ", while they last."}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {f.deals.length} {f.deals.length === 1 ? "car is" : "cars are"} priced below list right now. The price you see is the price you pay, with no code to enter.
          </p>

          {f.hasTimer ? (
            <div className="mt-6 grid grid-cols-4 gap-2">
              {[
                { v: String(f.d), k: "Days" },
                { v: f.h, k: "Hours" },
                { v: f.m, k: "Min" },
                { v: f.s, k: "Sec" },
              ].map((c) => (
                <div key={c.k} className="border border-line-strong bg-card py-3 text-center">
                  <p className="font-mono text-2xl font-medium">{c.v.padStart(2, "0")}</p>
                  <p className="mt-0.5 text-xs tracking-[0.12em] text-muted-2">{c.k.toUpperCase()}</p>
                </div>
              ))}
            </div>
          ) : null}

          {joined ? (
            <p className="mt-6 flex items-start gap-2.5 border border-teal bg-paper p-4 text-sm text-ink">
              <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-teal" />
              Thanks. The team has your number and will send the hot deals list on WhatsApp.
            </p>
          ) : (
            <form className="mt-6" onSubmit={join}>
              <div className="flex">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  placeholder="WhatsApp number, e.g. 0712 345 678"
                  aria-label="WhatsApp number"
                  className="min-w-0 flex-1 rounded-l-xs border border-line-strong bg-card px-3.5 py-3 font-mono text-sm placeholder:font-sans placeholder:text-muted-2 focus:border-teal focus:outline-none"
                />
                <button disabled={busy} className="rounded-r-xs bg-ink px-5 text-sm font-medium text-bone hover:bg-ink-soft disabled:opacity-50">
                  {busy ? "Saving…" : "Get first pick"}
                </button>
              </div>
              {err ? <p role="alert" className="mt-2 text-xs text-oxide">{err}</p> : null}
            </form>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
            <Link to="/vehicles?deals=1" onClick={onClose} className="flex items-center gap-2 rounded-xs bg-oxide px-5 py-3 text-sm font-medium text-bone hover:bg-oxide-deep">
              Shop the sale
              <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
            <button onClick={onClose} className="text-[13px] text-muted underline-offset-4 hover:text-ink hover:underline">
              No thanks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- compare tray + side-by-side ---------- */

function CompareModal({ cars, onClose }: { cars: Vehicle[]; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const rows: [string, (v: Vehicle) => string][] = [
    ["Price", (v) => kes(effectivePrice(v))],
    ["Year", (v) => String(v.year)],
    ["Mileage", (v) => `${v.mileage.toLocaleString("en-KE")} km`],
    ["Fuel", (v) => v.fuel],
    ["Gearbox", (v) => v.gearbox],
    ["Drive", (v) => v.drive],
    ["Engine", (v) => v.engine || "—"],
    ["Body", (v) => v.body || "—"],
    ["Seats", (v) => String(v.seats)],
    ["Colour", (v) => v.colour || "—"],
    ["Origin", (v) => v.origin],
    ["Status", (v) => v.status],
  ];
  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-start justify-center overflow-y-auto bg-ink/70 p-4 sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Compare cars" onClick={(e) => e.stopPropagation()} className="my-6 w-full max-w-[960px] rounded-sm bg-bone p-5 shadow-float sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Side by side</h2>
          <button onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-xs text-muted hover:bg-kraft hover:text-ink">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr>
                <th className="w-28" />
                {cars.map((v) => (
                  <th key={v.slug} className="px-3 pb-3 align-bottom">
                    <p className="font-display text-lg leading-tight font-semibold tracking-tight">{v.make} {v.model}</p>
                    <Link to={"/vehicles/" + v.slug} onClick={onClose} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal hover:text-ink">
                      View details <ArrowRight size={12} strokeWidth={1.5} />
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([k, fn]) => {
                const vals = cars.map(fn);
                const differs = new Set(vals).size > 1;
                return (
                  <tr key={k} className="border-t border-line">
                    <td className="py-2.5 pr-3 font-mono text-xs tracking-[0.1em] text-muted-2">{k.toUpperCase()}</td>
                    {vals.map((val, i) => (
                      <td key={i} className={"px-3 py-2.5 " + (differs ? "font-medium text-ink" : "text-muted")}>{val}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted-2">Rows in bold are where these cars differ.</p>
      </div>
    </div>
  );
}

export function CompareTray() {
  const { list, toggle, clear } = useCompare();
  const { vehicles } = useStock();
  const [open, setOpen] = useState(false);
  if (list.length === 0) return null;
  const cars = list.map((s) => vehicles.find((v) => v.slug === s)).filter((v): v is Vehicle => Boolean(v));

  return (
    <>
      <div className="fixed bottom-4 left-4 z-40 flex w-[calc(100vw-2rem)] max-w-[660px] animate-fade-in flex-wrap items-center gap-3 rounded-sm bg-ink p-3 pl-4 text-bone shadow-float sm:left-6 sm:w-[660px]">
        <p className="flex shrink-0 items-center gap-2 text-xs tracking-[0.14em] text-gold-bright">
          <Columns3 size={15} strokeWidth={1.5} />
          COMPARE {list.length}/3
        </p>
        <div className="flex min-w-0 flex-1 gap-2">
          {[0, 1, 2].map((slot) => {
            const v = cars[slot];
            return v ? (
              <div key={slot} className="flex min-w-0 flex-1 items-center gap-2 rounded-xs border border-ink-line bg-ink-soft py-1.5 pr-1.5 pl-2.5">
                <span className="min-w-0 flex-1 truncate text-xs">{v.make} {v.model}</span>
                <button onClick={() => toggle(v.slug)} aria-label={`Remove ${v.make} ${v.model}`} className="text-dim hover:text-bone">
                  <X size={13} strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div key={slot} className="hidden flex-1 items-center justify-center rounded-xs border border-dashed border-ink-line py-3 text-xs text-muted-2 sm:flex">
                Add a car
              </div>
            );
          })}
        </div>
        <button onClick={clear} className="text-xs text-dim hover:text-bone">Clear</button>
        <button
          disabled={cars.length < 2}
          onClick={() => setOpen(true)}
          className="rounded-xs bg-gold-bright px-4 py-2.5 text-[13px] font-semibold text-ink hover:bg-bone disabled:cursor-not-allowed disabled:opacity-50"
        >
          Compare
        </button>
      </div>
      {open && cars.length >= 2 ? <CompareModal cars={cars} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

/* ---------- talk to us ---------- */

const QUICK = [
  "Is this car still available?",
  "What deposit do I need?",
  "Can you deliver to my town?",
  "How is import duty worked out?",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener("ta:open-chat", on);
    return () => window.removeEventListener("ta:open-chat", on);
  }, []);
  useEffect(() => {
    setName((x) => x || profile?.name || "");
    setPhone((x) => x || profile?.phone || "");
  }, [profile]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !msg.trim()) {
      setErr("Please add your name, phone number and a short message.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const r = await createLead({
        type: "Enquiry",
        name: name.trim(),
        phone: phone.trim(),
        email: user?.email ?? "",
        vehicle: "Website chat",
        when: "ASAP",
        message: msg.trim(),
        customerUid: user?.uid,
      });
      setRef(r);
    } catch {
      setErr("We couldn't send that just now. Please try WhatsApp or call us instead.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-sm bg-teal py-3 pr-5 pl-3 text-bone shadow-float hover:bg-teal-deep sm:right-6 sm:bottom-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-bright text-ink">
          <MessageCircle size={17} strokeWidth={1.5} />
        </span>
        <span className="text-left">
          <span className="block text-sm font-semibold">Talk to us</span>
          <span className="hidden text-xs text-teal-soft sm:block">Message, call or WhatsApp</span>
        </span>
      </button>
    );
  }

  return (
    <div role="dialog" aria-label="Talk to us" className="fixed right-3 bottom-3 z-50 flex max-h-[calc(100vh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-[380px] animate-fade-in flex-col overflow-hidden rounded-sm border border-line-strong bg-bone shadow-float sm:right-6 sm:bottom-6">
      <div className="flex items-center gap-3 bg-teal px-4 py-3.5 text-bone">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-bright font-display text-base font-semibold text-ink">T</span>
        <div className="flex-1">
          <p className="text-sm font-semibold">Tesco Auto sales desk</p>
          <p className="text-xs text-teal-soft">{BRAND.hours}</p>
        </div>
        <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-xs p-1.5 text-teal-soft hover:bg-teal-deep hover:text-bone">
          <X size={17} strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {ref ? (
          <div className="flex items-start gap-3 border border-teal bg-paper p-4">
            <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-teal" />
            <div>
              <p className="text-sm font-semibold">Message received</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                Reference <span className="font-mono">{ref}</span>. The team will reply on the number you gave, during working hours.
              </p>
              <button onClick={() => { setRef(""); setMsg(""); }} className="mt-3 text-[13px] font-medium text-teal hover:text-ink">Send another</button>
            </div>
          </div>
        ) : (
          <>
            <p className="max-w-[90%] rounded-sm border border-line bg-card px-3.5 py-2.5 text-[13px] leading-relaxed">
              Habari! Ask about stock, duty, deposits or delivery. Leave your question and number and someone will reply.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK.map((q) => (
                <button key={q} type="button" onClick={() => setMsg(q)} className="rounded-full border border-line-strong px-3 py-1.5 text-left text-[12.5px] text-teal hover:border-teal">
                  {q}
                </button>
              ))}
            </div>
            <form onSubmit={send} className="mt-4 flex flex-col gap-2.5">
              <input className={inputCls} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              <input className={inputCls} placeholder="Phone number" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
              <textarea className={inputCls + " resize-none"} rows={3} placeholder="Type your message…" value={msg} onChange={(e) => setMsg(e.target.value)} />
              {err ? <p role="alert" className="text-xs text-oxide">{err}</p> : null}
              <button disabled={busy} className="flex items-center justify-center gap-2 rounded-xs bg-ink py-3 text-sm font-medium text-bone hover:bg-ink-soft disabled:opacity-50">
                <Send size={15} strokeWidth={1.5} /> {busy ? "Sending…" : "Send message"}
              </button>
            </form>
          </>
        )}
      </div>

      <div className="grid grid-cols-2 border-t border-line bg-paper text-[13px] font-medium text-teal">
        <a href={waLink(msg.trim() || "Hello Tesco Auto, I have a question about a car.")} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 border-r border-line py-3 hover:bg-kraft">
          <WhatsAppMark className="h-4 w-4" /> WhatsApp
        </a>
        <a href={telLink()} className="flex items-center justify-center gap-2 py-3 hover:bg-kraft">
          <Phone size={14} strokeWidth={1.5} /> Call us
        </a>
      </div>
    </div>
  );
}