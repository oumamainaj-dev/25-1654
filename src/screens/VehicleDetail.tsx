import { useEffect, useMemo, useState } from "react";
import { toDate } from "../lib/time";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Play, Check, Heart, Share2, ShieldCheck, Gauge, Fuel, Cog, Users, Calendar,
  Ship, Truck, Calculator, ArrowRight, Repeat2, Star, MapPin, ChevronRight,
} from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import RouteMap from "../components/RouteMap";
import VehicleCard from "../components/VehicleCard";
import { Button, Chip, Photo, Section, SectionHead, Field, inputCls, selectCls, Stars, StatusDot, Eyebrow } from "../components/ui";
import { kes, kesShort, PHOTO, realPhoto } from "../data/vehicles";
import { LENDERS, CORRIDORS, SHOWROOMS } from "../data/site";
import { useVehicles } from "../hooks/useVehicles";
import { useShipments, useVehicleReviews, useMyProfile, useImportCharges } from "../hooks/useDashboardData";
import { useAuth } from "../context/AuthContext";
import { useWishlistActions } from "../context/WishlistContext";
import { AlertButton } from "../components/AlertButtons";
import { useCompare } from "../lib/compare";
import { createLead, type LeadType } from "../services/leads.service";
import { createReview } from "../services/reviews.service";
import { shareLink } from "../lib/clipboard";
import { waLink } from "../lib/contact";
import { isDealActive, effectivePrice, dealSaving, dealDaysLeft } from "../lib/deals";

const DELIVERY = [
  { place: "Westlands showroom pickup", fee: 0, days: "Same day" },
  { place: "Anywhere in Nairobi", fee: 6500, days: "24 hrs" },
  { place: "Kiambu Road workshop", fee: 0, days: "Same day" },
  { place: "Nakuru / Eldoret", fee: 18000, days: "2 days" },
  { place: "Kisumu", fee: 24000, days: "2–3 days" },
  { place: "Mombasa", fee: 32000, days: "3 days" },
];

function Gallery({ shots: rawShots, name, slug }: { shots: string[]; name: string; slug: string }) {
  const real = rawShots.map(realPhoto).filter(Boolean);
  const shots = real.length ? real : [""];
  const [i, setI] = useState(0);
  const [shareMsg, setShareMsg] = useState("");
  const wish = useWishlistActions();
  const saved = wish.has(slug);
  async function share() {
    const r = await shareLink(name + " — Tesco Auto", window.location.href);
    setShareMsg(r === "copied" ? "Link copied" : r === "shared" ? "Shared" : "");
    if (r !== "failed") setTimeout(() => setShareMsg(""), 2200);
  }
  return (
    <div>
      <div className="relative overflow-hidden rounded-card border border-border bg-card">
        <Photo id={shots[i]} w={1400} h={900} alt={name} className="aspect-[16/10]" />
        <div className="absolute top-4 left-4 flex gap-2">
          <Chip tint="bg-card/95" text="text-ink">
            {real.length ? `Photo ${i + 1} of ${real.length}` : "Photos coming soon"}
          </Chip>
        </div>
        <div className="absolute right-4 bottom-4 flex gap-2">
          <button
            type="button"
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            aria-pressed={saved}
            onClick={() => { wish.toggle(slug).catch(() => {}); }}
            className={"flex h-10 w-10 items-center justify-center rounded-pill border bg-card hover:border-flame hover:text-flame " + (saved ? "border-flame text-flame" : "border-border text-ink")}
          >
            <Heart strokeWidth={1.75} className={"h-4 w-4 " + (saved ? "fill-current" : "")} />
          </button>
          <button
            type="button"
            aria-label="Share"
            onClick={share}
            className="flex h-10 items-center justify-center gap-1.5 rounded-pill border border-border bg-card px-3 text-ink hover:border-ink"
          >
            <Share2 strokeWidth={1.75} className="h-4 w-4" />
            {shareMsg ? <span className="font-mono text-[10px]">{shareMsg}</span> : null}
          </button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-3">
        {shots.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setI(idx)}
            className={
              "overflow-hidden rounded-md border " + (i === idx ? "border-ink" : "border-border hover:border-faint")
            }
          >
            <Photo id={s} w={300} h={220} alt={name + " view " + (idx + 1)} className="aspect-[4/3]" />
          </button>
        ))}
        <a
          href={waLink("Hello Tesco Auto, please send me a video walkaround of the " + name + " (" + slug + ").")}
          target="_blank"
          rel="noopener noreferrer"
          className="relative overflow-hidden rounded-md border border-border bg-ink"
          aria-label="Request a video walkaround on WhatsApp"
        >
          <Photo id={shots[1] ?? shots[0]} w={300} h={220} alt="Request a video walkaround" className="aspect-[4/3]" imgClass="opacity-45" />
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            <Play strokeWidth={2} className="h-5 w-5 text-white" />
            <span className="font-mono text-[9px] tracking-tight text-paper-deep">Video on WhatsApp</span>
          </span>
        </a>
      </div>
    </div>
  );
}

