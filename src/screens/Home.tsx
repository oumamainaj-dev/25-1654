import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search, ArrowRight, ArrowLeft, CalendarCheck, Landmark, Truck,
  ChevronRight, Sparkles, Calculator, ShieldCheck,
} from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import VehicleCard from "../components/VehicleCard";
import RouteMap from "../components/RouteMap";
import { Button, Chip, Eyebrow, Photo, Section, SectionHead, Field, selectCls } from "../components/ui";
import { PHOTO, KLASS_META, LIFESTYLE_META, kes, kesShort, realPhoto, type Klass, type Lifestyle, type Vehicle } from "../data/vehicles";
import { isDealActive, effectivePrice, dealPercent, dealDaysLeft } from "../lib/deals";
import { CORRIDORS, SHOWROOMS } from "../data/site";
import { useVehicles } from "../hooks/useVehicles";
import { useShipments } from "../hooks/useDashboardData";

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];
const BUDGETS = ["Under KES 1.5M", "1.5M – 3M", "3M – 6M", "6M – 10M", "Above KES 10M"];
/** [min, max] in KES for each BUDGETS entry (0 = no bound). */
const BUDGET_RANGES: [number, number][] = [[0, 1500000], [1500000, 3000000], [3000000, 6000000], [6000000, 10000000], [10000000, 0]];

