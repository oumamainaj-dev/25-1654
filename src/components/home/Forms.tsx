import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStock } from "../../context/StockContext";
import { useAuth } from "../../context/AuthContext";
import { useMyProfile } from "../../hooks/useDashboardData";
import { createLead } from "../../services/leads.service";
import { monthly } from "../../lib/payment";
import { effectivePrice } from "../../lib/deals";
import { waLink, telLink } from "../../lib/contact";
import { openChat, WhatsAppMark } from "../Popups";
import { BRAND, CORRIDORS, FAQS, LENDERS, SHOWROOMS } from "../../data/site";
import { kes } from "../../data/vehicles";
import { Heading, Wrap } from "./Sections";

const fld =
  "w-full rounded-xs border border-line-strong bg-card px-3.5 py-3 text-sm text-ink placeholder:text-muted-2 focus:border-teal focus:outline-none";
const lab = "mb-1 block text-xs tracking-[0.12em] text-muted-2";

/* ---------- three ways to pay less ---------- */

export function Offers() {
  const { vehicles } = useStock();
  const dealCount = vehicles.filter((v) => effectivePrice(v) < v.price).length;
  const minDeposit = Math.min(...LENDERS.map((l) => l.deposit));
  const cards = [
    {
      k: "HOT DEALS",
      t: dealCount ? `${dealCount} ${dealCount === 1 ? "car" : "cars"} priced below list` : "Hot deals appear here",
      d: dealCount ? "Marked down by us. Each deal ends on its date." : "When a car is marked down it shows here with its end date.",
      to: "/vehicles?deals=1", c: "See deals", tone: "bg-oxide text-bone",
    },
    {
      k: "FINANCING",
      t: `Deposits from ${minDeposit}%`,
      d: "Banks, SACCOs and employer schemes. Work out a monthly figure first, with no obligation.",
      to: "/financing", c: "Financing options", tone: "bg-teal text-bone",
    },
    {
      k: "SERVICE",
      t: "Look after it after you buy it",
      d: "Book servicing, check roadside cover options, and keep your records in one place.",
      to: "/services", c: "Service & parts", tone: "bg-ink text-bone",
    },
  ];
  return (
    <section className="pt-16 md:pt-20">
      <Wrap>
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c.k} className={"flex flex-col p-6 " + c.tone}>
              <p className="text-xs tracking-[0.2em] text-gold-bright">{c.k}</p>
              <h3 className="mt-3 font-display text-[1.45rem] leading-tight font-semibold tracking-tight">{c.t}</h3>
              <p className="mt-2 text-[13px] leading-relaxed opacity-80">{c.d}</p>
              <Link to={c.to} className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-gold-bright hover:text-bone">
                {c.c} <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          ))}
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- finance estimate + trade-in request ---------- */