function FinanceCalculator({ price }: { price: number }) {
  const [lender, setLender] = useState(LENDERS[0].name);
  const [depositPct, setDepositPct] = useState(20);
  const [months, setMonths] = useState(48);
  const L = LENDERS.find((l) => l.name === lender) ?? LENDERS[0];

  const emi = useMemo(() => {
    const principal = price * (1 - depositPct / 100);
    const r = L.rate / 100 / 12;
    const m = Math.pow(1 + r, months);
    return Math.round((principal * r * m) / (m - 1));
  }, [price, depositPct, months, L.rate]);

  const principal = Math.round(price * (1 - depositPct / 100));
  const totalPaid = emi * months;

  return (
    <div className="rounded-card border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <p className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-tight text-ink">
          <Calculator strokeWidth={1.75} className="h-4 w-4 text-sky" /> Financing calculator
        </p>
        <Chip tint="bg-sky-soft" text="text-sky">
          {L.rate}% p.a.
        </Chip>
      </div>
      <div className="space-y-4 px-5 py-5">
        <Field label="Lender">
          <select value={lender} onChange={(e) => setLender(e.target.value)} className={selectCls}>
            {LENDERS.map((l) => (
              <option key={l.name}>{l.name}</option>
            ))}
          </select>
        </Field>

        <div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Deposit</span>
            <span className="font-mono text-[13px] text-ink">
              {depositPct}% · {kesShort(price * (depositPct / 100))}
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={60}
            step={5}
            value={depositPct}
            onChange={(e) => setDepositPct(Number(e.target.value))}
            className="mt-2 h-1.5 w-full appearance-none rounded-pill bg-paper-deep accent-sky"
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Term</span>
            <span className="font-mono text-[13px] text-ink">{months} months</span>
          </div>
          <div className="mt-2 flex gap-2">
            {[12, 24, 36, 48, 60, 72].map((m) => (
              <button
                key={m}
                type="button"
                disabled={m > L.maxTerm}
                onClick={() => setMonths(m)}
                className={
                  "flex-1 rounded-md border py-2 font-mono text-[11px] disabled:opacity-35 " +
                  (months === m ? "border-ink bg-ink text-paper" : "border-border text-ink-soft hover:bg-paper-deep")
                }
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md bg-sky-soft px-4 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-sky">Monthly instalment</p>
          <p className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">{kes(emi)}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-sky/15 pt-3 font-mono text-[11px] text-sky">
            <span>Financed {kesShort(principal)}</span>
            <span className="text-right">Total {kesShort(totalPaid)}</span>
          </div>
        </div>

        <p className="font-mono text-[10px] leading-relaxed text-faint">
          Indicative only. Final rate depends on the lender's credit assessment and excludes insurance,
          tracking device and excise on facility fees.
        </p>
        <Button to="/financing" variant="sky" className="w-full">
          Apply for this facility <ArrowRight strokeWidth={2} className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function TradeIn({ price, vehicleLabel }: { price: number; vehicleLabel: string }) {
  const [year, setYear] = useState("2016");
  const [model, setModel] = useState("Toyota Axio");
  const [mileage, setMileage] = useState("120000");
  const [done, setDone] = useState(false);
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const [tName, setTName] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tRef, setTRef] = useState("");
  const [tBusy, setTBusy] = useState(false);
  const [tErr, setTErr] = useState("");
  useEffect(() => {
    setTName((x) => x || profile?.name || "");
    setTPhone((x) => x || profile?.phone || "");
  }, [profile]);

  const low = 780000 + (Number(year) - 2010) * 62000 - Number(mileage) / 40;
  const high = low * 1.14;

  return (
    <div className="rounded-card border border-border bg-paper-deep">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <p className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-tight text-ink">
          <Repeat2 strokeWidth={1.75} className="h-4 w-4 text-clay" /> Trade-in estimator
        </p>
        <Chip tint="bg-clay-soft" text="text-clay">
          Indicative range
        </Chip>
      </div>
      <div className="space-y-3 px-5 py-5">
        <Field label="Your current car">
          <input value={model} onChange={(e) => setModel(e.target.value)} className={inputCls} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Year">
            <select value={year} onChange={(e) => setYear(e.target.value)} className={selectCls}>
              {["2010", "2012", "2014", "2016", "2018", "2020", "2022"].map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </Field>
          <Field label="Mileage (km)">
            <input value={mileage} onChange={(e) => setMileage(e.target.value)} className={inputCls} />
          </Field>
        </div>

        {done ? (
          <div className="rounded-md border border-clay/25 bg-clay-soft px-4 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-clay">Estimated trade-in value</p>
            <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink">
              {kesShort(Math.max(low, 180000))} – {kesShort(Math.max(high, 240000))}
            </p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-clay">
              Applied to this car you'd finance {kesShort(Math.max(price - high, 0))}. Book a 40-minute
              inspection at Kiambu Road to convert this into a written 14-day offer.
            </p>
            {tRef ? (
              <p className="mt-4 rounded-md bg-card p-3 font-mono text-[11px] leading-relaxed text-ink">
                Inspection requested. Reference <strong>{tRef}</strong> — we'll call you to set the time.
              </p>
            ) : (
              <form
                className="mt-4 grid gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setTBusy(true);
                  setTErr("");
                  try {
                    setTRef(
                      await createLead({
                        type: "Trade-in",
                        name: tName,
                        phone: tPhone,
                        email: user?.email ?? undefined,
                        vehicle: `${year} ${model} · ${Number(mileage).toLocaleString()} km → toward ${vehicleLabel}`,
                        when: "Inspection to be scheduled",
                        amount: Math.round(Math.max(low, 180000)),
                        customerUid: user?.uid,
                      }),
                    );
                  } catch {
                    setTErr("Couldn't send that. Please try again.");
                  } finally {
                    setTBusy(false);
                  }
                }}
              >
                <input required value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Your name" className={inputCls} />
                <input required value={tPhone} onChange={(e) => setTPhone(e.target.value)} placeholder="Phone, +254…" className={inputCls} />
                {tErr ? <p className="text-xs text-flame">{tErr}</p> : null}
                <Button type="submit" variant="ink" size="sm" disabled={tBusy}>{tBusy ? "Sending…" : "Book the inspection"}</Button>
              </form>
            )}
          </div>
        ) : (
          <Button onClick={() => setDone(true)} variant="ink" className="w-full">
            Estimate my trade-in
          </Button>
        )}
      </div>
    </div>
  );
}


type RequestMode = Extract<LeadType, "Reservation" | "Purchase" | "Test drive">;

/** Real reserve / buy / test-drive request. Creates a lead the dealer sees instantly in Admin → Leads,
 *  and (when signed in) shows up under My garage → Bookings. No payment is taken on the site: the customer
 *  is given the reference to pay by M-Pesa Paybill / bank, exactly as the page already states. */
function RequestPanel({ mode, v, onClose }: { mode: RequestMode; v: { id: string; slug: string; year: number; make: string; model: string; price: number }; onClose: () => void }) {
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [branch, setBranch] = useState(SHOWROOMS[0].city);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");

  // Prefill from the signed-in customer's profile, but never overwrite what they've typed.
  useEffect(() => {
    setName((x) => x || profile?.name || "");
    setPhone((x) => x || profile?.phone || "");
    setEmail((x) => x || profile?.email || user?.email || "");
  }, [profile, user]);

  const label = `${v.year} ${v.make} ${v.model} (${v.id})`;
  const amount = mode === "Reservation" ? 50000 : mode === "Purchase" ? v.price : undefined;
  const today = new Date().toISOString().slice(0, 10);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await createLead({
        type: mode,
        name,
        email,
        phone,
        vehicle: label,
        when: mode === "Test drive" ? `${date} ${time} · ${branch}` : mode === "Reservation" ? "Deposit pending" : "Payment pending",
        message: note,
        amount,
        customerUid: user?.uid,
      });
      setRef(r);
    } catch {
      setError("We couldn't send that just now. Please check your connection and try again, or call us.");
    } finally {
      setBusy(false);
    }
  }

  const title = mode === "Reservation" ? "Reserve this car" : mode === "Purchase" ? "Buy online" : "Book a test drive";

  if (ref) {
    return (
      <div className="rounded-card border border-acacia bg-acacia-soft p-5">
        <Check strokeWidth={2} className="h-6 w-6 text-acacia" />
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-acacia">Request received</p>
        <p className="mt-1 font-display text-2xl font-semibold text-ink">{ref}</p>
        {mode === "Reservation" ? (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            To hold the car for 7 days, pay the KES 50,000 refundable deposit by M-Pesa Paybill <strong>400 200</strong>, account <strong>{ref}</strong>. Our team will call you to confirm.
          </p>
        ) : mode === "Purchase" ? (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            We'll send a proforma invoice for {kes(v.price)} and the bank / M-Pesa payment details to {email || "your email"}, and call to confirm before any money moves.
          </p>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">We'll call {phone} to confirm your slot at {branch}.</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {user ? <Button to="/account/bookings" variant="ink" size="sm">View in My garage</Button> : null}
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-card border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold tracking-tight text-ink">{title}</p>
        <button type="button" onClick={onClose} className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted hover:text-ink">Cancel</button>
      </div>
      <p className="mt-1 font-mono text-[11px] text-muted">{label}</p>
      <div className="mt-4 grid gap-3">
        <Field label="Full name"><input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone"><input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+254…" className={inputCls} /></Field>
          <Field label="Email"><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></Field>
        </div>
        {mode === "Test drive" ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Preferred date"><input required type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} /></Field>
              <Field label="Time"><input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputCls} /></Field>
            </div>
            <Field label="Branch">
              <select value={branch} onChange={(e) => setBranch(e.target.value)} className={selectCls}>
                {SHOWROOMS.map((b) => <option key={b.city}>{b.city}</option>)}
              </select>
            </Field>
          </>
        ) : null}
        <Field label="Notes (optional)"><input value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} /></Field>
      </div>
      {error ? <p className="mt-3 text-xs text-flame">{error}</p> : null}
      <Button type="submit" disabled={busy} variant="flame" className="mt-4 w-full">
        {busy ? "Sending…" : mode === "Reservation" ? "Request reservation" : mode === "Purchase" ? "Request purchase" : "Request test drive"}
      </Button>
      <p className="mt-3 font-mono text-[10px] leading-relaxed text-faint">
        No payment is taken on this page. We confirm with you first.
      </p>
    </form>
  );
}

function Reviews({ slug, name }: { slug: string; name: string }) {
  const reviews = useVehicleReviews(slug);
  const { user } = useAuth();
  const { profile } = useMyProfile(user?.uid);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      await createReview({
        vehicleSlug: slug,
        uid: user.uid,
        name: (profile?.name || user.email?.split("@")[0] || "Customer").trim(),
        rating: stars,
        text: text.trim(),
      });
      setText("");
      setOpen(false);
    } catch {
      setError("Couldn't post your review. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const when = (v: unknown) => {
    const d = toDate(v);
    return d ? d.toLocaleDateString("en-KE", { month: "short", year: "numeric" }) : "Just now";
  };

  return (
    <div>
      <SectionHead
        eyebrow="Owner reviews"
        title={reviews.length ? `${avg.toFixed(1)} out of 5, from ${reviews.length} review${reviews.length === 1 ? "" : "s"}` : "No reviews yet"}
        action={
          <Button variant="outline" size="sm" onClick={() => (user ? setOpen(!open) : navigate("/account"))}>
            {user ? "Write a review" : "Sign in to review"}
          </Button>
        }
      />
      {open ? (
        <form onSubmit={submit} className="mt-6 rounded-card border border-border bg-card p-5">
          <p className="font-display text-sm font-semibold text-ink">Your review of the {name}</p>
          <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} star${n === 1 ? "" : "s"}`} onClick={() => setStars(n)} className="p-0.5">
                <Star strokeWidth={1.75} className={"h-6 w-6 " + (n <= stars ? "fill-current text-gold" : "text-border")} />
              </button>
            ))}
          </div>
          <textarea required minLength={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="What was it like to own, buy or view this car?" className={inputCls + " mt-3 h-24 py-3"} />
          {error ? <p className="mt-2 text-xs text-flame">{error}</p> : null}
          <div className="mt-3 flex gap-2">
            <Button type="submit" disabled={busy} size="sm">{busy ? "Posting…" : "Post review"}</Button>
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      ) : null}
      {reviews.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="flex flex-col rounded-card border border-border bg-card p-5">
              <div className="flex items-center gap-2">
                <Stars n={r.rating} />
                <span className="font-mono text-[10px] text-faint">{when(r.createdAt)}</span>
              </div>
              <blockquote className="mt-3 flex-1 text-[13px] leading-relaxed text-ink-soft">"{r.text}"</blockquote>
              <figcaption className="mt-4 flex items-center gap-2 border-t border-border-soft pt-3">
                <Star strokeWidth={2} className="h-3.5 w-3.5 text-gold" />
                <span className="text-[13px] font-medium tracking-tight text-ink">{r.name}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-card border border-border bg-card p-5 text-sm text-muted">
          Nobody has reviewed this car yet. If you've viewed, driven or owned one, be the first.
        </p>
      )}
    </div>
  );
}

function CompareButton({ slug }: { slug: string }) {
  const c = useCompare();
  const on = c.has(slug);
  return (
    <button type="button" onClick={() => c.toggle(slug)} className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-ink-soft px-4 py-2.5 text-sm text-paper hover:bg-white/10">
      {on ? "Remove from compare" : "Add to compare"}
    </button>
  );
}

export default function VehicleDetail() {
  const { slug } = useParams();
  // Live data — was: const v = bySlug(slug ?? "")
  const { vehicles, loading } = useVehicles();
  const { shipments } = useShipments();
  const { charges } = useImportCharges();
  const [request, setRequest] = useState<RequestMode | null>(null);
  const baseVehicle = vehicles.find((x) => x.slug === slug);
  // Everything below (finance, invoices, requests) uses the price the customer actually pays today.
  const v = baseVehicle ? { ...baseVehicle, price: effectivePrice(baseVehicle) } : undefined;
  const dealOn = baseVehicle ? isDealActive(baseVehicle) : false;
  const daysLeft = baseVehicle ? dealDaysLeft(baseVehicle) : null;

  // The static bySlug() always fell back to vehicles[0]; live data can
  // genuinely still be loading, or the slug can genuinely not exist, so
  // both states need real handling instead of a silent fallback vehicle.
  if (loading) {
    return (
      <SiteLayout>
        <Section className="py-24 text-center text-sm text-muted">Loading vehicle…</Section>
      </SiteLayout>
    );
  }
  if (!v) {
    return (
      <SiteLayout>
        <Section className="py-24 text-center">
          <p className="text-sm text-muted">We couldn't find that vehicle — it may have been sold or removed.</p>
          <Button to="/vehicles" variant="outline" size="sm" className="mt-4">
            Browse all vehicles
          </Button>
        </Section>
      </SiteLayout>
    );
  }

  const imported = v.origin !== "Locally used";
  // Use a real booked shipment for this unit if one exists; otherwise show the corridor it will travel.
  const firstWord = v.model.split(" ")[0];
  const shipment = shipments.find((s) => s.vehicle.includes(v.make) && s.vehicle.includes(firstWord));
  const corridor = CORRIDORS.find((c) => c.origin.includes(v.origin)) ?? CORRIDORS[1];
  const related = vehicles.filter((x) => x.id !== v.id && x.klass === v.klass).slice(0, 3);
  const dutyTotal = charges.reduce((s, c) => s + c.amount, 0);

  const specs = [
    { Icon: Calendar, label: "Year", value: String(v.year) },
    { Icon: Gauge, label: "Mileage", value: v.mileage.toLocaleString() + " km" },
    { Icon: Fuel, label: "Fuel", value: v.fuel },
    { Icon: Cog, label: "Gearbox", value: v.gearbox },
    { Icon: Users, label: "Seats", value: String(v.seats) },
    { Icon: Ship, label: "Sourced", value: v.origin },
  ];

  const fullSpecs = [
    ["Engine", v.engine],
    ["Drivetrain", v.drive],
    ["Body style", v.body],
    ["Exterior colour", v.colour],
    ["Consumption", v.consumption],
    ["Safety rating", "★".repeat(v.safety) + " (" + v.safety + "/5)"],
    ...(v.modelCode ? [["Model code", v.modelCode]] : []),
    ...(v.chassis ? [["Chassis no.", v.chassis]] : []),
    ["Stock number", v.id],
    ["Duty status", imported ? "Assessed, payable on clearing" : "Paid, Kenyan-registered"],
  ];

  return (
    <SiteLayout>
      {/* Breadcrumb + title */}
      <div className="border-b border-border bg-paper-deep px-6 py-8 md:px-10">
        <div className="mx-auto max-w-[1220px]">
          <nav className="flex items-center gap-1.5 font-mono text-[11px] tracking-tight text-muted">
            <Link to="/" className="hover:text-ink">Home</Link>
            <ChevronRight strokeWidth={1.5} className="h-3 w-3" />
            <Link to="/vehicles" className="hover:text-ink">Vehicles</Link>
            <ChevronRight strokeWidth={1.5} className="h-3 w-3" />
            <span className="text-ink">{v.make} {v.model}</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Chip tint="bg-card" text="text-ink">
                  <StatusDot status={v.status} /> {v.status}
                </Chip>
                <Chip tint="bg-flame-soft" text="text-flame">{v.klass}</Chip>
                {v.lifestyles.map((l) => (
                  <Chip key={l} tint="bg-card" text="text-muted">{l}</Chip>
                ))}
              </div>
              <h1 className="mt-4 font-display text-4xl leading-[1.02] font-semibold tracking-tight text-ink md:text-[3.1rem]">
                {v.year} {v.make} {v.model}
              </h1>
              <div className="mt-3 flex items-center gap-3">
                <span className="font-mono text-[11px] text-muted">
                  Stock {v.id}
                </span>
              </div>
            </div>
            <div className="text-left md:text-right">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Price, duty included</p>
              <p className="font-display text-4xl font-semibold tracking-tight text-flame">{kes(v.price)}</p>
              {dealOn && baseVehicle ? (
                <p className="mt-1 font-mono text-[11px] text-muted">
                  <span className="line-through">{kes(baseVehicle.price)}</span>
                  <span className="ml-2 font-semibold text-flame">Save {kes(dealSaving(baseVehicle))}</span>
                  {daysLeft !== null ? <span className="ml-2">· ends in {daysLeft} {daysLeft === 1 ? "day" : "days"}</span> : null}
                </p>
              ) : null}
              <p className="mt-1 font-mono text-[11px] text-muted">
                or from {kes(Math.round((v.price * 0.8 * 0.0125 * Math.pow(1.0113, 48)) / (Math.pow(1.0113, 48) - 1)))}/month
              </p>
            </div>
          </div>
        </div>
      </div>

      <Section className="pt-10">
        <div className="grid gap-8 lg:grid-cols-[1.65fr_1fr]">
          {/* Left column */}
          <div className="space-y-10">
            <Gallery shots={v.gallery} name={v.make + " " + v.model} slug={v.slug} />

            <div className="rounded-card border border-border bg-card p-6">
              <p className="font-display text-lg leading-snug font-medium tracking-tight text-ink">{v.blurb}</p>
              <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-border sm:grid-cols-3 lg:grid-cols-6">
                {specs.map((s) => {
                  const Icon = s.Icon;
                  return (
                    <div key={s.label} className="bg-card px-4 py-4">
                      <Icon strokeWidth={1.5} className="h-4 w-4 text-faint" />
                      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{s.label}</p>
                      <p className="mt-0.5 text-[13px] font-medium tracking-tight text-ink">{s.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Specs + features */}
            <div>
              <SectionHead eyebrow="Specification" title="Everything on the sheet" />
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div className="overflow-hidden rounded-card border border-border bg-card">
                  {fullSpecs.map(([k, val], i) => (
                    <div
                      key={k}
                      className={
                        "flex items-baseline justify-between gap-4 px-5 py-3.5 " +
                        (i > 0 ? "border-t border-border-soft" : "")
                      }
                    >
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{k}</span>
                      <span className="text-right text-[13px] font-medium tracking-tight text-ink">{val}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-card border border-border bg-card p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Fitted features</p>
                  <ul className="mt-4 grid gap-2.5">
                    {v.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[13px] tracking-tight text-ink-soft">
                        <Check strokeWidth={2} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-acacia" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-start gap-2.5 rounded-md bg-acacia-soft px-4 py-3">
                    <ShieldCheck strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0 text-acacia" />
                    <p className="font-mono text-[11px] leading-relaxed text-acacia">
                      Warranty and roadside cover terms are confirmed in writing before you buy.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping & delivery */}
            <div>
              <SectionHead
                eyebrow="Shipping & delivery"
                title={imported ? "Landed from " + v.origin : "Already in Kenya, plates on"}
                lead={
                  imported
                    ? "This unit comes through our own clearing desk at Mombasa. Track it from the day it's booked."
                    : "Locally registered, logbook clean. Delivery is a truck ride, not a shipping line."
                }
              />
              <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
                {imported ? (
                  <RouteMap
                    origin={shipment?.origin ?? corridor.origin}
                    vessel={shipment?.vessel ?? "Vessel assigned on booking"}
                    stage={shipment?.stage ?? 0}
                    eta={shipment?.eta ?? corridor.days}
                  />
                ) : (
                  <div className="overflow-hidden rounded-card border border-border">
                    <Photo id={PHOTO.suvRoad} w={900} h={620} alt="Covered transport delivery" className="aspect-[3/2]" />
                  </div>
                )}
                <div className="overflow-hidden rounded-card border border-border bg-card">
                  <div className="flex items-center gap-2 border-b border-border px-5 py-4">
                    <Truck strokeWidth={1.75} className="h-4 w-4 text-acacia" />
                    <p className="font-display text-sm font-semibold tracking-tight text-ink">Delivery options</p>
                  </div>
                  {DELIVERY.map((d, i) => (
                    <div
                      key={d.place}
                      className={"flex items-center justify-between px-5 py-3 " + (i > 0 ? "border-t border-border-soft" : "")}
                    >
                      <div>
                        <p className="text-[13px] tracking-tight text-ink">{d.place}</p>
                        <p className="font-mono text-[10px] text-muted">{d.days}</p>
                      </div>
                      <span className="font-mono text-[12px] text-ink">{d.fee === 0 ? "Free" : kes(d.fee)}</span>
                    </div>
                  ))}
                  {imported ? (
                    <div className="bg-paper-deep px-5 py-4">
                      <p className="font-mono text-[11px] leading-relaxed text-muted">
                        Import charges on this unit assess at roughly{" "}
                        <span className="text-ink">{kesShort(dutyTotal)}</span> (KRA duty, excise, VAT, IDF, RDL,
                        KPA handling, marine insurance, NTSA and clearing).
                      </p>
                      <Link
                        to="/shipping"
                        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-flame hover:text-flame-deep"
                      >
                        See the full breakdown <ArrowRight strokeWidth={2} className="h-3 w-3" />
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Reviews */}
            <Reviews slug={v.slug} name={v.make + " " + v.model} />
          </div>

          {/* Sticky buy rail */}
          <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-card border border-ink bg-ink p-5 text-paper">
              <Eyebrow className="text-flame">Reserve or buy online</Eyebrow>
              <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-white">{kes(v.price)}</p>
              <p className="mt-1 font-mono text-[11px] text-paper-deep">
                KES 50,000 refundable deposit holds it for 7 days.
              </p>
              <div className="mt-5 space-y-2.5">
                <Button variant="flame" className="w-full" onClick={() => setRequest("Reservation")}>
                  Reserve this car
                </Button>
                <Button variant="soft" className="w-full bg-transparent text-white hover:bg-white/10" onClick={() => setRequest("Purchase")}>
                  Buy online — full payment
                </Button>
                <Button variant="soft" className="w-full bg-transparent text-white hover:bg-white/10" onClick={() => setRequest("Test drive")}>
                  Book a test drive
                </Button>
                <AlertButton label={`${v.year} ${v.make} ${v.model}`} slug={v.slug} suggested={v.price} button="Alert me if the price drops" className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-ink-soft px-4 py-2.5 text-sm text-paper hover:bg-white/10" />
                <CompareButton slug={v.slug} />
              </div>
              <div className="mt-5 space-y-2 border-t border-ink-soft pt-4 font-mono text-[10px] text-faint">
                <p className="flex items-center gap-2">
                  <ShieldCheck strokeWidth={1.5} className="h-3.5 w-3.5 text-acacia" /> M-Pesa Paybill 400 200 or bank escrow
                </p>
                <p className="flex items-center gap-2">
                  <MapPin strokeWidth={1.5} className="h-3.5 w-3.5 text-gold-bright" /> Viewing at Westlands & Kiambu Road
                </p>
              </div>
            </div>

            {request ? <RequestPanel key={request} mode={request} v={v} onClose={() => setRequest(null)} /> : null}

            <FinanceCalculator price={v.price} />
            <TradeIn price={v.price} vehicleLabel={`${v.year} ${v.make} ${v.model}`} />
          </aside>
        </div>
      </Section>

      <Section className="pt-20">
        <SectionHead
          eyebrow="Similar stock"
          title={"Other " + v.klass.toLowerCase() + " units"}
          action={<Button to="/vehicles" variant="outline" size="sm">All vehicles</Button>}
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <VehicleCard key={r.id} v={r} />
          ))}
        </div>
      </Section>
    </SiteLayout>
  );
}