function QuickSearch() {
  const nav = useNavigate();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [budget, setBudget] = useState("");
  const { vehicles } = useVehicles();
  const makes = Array.from(new Set(vehicles.map((v) => v.make))).sort();
  return (
    <div className="rounded-card border border-border bg-card p-5 shadow-lift">
      <div className="flex items-center justify-between gap-4">
        <p className="font-display text-sm font-semibold tracking-tight text-ink">Find your car</p>
        <span className="font-mono text-[10px] tracking-tight text-muted">
          {vehicles.length} {vehicles.length === 1 ? "unit" : "units"} in stock · live
        </span>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-[1.1fr_1.1fr_0.8fr_1.1fr_auto]">
        <Field label="Make">
          <select value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }} className={selectCls}>
            <option value="">Any make</option>
            {makes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Model">
          <select value={model} onChange={(e) => setModel(e.target.value)} className={selectCls}>
            <option value="">Any model</option>
            {Array.from(new Set(vehicles.filter((v) => !make || v.make === make).map((v) => v.model))).map((m) => (
                <option key={m}>{m}</option>
              ))}
          </select>
        </Field>
        <Field label="Year from">
          <select value={year} onChange={(e) => setYear(e.target.value)} className={selectCls}>
            <option value="">Any</option>
            {YEARS.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </Field>
        <Field label="Budget">
          <select value={budget} onChange={(e) => setBudget(e.target.value)} className={selectCls}>
            <option value="">Any budget</option>
            {BUDGETS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>
        <div className="flex items-end">
          <Button size="md" className="w-full md:w-auto" onClick={() => {
            const p = new URLSearchParams();
            if (make) p.set("make", make);
            if (model) p.set("q", model);
            if (year) p.set("minYear", year);
            const range = BUDGET_RANGES[BUDGETS.indexOf(budget)];
            if (range?.[0]) p.set("minPrice", String(range[0]));
            if (range?.[1]) p.set("maxPrice", String(range[1]));
            nav("/vehicles" + (p.toString() ? "?" + p.toString() : ""));
          }}>
            <Search strokeWidth={2} className="h-4 w-4" /> Search stock
          </Button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-soft pt-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">Popular</span>
        {([
          ["Prado", "?q=Prado"],
          ["RAV4 Hybrid", "?q=RAV4&fuel=Hybrid"],
          ["Hilux", "?q=Hilux"],
          ["Under 1.5M", "?maxPrice=1500000"],
          ["Ex-Dubai", "?origin=Dubai"],
        ] as const).map(([p, qs]) => (
          <Link
            key={p}
            to={"/vehicles" + qs}
            className="rounded-pill border border-border px-2.5 py-1 font-mono text-[10px] tracking-tight text-ink-soft hover:border-ink hover:bg-paper-deep"
          >
            {p}
          </Link>
        ))}
      </div>
    </div>
  );
}

const SLIDE_MS = 6500;

function Ticket({ v }: { v: Vehicle }) {
  const deal = isDealActive(v);
  const cut = "calc(100% - 92px)";
  const mask = `radial-gradient(circle 11px at 0 ${cut}, transparent 98%, #000) , radial-gradient(circle 11px at 100% ${cut}, transparent 98%, #000)`;
  return (
    <Link
      to={"/vehicles/" + v.slug}
      aria-label={`View ${v.year} ${v.make} ${v.model}`}
      className="group block w-full max-w-[340px] rotate-[2deg] bg-paper text-ink shadow-lift transition-transform hover:rotate-0"
      style={{ WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: "source-in", maskComposite: "intersect", borderRadius: 14 }}
    >
      <div className="relative">
        <Photo id={realPhoto(v.photo)} w={680} h={460} alt={`${v.make} ${v.model}`} className="aspect-[4/3]" />
        {deal ? (
          <span className="absolute top-3 left-3 rounded-md bg-flame px-2 py-1 font-mono text-[10px] font-semibold tracking-tight text-paper">
            HOT DEAL · −{dealPercent(v)}%
          </span>
        ) : null}
      </div>
      <div className="px-5 pt-4 pb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Stock {v.id} · {v.year}</p>
        <p className="mt-1 font-display text-xl leading-tight font-semibold tracking-tight">{v.make} {v.model}</p>
        <p className="mt-2 flex items-baseline gap-2 font-mono text-lg tracking-tight text-flame">
          {kes(effectivePrice(v))}
          {deal ? <span className="text-[12px] text-faint line-through">{kes(v.price)}</span> : null}
        </p>
      </div>
      <div className="flex h-[92px] items-center justify-between border-t border-dashed border-border px-5">
        <div className="font-mono text-[11px] leading-relaxed tracking-tight text-muted">
          <p>{v.origin} · {(v.mileage / 1000).toFixed(0)}k km</p>
          <p>{v.fuel} · {v.gearbox}</p>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] tracking-tight text-ink group-hover:text-flame">
          View <ArrowRight strokeWidth={2} className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

function Hero() {
  const { vehicles: stock } = useVehicles();
  const deals = useMemo(
    () => stock.filter((v) => isDealActive(v)).sort((a, b) => dealPercent(b) - dealPercent(a)),
    [stock],
  );
  const slides = useMemo(() => {
    const list: { key: string; photo: string; chip: string; lines: [string, string]; copy: string; to: string; cta: string; to2: string; cta2: string }[] = [
      {
        key: "duty",
        photo: PHOTO.showroom,
        chip: stock.length ? `${stock.length} vehicle${stock.length === 1 ? "" : "s"} in stock` : "Imports from Japan, Dubai & South Africa",
        lines: ["Every shilling of duty,", "printed before you pay it."],
        copy: "We import from Yokohama, Jebel Ali and Durban and clear at Mombasa ourselves. Work out the exact KRA duty on any car before you commit.",
        to: "/vehicles", cta: "Browse all stock",
        to2: "/shipping#duty-calculator", cta2: "Duty calculator",
      },
    ];
    if (deals.length) {
      list.push({
        key: "deals",
        photo: PHOTO.blackCar,
        chip: `${deals.length} hot deal${deals.length === 1 ? "" : "s"} live`,
        lines: ["Prices we have already", "taken down for you."],
        copy: `Right now ${deals.length} car${deals.length === 1 ? " is" : "s are"} priced below list, up to ${dealPercent(deals[0])}% off. Deals end on the date shown, so look early.`,
        to: "/vehicles?deals=1", cta: "See hot deals",
        to2: "/financing", cta2: "Check financing",
      });
    }
    list.push({
      key: "ship",
      photo: PHOTO.suvRoad,
      chip: "Nairobi · Mombasa · Kisumu",
      lines: ["Watch your car", "cross the ocean."],
      copy: "Every imported unit gets a shipment ID. Enter it to follow the vessel and see which stage your car has reached.",
      to: "/shipping", cta: "Track a shipment",
      to2: "/vehicles", cta2: "Browse stock",
    });
    return list;
  }, [stock.length, deals]);

  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  const cur = i % n;
  useEffect(() => {
    if (paused || n < 2) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % n), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [i, paused, n]);

  const lead = deals[0] ?? stock[0];
  const s = slides[cur];

  return (
    <div className="relative bg-ink" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {slides.map((sl, idx) => (
        <Photo
          key={sl.key}
          id={sl.photo}
          w={1800}
          h={1000}
          alt=""
          className={"absolute inset-0 h-full w-full transition-opacity duration-700 " + (idx === cur ? "opacity-100" : "opacity-0")}
          imgClass="opacity-55"
        />
      ))}
      <div className="relative px-6 pt-16 pb-40 md:px-10 md:pt-24 md:pb-44">
        <div className="mx-auto grid max-w-[1220px] items-center gap-10 lg:grid-cols-[1.35fr_1fr]">
          <div aria-live="polite">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tint="bg-flame" text="text-white">
                <Sparkles strokeWidth={2} className="h-3 w-3" /> {s.chip}
              </Chip>
              {s.key !== "ship" ? (
                <Chip tint="bg-ink/80" text="text-paper-deep">Nairobi · Mombasa · Kisumu</Chip>
              ) : null}
            </div>
            <h1 className="mt-7 max-w-4xl font-display text-[2.6rem] leading-[0.98] font-semibold tracking-tight text-white md:text-[4.2rem]">
              {s.lines[0]}
              <br />
              <span className="text-gold-bright">{s.lines[1]}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-paper-deep">{s.copy}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button to={s.to} size="lg">
                {s.cta} <ArrowRight strokeWidth={2} className="h-4 w-4" />
              </Button>
              <Button to={s.to2} size="lg" variant="soft" className="bg-transparent text-white hover:bg-white/10">
                {s.cta2}
              </Button>
            </div>
            {n > 1 ? (
              <div className="mt-9 flex items-center gap-2">
                {slides.map((sl, idx) => (
                  <button
                    key={sl.key}
                    type="button"
                    aria-label={`Show slide ${idx + 1} of ${n}`}
                    aria-current={idx === cur}
                    onClick={() => setI(idx)}
                    className={"h-1.5 rounded-pill transition-all " + (idx === cur ? "w-10 bg-flame" : "w-5 bg-white/40 hover:bg-white/70")}
                  />
                ))}
              </div>
            ) : null}
          </div>
          {lead ? (
            <div className="hidden justify-center lg:flex">
              <Ticket v={lead} />
            </div>
          ) : null}
        </div>
      </div>

      <div className="relative -mb-24 px-6 md:px-10">
        <div className="mx-auto max-w-[1220px]">
          <QuickSearch />
        </div>
      </div>
    </div>
  );
}

/** Only facts that come from the live database or from site settings. */
function TrustRow() {
  const { vehicles } = useVehicles();
  const dealCount = vehicles.filter((v) => isDealActive(v)).length;
  const items = [
    { k: String(vehicles.length), v: "vehicles in stock right now", tint: "text-flame" },
    { k: String(dealCount), v: dealCount === 1 ? "hot deal live" : "hot deals live", tint: "text-acacia" },
    { k: String(CORRIDORS.length), v: "import routes: Japan, Dubai, South Africa", tint: "text-sky" },
    { k: "KRA formula", v: "import duty worked out before you commit", tint: "text-plum" },
    { k: String(SHOWROOMS.length), v: SHOWROOMS.length === 1 ? "showroom" : "showrooms to visit", tint: "text-clay" },
  ];
  return (
    <div className="mt-32 border-y border-border bg-paper-deep">
      <div className="mx-auto flex max-w-[1220px] flex-wrap divide-border">
        {items.map((i, idx) => (
          <div key={i.v} className={"flex-1 px-6 py-6 md:px-8 " + (idx > 0 ? "border-border sm:border-l" : "")}>
            <p className={"font-display text-xl font-semibold tracking-tight " + i.tint}>{i.k}</p>
            <p className="mt-1 font-mono text-[11px] leading-snug tracking-tight text-muted">{i.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HotDeals() {
  const rail = useRef<HTMLDivElement>(null);
  const { vehicles } = useVehicles();
  const deals = useMemo(
    () => vehicles.filter((v) => isDealActive(v)).sort((a, b) => dealPercent(b) - dealPercent(a)).slice(0, 8),
    [vehicles],
  );
  if (!deals.length) return null;
  const soonest = deals
    .map((v) => dealDaysLeft(v))
    .filter((d): d is number => d !== null)
    .sort((a, b) => a - b)[0];
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * 364, behavior: "smooth" });
  return (
    <Section className="pt-20">
      <SectionHead
        eyebrow="Hot deals"
        title="Marked down by us, for a limited time"
        lead={
          soonest !== undefined
            ? `Each price is already reduced from list. The next deal ends in ${soonest} ${soonest === 1 ? "day" : "days"}.`
            : "Each price is already reduced from list. Staff update these deals as stock moves."
        }
        action={
          <div className="flex items-center gap-2">
            <Button to="/vehicles?deals=1" variant="outline" size="sm">
              All deals <ChevronRight strokeWidth={2} className="h-4 w-4" />
            </Button>
            <button type="button" aria-label="Previous" onClick={() => scroll(-1)} className="flex h-10 w-10 items-center justify-center rounded-pill border border-border text-ink hover:bg-paper-deep">
              <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Next" onClick={() => scroll(1)} className="flex h-10 w-10 items-center justify-center rounded-pill border border-border text-ink hover:bg-paper-deep">
              <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </div>
        }
      />
      <div ref={rail} className="figr-noscroll mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none]">
        {deals.map((v) => (
          <VehicleCard key={v.id} v={v} wide />
        ))}
      </div>
    </Section>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Pick a car", d: "Filter by class, use or budget. Every listing shows the price, duty included." },
    { n: "02", t: "Reserve it", d: "Place a reservation online and a team member contacts you to confirm." },
    { n: "03", t: "We ship and clear", d: "Imports are shipped to Mombasa and cleared by us. Follow progress with your shipment ID." },
    { n: "04", t: "Collect or deliver", d: "Pick up at a showroom or arrange delivery once registration is complete." },
  ];
  return (
    <Section className="pt-20">
      <SectionHead eyebrow="How buying works" title="Four steps from listing to keys" />
      <ol className="mt-10 grid gap-5 md:grid-cols-4">
        {steps.map((s) => (
          <li key={s.n} className="rounded-card border border-border bg-card p-6">
            <span className="font-mono text-[11px] tracking-tight text-flame">{s.n}</span>
            <h3 className="mt-4 font-display text-lg leading-tight font-semibold tracking-tight text-ink">{s.t}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{s.d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function KnowTheNumber() {
  const tools = [
    { Icon: Calculator, t: "Import duty", d: "Duty, excise, VAT and levies on a car's customs value.", to: "/shipping#duty-calculator", c: "text-flame" },
    { Icon: Landmark, t: "Monthly payment", d: "Deposit, term and rate worked into a monthly figure.", to: "/financing", c: "text-sky" },
    { Icon: ShieldCheck, t: "Insurance estimate", d: "A premium range for comprehensive or third-party cover.", to: "/financing", c: "text-acacia" },
  ];
  return (
    <Section className="pt-20">
      <SectionHead
        eyebrow="Know the number first"
        title="Work out the real cost before you commit"
        lead="These are estimates built on published rates. A written quote confirms the final figure."
      />
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {tools.map(({ Icon, t, d, to, c }) => (
          <Link key={t} to={to} className="group rounded-card border border-border bg-card p-6 hover:border-ink">
            <Icon strokeWidth={1.5} className={"h-7 w-7 " + c} />
            <h3 className="mt-6 font-display text-xl leading-tight font-semibold tracking-tight text-ink">{t}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{d}</p>
            <span className={"mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-tight " + c}>
              Open <ArrowRight strokeWidth={2} className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}

function Classes() {
  const order: Klass[] = ["Budget-Friendly", "Mid-Range", "Premium"];
  const { vehicles } = useVehicles();
  return (
    <Section className="pt-20">
      <SectionHead
        eyebrow="Car classes"
        title="Three price bands, no grey areas"
        lead="We sort stock by what you can actually spend, then by how you'll use it. Start wherever your number is."
        action={
          <Button to="/vehicles" variant="outline" size="sm">
            All {vehicles.length} vehicles <ChevronRight strokeWidth={2} className="h-4 w-4" />
          </Button>
        }
      />
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {order.map((k, i) => {
          const m = KLASS_META[k];
          const ofClass = vehicles.filter((v) => v.klass === k);
          const sample = ofClass.slice(0, 3);
          const prices = ofClass.map((v) => v.price);
          return (
            <Link
              key={k}
              to={"/vehicles?klass=" + encodeURIComponent(k)}
              className="group flex flex-col rounded-card border border-border bg-card p-6 hover:border-ink"
            >
              <div className="flex items-center justify-between">
                <span className={"font-mono text-[11px] tracking-tight " + m.text}>0{i + 1}</span>
                <Chip tint={m.tint} text={m.text}>
                  {ofClass.length} in stock
                </Chip>
              </div>
              <h3 className="mt-5 font-display text-2xl leading-tight font-semibold tracking-tight text-ink">{k}</h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{m.blurb}</p>
              <p className="mt-5 font-mono text-sm tracking-tight text-ink">{prices.length ? `${kesShort(Math.min(...prices))} – ${kesShort(Math.max(...prices))}` : "No cars in this class yet"}</p>
              <div className={"mt-4 h-1 w-full rounded-pill " + m.tint}>
                <div className={"h-1 rounded-pill " + m.bar} style={{ width: 30 + i * 24 + "%" }} />
              </div>
              <ul className="mt-5 space-y-1.5 border-t border-border-soft pt-4">
                {sample.map((s) => (
                  <li key={s.id} className="flex items-center justify-between font-mono text-[11px] text-muted">
                    <span className="truncate pr-3">{s.make} {s.model}</span>
                    <span className="shrink-0 text-ink">{kesShort(s.price)}</span>
                  </li>
                ))}
              </ul>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

function Lifestyles() {
  const order: Lifestyle[] = ["Family", "Executive", "Adventure", "Eco-Friendly"];
  const { vehicles } = useVehicles();
  return (
    <Section className="pt-20">
      <SectionHead
        eyebrow="Shop by life, not by spec sheet"
        title="What is this car actually for?"
        lead="School runs, boardroom parking, Loita descents, or a charging cable in the garage. Pick the one that sounds like your week."
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {order.map((l) => {
          const m = LIFESTYLE_META[l];
          const count = vehicles.filter((v) => v.lifestyles.includes(l)).length;
          return (
            <Link
              key={l}
              to={"/vehicles?life=" + encodeURIComponent(l)}
              className="group overflow-hidden rounded-card border border-border bg-card hover:border-ink"
            >
              <Photo id={m.photo} w={640} h={520} alt={m.label} className="aspect-[5/4]" />
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <span className={"h-2 w-2 rounded-pill " + m.dot} />
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{count} cars</span>
                </div>
                <h3 className="mt-3 font-display text-lg leading-tight font-semibold tracking-tight text-ink">
                  {m.label}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{m.sub}</p>
                <span className={"mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-tight " + m.text}>
                  Browse <ArrowRight strokeWidth={2} className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

function Featured() {
  const rail = useRef<HTMLDivElement>(null);
  const { vehicles } = useVehicles();
  // Live data has no fixed positions to index into like the old mock array
  // did — showing the 8 newest-listed vehicles (the query is already
  // ordered by year desc) is the closest live equivalent. If you want
  // deliberate curation instead, add a `featured: boolean` field to the
  // Vehicle type/database row and filter on that here.
  const featured = vehicles.slice(0, 8);
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * 364, behavior: "smooth" });
  return (
    <Section className="pt-20">
      <SectionHead
        eyebrow="New arrivals"
        title="Latest on the floor"
        lead="The newest listings, updated live as stock changes."
        action={
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => scroll(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-pill border border-border text-ink hover:bg-paper-deep"
            >
              <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => scroll(1)}
              className="flex h-10 w-10 items-center justify-center rounded-pill border border-border text-ink hover:bg-paper-deep"
            >
              <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </div>
        }
      />
      <div
        ref={rail}
        className="figr-noscroll mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none]"
      >
        {featured.map((v) => (
          <VehicleCard key={v.id} v={v} wide />
        ))}
      </div>
    </Section>
  );
}

function ActionBand() {
  const acts = [
    {
      Icon: CalendarCheck, label: "Book a test drive", to: "/contact",
      copy: "Pick a car, choose a time, and we will confirm the details with you.",
      bg: "bg-flame", text: "text-white", sub: "text-flame-soft", span: "lg:col-span-3",
    },
    {
      Icon: Landmark, label: "Apply for financing", to: "/financing",
      copy: "One application, reviewed against the lending options we work with.",
      bg: "bg-sky", text: "text-white", sub: "text-sky-soft", span: "lg:col-span-2",
    },
    {
      Icon: Truck, label: "Arrange delivery", to: "/shipping",
      copy: "Ask us to arrange transport to your town once your car is ready.",
      bg: "bg-acacia", text: "text-white", sub: "text-acacia-soft", span: "lg:col-span-2",
    },
  ];
  return (
    <Section className="pt-20">
      <div className="grid gap-4 lg:grid-cols-7">
        {acts.map((a) => {
          const Icon = a.Icon;
          return (
            <Link
              key={a.label}
              to={a.to}
              className={
                "group flex flex-col justify-between rounded-card p-7 " + a.bg + " " + a.span
              }
            >
              <Icon strokeWidth={1.5} className={"h-7 w-7 " + a.text} />
              <div className="mt-10">
                <h3 className={"font-display text-2xl leading-tight font-semibold tracking-tight " + a.text}>
                  {a.label}
                </h3>
                <p className={"mt-2.5 max-w-sm text-sm leading-relaxed " + a.sub}>{a.copy}</p>
                <span className={"mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-tight " + a.text}>
                  Start <ArrowRight strokeWidth={2} className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

function Corridor() {
  const { shipments } = useShipments();
  const s = shipments[0];
  return (
    <Section className="pt-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div>
          <Eyebrow>The import corridor</Eyebrow>
          <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-tight text-ink md:text-[2.6rem]">
            Watch your car cross the ocean
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
            Every imported unit gets a shipment ID that shows the vessel and the stage your car has
            reached, so you are not chasing us for updates.
          </p>
          <div className="mt-8 space-y-3">
            {CORRIDORS.map((c) => (
              <div
                key={c.origin}
                className="flex items-center justify-between gap-4 rounded-card border border-border bg-card p-4"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold tracking-tight text-ink">
                    {c.origin} <span className="text-faint">→</span> Mombasa
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tracking-tight text-muted">{c.note}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Chip tint={c.tint} text={c.text}>{c.days}</Chip>
                  <span className="hidden font-mono text-[11px] text-ink sm:inline">
                    {kesShort(c.freight)} freight
                  </span>
                </div>
              </div>
            ))}
          </div>
          <Button to="/shipping" variant="ink" size="md" className="mt-7">
            Charges, duty and tracking <ArrowRight strokeWidth={2} className="h-4 w-4" />
          </Button>
        </div>
        <RouteMap origin={s?.origin ?? "Jebel Ali, Dubai"} vessel={s?.vessel ?? "—"} stage={s?.stage ?? 0} eta={s?.eta ?? "—"} />
      </div>
    </Section>
  );
}

export default function Home() {
  return (
    <SiteLayout>
      <Hero />
      <TrustRow />
      <HotDeals />
      <Classes />
      <Lifestyles />
      <Featured />
      <HowItWorks />
      <KnowTheNumber />
      <ActionBand />
      <Corridor />
    </SiteLayout>
  );
} 