function FinanceEstimate() {
  const { vehicles } = useStock();
  const [slug, setSlug] = useState("");
  const [custom, setCustom] = useState(3_000_000);
  const [lenderIdx, setLenderIdx] = useState(0);
  const lender = LENDERS[lenderIdx];
  const [dep, setDep] = useState(lender.deposit);
  const [months, setMonths] = useState(48);
  const car = vehicles.find((v) => v.slug === slug);
  const price = car ? effectivePrice(car) : custom;
  const d = Math.max(dep, lender.deposit);
  const m = Math.min(months, lender.maxTerm);
  const pay = monthly(price, d, m, lender.rate);
  const total = pay * m + (price * d) / 100;
  return (
    <div className="border border-line bg-bone p-6 sm:p-7">
      <p className="text-xs tracking-[0.2em] text-oxide">FINANCE</p>
      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">Monthly payment estimate</h3>
      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className={lab}>CAR</span>
          <select className={fld} value={slug} onChange={(e) => setSlug(e.target.value)}>
            <option value="">Enter my own price</option>
            {vehicles.map((v) => <option key={v.slug} value={v.slug}>{v.year} {v.make} {v.model}</option>)}
          </select>
        </label>
        {!car ? (
          <label className="sm:col-span-2">
            <span className={lab}>PRICE, KES</span>
            <input className={fld + " font-mono"} type="number" min={0} step={100000} value={custom || ""} onChange={(e) => setCustom(Math.max(0, Number(e.target.value)))} />
          </label>
        ) : null}
        <label className="sm:col-span-2">
          <span className={lab}>FINANCING TYPE</span>
          <select className={fld} value={lenderIdx} onChange={(e) => { const i = Number(e.target.value); setLenderIdx(i); setDep(LENDERS[i].deposit); setMonths(Math.min(months, LENDERS[i].maxTerm)); }}>
            {LENDERS.map((l, i) => <option key={l.name} value={i}>{l.name} · {l.rate}% p.a.</option>)}
          </select>
        </label>
        <label>
          <span className={lab}>DEPOSIT · {d}%</span>
          <input type="range" min={lender.deposit} max={60} step={5} value={d} onChange={(e) => setDep(Number(e.target.value))} className="w-full accent-teal" />
        </label>
        <label>
          <span className={lab}>TERM · {m} MONTHS</span>
          <input type="range" min={12} max={lender.maxTerm} step={6} value={m} onChange={(e) => setMonths(Number(e.target.value))} className="w-full accent-teal" />
        </label>
      </div>
      <div className="mt-5 flex items-end justify-between gap-4 border-t border-line pt-5">
        <div>
          <p className="text-xs tracking-[0.12em] text-muted-2">ABOUT, PER MONTH</p>
          <p className="font-mono text-3xl font-medium text-teal">{price > 0 ? kes(pay) : "—"}</p>
        </div>
        <p className="text-right text-xs leading-relaxed text-muted">Total paid about<br /><span className="font-mono text-ink">{price > 0 ? kes(Math.round(total)) : "—"}</span></p>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">Indicative only. Each lender sets its own rate, deposit and approval.</p>
      <Link to="/financing" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-teal hover:text-ink">Full financing page <ArrowRight size={14} strokeWidth={1.5} /></Link>
    </div>
  );
}

function TradeInForm() {
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const [f, setF] = useState({ name: "", phone: "", car: "", year: "", km: "", note: "" });
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { setF((x) => ({ ...x, name: x.name || profile?.name || "", phone: x.phone || profile?.phone || "" })); }, [profile]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await createLead({
        type: "Trade-in",
        name: f.name.trim(),
        phone: f.phone.trim(),
        email: user?.email ?? "",
        vehicle: `${f.year} ${f.car}`.trim() + (f.km ? ` · ${f.km} km` : ""),
        when: "ASAP",
        message: f.note.trim() || "Trade-in valuation request from the home page.",
        customerUid: user?.uid,
      });
      setRef(r);
    } catch {
      setErr("We couldn't send that just now. Please check the details or call us.");
    } finally { setBusy(false); }
  }

  return (
    <div className="border border-line bg-bone p-6 sm:p-7">
      <p className="text-xs tracking-[0.2em] text-oxide">TRADE-IN</p>
      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">Ask for a valuation</h3>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">Tell us about your car. A team member inspects it and gives you a written offer. We do not guess a figure online.</p>
      {ref ? (
        <p className="mt-5 flex items-start gap-2.5 border border-teal bg-paper p-4 text-sm"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-teal" />Received. Your reference is <span className="font-mono">{ref}</span>. We will call you to arrange an inspection.</p>
      ) : (
        <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2">
          <input className={fld} required placeholder="Your name" value={f.name} onChange={set("name")} autoComplete="name" />
          <input className={fld} required placeholder="Phone number" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" />
          <input className={fld} required placeholder="Make and model" value={f.car} onChange={set("car")} />
          <div className="grid grid-cols-2 gap-3">
            <input className={fld} placeholder="Year" inputMode="numeric" value={f.year} onChange={set("year")} />
            <input className={fld} placeholder="Mileage, km" inputMode="numeric" value={f.km} onChange={set("km")} />
          </div>
          <textarea className={fld + " resize-none sm:col-span-2"} rows={2} placeholder="Anything we should know? (optional)" value={f.note} onChange={set("note")} />
          {err ? <p role="alert" className="text-xs text-oxide sm:col-span-2">{err}</p> : null}
          <button disabled={busy} className="rounded-xs bg-ink py-3 text-sm font-medium text-bone hover:bg-ink-soft disabled:opacity-50 sm:col-span-2">{busy ? "Sending…" : "Request a valuation"}</button>
        </form>
      )}
    </div>
  );
}

export function FinanceTradeIn() {
  return (
    <section id="finance" className="pt-16 md:pt-20">
      <Wrap>
        <Heading eyebrow="FINANCE & TRADE-IN" lead="Know your monthly figure before you visit, and ask us to value the car you drive today.">
          Make the <em className="text-oxide">numbers</em> work
        </Heading>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <FinanceEstimate />
          <TradeInForm />
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- about + service band ---------- */

export function AboutBand() {
  const { vehicles } = useStock();
  const stats = [
    { k: String(vehicles.length), v: "cars in stock", show: vehicles.length > 0 },
    { k: String(CORRIDORS.length), v: "import routes", show: true },
    { k: String(SHOWROOMS.length), v: "offices", show: true },
  ].filter((x) => x.show);
  return (
    <section className="pt-16 md:pt-20">
      <Wrap>
        <div className="border border-line bg-bone">
          <div className="p-7 sm:p-10">
            <p className="text-xs tracking-[0.2em] text-oxide">ABOUT TESCO AUTO</p>
            <h2 className="mt-2.5 font-display text-[1.9rem] leading-[1.08] font-semibold tracking-tight md:text-[2.3rem]">
              A dealership that <em className="text-oxide">shows its working</em>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
              We import, clear, register and hand over vehicles across Kenya. Every charge is published before you pay it, and every import has a shipment ID you can follow.
            </p>
            <div className="mt-6 flex flex-wrap gap-8">
              {stats.map((s) => (
                <div key={s.v}><p className="font-display text-3xl font-semibold text-teal">{s.k}</p><p className="text-xs tracking-[0.12em] text-muted-2">{s.v.toUpperCase()}</p></div>
              ))}
            </div>
            <Link to="/about" className="mt-7 inline-flex items-center gap-2 rounded-xs bg-ink px-5 py-3 text-sm font-medium text-bone hover:bg-ink-soft">Our story and team <ArrowRight size={15} strokeWidth={1.5} /></Link>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- test drive ---------- */

export function TestDrive() {
  const { vehicles } = useStock();
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ name: "", phone: "", email: "", car: "", date: today, time: "10:00", branch: SHOWROOMS[0]?.city ?? "", note: "" });
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    setF((x) => ({ ...x, name: x.name || profile?.name || "", phone: x.phone || profile?.phone || "", email: x.email || user?.email || "" }));
  }, [profile, user]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await createLead({
        type: "Test drive",
        name: f.name.trim(),
        phone: f.phone.trim(),
        email: f.email.trim(),
        vehicle: f.car || "Not sure yet",
        when: `${f.date} ${f.time} · ${f.branch}`,
        message: f.note.trim(),
        customerUid: user?.uid,
      });
      setRef(r);
    } catch {
      setErr("We couldn't send that just now. Please check the details, or call us.");
    } finally { setBusy(false); }
  }

  return (
    <section id="test-drive" className="mt-16 bg-teal py-12 text-bone md:mt-20 md:py-16">
      <Wrap>
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Heading light eyebrow="BOOK A TEST DRIVE" lead="Pick a car, a day and a showroom. Someone from the team confirms your slot by phone.">
              See it, drive it, <em className="font-normal text-gold-bright">then decide</em>
            </Heading>
            <div className="mt-8 grid gap-3 text-sm text-teal-soft">
              {SHOWROOMS.map((s) => (
                <div key={s.city} className="flex items-start gap-3">
                  <MapPin size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold-bright" />
                  <p><span className="text-bone">{s.city.split("—")[0].replace(/,\s*$/, "").trim()}</span> · {s.hours}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-bone p-6 text-ink sm:p-7">
            {ref ? (
              <div className="flex items-start gap-3"><Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-teal" /><div><p className="font-semibold">Request received</p><p className="mt-1 text-sm text-muted">Reference <span className="font-mono">{ref}</span>. We will call {f.phone} to confirm the time.</p></div></div>
            ) : (
              <form onSubmit={submit} className="grid gap-3.5 sm:grid-cols-2">
                <label><span className={lab}>NAME</span><input className={fld} required value={f.name} onChange={set("name")} autoComplete="name" /></label>
                <label><span className={lab}>PHONE</span><input className={fld} required inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
                <label className="sm:col-span-2"><span className={lab}>EMAIL (OPTIONAL)</span><input className={fld} type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
                <label className="sm:col-span-2">
                  <span className={lab}>CAR</span>
                  {vehicles.length ? (
                    <select className={fld} value={f.car} onChange={set("car")}>
                      <option value="">Not sure yet</option>
                      {vehicles.map((v) => <option key={v.slug} value={`${v.year} ${v.make} ${v.model} (${v.id})`}>{v.year} {v.make} {v.model}</option>)}
                    </select>
                  ) : (
                    <input className={fld} placeholder="Which car are you interested in?" value={f.car} onChange={set("car")} />
                  )}
                </label>
                <label><span className={lab}>DATE</span><input className={fld} type="date" min={today} required value={f.date} onChange={set("date")} /></label>
                <label><span className={lab}>TIME</span><input className={fld} type="time" min="08:00" max="17:00" required value={f.time} onChange={set("time")} /></label>
                <label className="sm:col-span-2">
                  <span className={lab}>SHOWROOM</span>
                  <select className={fld} value={f.branch} onChange={set("branch")}>{SHOWROOMS.map((s) => <option key={s.city} value={s.city}>{s.city}</option>)}</select>
                </label>
                {err ? <p role="alert" className="text-xs text-oxide sm:col-span-2">{err}</p> : null}
                <button disabled={busy} className="rounded-xs bg-oxide py-3.5 text-sm font-medium text-bone hover:bg-oxide-deep disabled:opacity-50 sm:col-span-2">{busy ? "Sending…" : "Book my test drive"}</button>
              </form>
            )}
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- faq + contact ---------- */

export function FaqContact() {
  const picks = useMemo(() => FAQS.flatMap((g) => g.items.slice(0, 1).map((i) => ({ ...i, group: g.group }))).slice(0, 6), []);
  const [open, setOpen] = useState(0);
  const total = FAQS.reduce((n, g) => n + g.items.length, 0);
  return (
    <section id="contact" className="pt-16 md:pt-20">
      <Wrap>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Heading eyebrow="QUESTIONS" lead={`${total} answers on financing, import duty, insurance, servicing and your account.`}>
              Straight <em className="text-oxide">answers</em>
            </Heading>
            <div className="mt-7 divide-y divide-line border-y border-line">
              {picks.map((f, i) => (
                <div key={f.q}>
                  <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium">
                    {f.q}
                    <ChevronDown size={17} strokeWidth={1.5} className={"shrink-0 transition-transform " + (open === i ? "rotate-180" : "")} />
                  </button>
                  {open === i ? <p className="pb-4 text-[14px] leading-relaxed text-muted">{f.a}</p> : null}
                </div>
              ))}
            </div>
            <Link to="/faq" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-teal hover:text-ink">All {total} answers <ArrowRight size={14} strokeWidth={1.5} /></Link>
          </div>

          <div className="self-start border border-line bg-bone p-6 sm:p-7">
            <p className="text-xs tracking-[0.2em] text-oxide">TALK TO US</p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">Reach the team</h3>
            <p className="mt-2 text-[13px] text-muted">{BRAND.hours}</p>
            <div className="mt-5 grid gap-2.5">
              <a href={waLink("Hello Tesco Auto, I have a question.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xs bg-teal px-4 py-3 text-sm font-medium text-bone hover:bg-teal-deep"><WhatsAppMark className="h-[18px] w-[18px]" /> WhatsApp the sales desk</a>
              <a href={telLink()} className="flex items-center gap-3 rounded-xs border border-line-strong px-4 py-3 text-sm font-medium hover:border-ink"><Phone size={16} strokeWidth={1.5} /> {BRAND.phone}</a>
              <button type="button" onClick={openChat} className="flex items-center gap-3 rounded-xs border border-line-strong px-4 py-3 text-left text-sm font-medium hover:border-ink"><MessageCircle size={16} strokeWidth={1.5} /> Leave us a message</button>
            </div>
            <div className="mt-6 space-y-3 border-t border-line pt-5">
              {SHOWROOMS.map((s) => (
                <div key={s.city} className="text-[13px]">
                  <p className="font-semibold">{s.city}</p>
                  <p className="text-muted">{s.address} · {s.phone}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}