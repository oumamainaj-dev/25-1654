import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search, ArrowRight, ArrowLeft, CalendarCheck, Landmark, Truck, Quote,
  ChevronRight, Ship, Sparkles,
} from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import VehicleCard from "../components/VehicleCard";
import RouteMap from "../components/RouteMap";
import { Button, Chip, Eyebrow, Photo, Section, SectionHead, Field, selectCls } from "../components/ui";
import { PHOTO, KLASS_META, LIFESTYLE_META, kesShort, type Klass, type Lifestyle } from "../data/vehicles";
import { TESTIMONIALS, CORRIDORS } from "../data/site";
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

function Hero() {
  const { vehicles: stock } = useVehicles();
  return (
    <div className="relative bg-ink">
      <Photo
        id={PHOTO.showroom}
        w={1800}
        h={1000}
        alt="Premium cars lined up outside the Tesco Auto showroom"
        className="absolute inset-0 h-full w-full"
        imgClass="opacity-55"
      />
      <div className="relative px-6 pt-20 pb-40 md:px-10 md:pt-28 md:pb-44">
        <div className="mx-auto max-w-[1220px]">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tint="bg-flame" text="text-white">
              <Sparkles strokeWidth={2} className="h-3 w-3" /> 1,480 cars delivered since 2009
            </Chip>
            <Chip tint="bg-ink/80" text="text-paper-deep">
              Nairobi · Mombasa · Kisumu
            </Chip>
          </div>
          <h1 className="mt-7 max-w-4xl font-display text-[2.9rem] leading-[0.98] font-semibold tracking-tight text-white md:text-[4.6rem]">
            Every shilling of duty,
            <br />
            <span className="text-gold-bright">printed before you pay it.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-paper-deep">
            {stock.length ? `${stock.length} vehicle${stock.length === 1 ? "" : "s"}` : "Vehicles"} on the floor and on the water. We import from Yokohama, Jebel Ali and Durban,
            clear at Mombasa ourselves, and hand you KD plates in Nairobi.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button to="/vehicles" size="lg">
              Browse all stock <ArrowRight strokeWidth={2} className="h-4 w-4" />
            </Button>
            <Button to="/shipping" size="lg" variant="soft" className="bg-transparent text-white hover:bg-white/10">
              <Ship strokeWidth={1.75} className="h-4 w-4" /> Track a shipment
            </Button>
          </div>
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

function Ticker() {
  const items = [
    { k: "9 days", v: "average Mombasa clearing", tint: "text-acacia" },
    { k: "KES 0", v: "hidden fees, ever", tint: "text-flame" },
    { k: "120-point", v: "AA inspection per unit", tint: "text-sky" },
    { k: "6 months", v: "engine & gearbox warranty", tint: "text-plum" },
    { k: "47 counties", v: "covered delivery", tint: "text-clay" },
  ];
  return (
    <div className="mt-32 border-y border-border bg-paper-deep">
      <div className="mx-auto flex max-w-[1220px] flex-wrap divide-border">
        {items.map((i, idx) => (
          <div
            key={i.k}
            className={
              "flex-1 px-6 py-6 md:px-8 " + (idx > 0 ? "border-border sm:border-l" : "")
            }
          >
            <p className={"font-display text-xl font-semibold tracking-tight " + i.tint}>{i.k}</p>
            <p className="mt-1 font-mono text-[11px] leading-snug tracking-tight text-muted">{i.v}</p>
          </div>
        ))}
      </div>
    </div>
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
        eyebrow="Featured this week"
        title="Eight units we'd buy ourselves"
        lead="Rotated every Monday by the workshop team, not by margin."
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
      copy: "45 minutes with the keys, on your own route. Westlands, Kiambu Road, or we bring it to you.",
      bg: "bg-flame", text: "text-white", sub: "text-flame-soft", span: "lg:col-span-3",
    },
    {
      Icon: Landmark, label: "Apply for financing", to: "/financing",
      copy: "Four lenders, one form. Indicative answer in 24 hours.",
      bg: "bg-sky", text: "text-white", sub: "text-sky-soft", span: "lg:col-span-2",
    },
    {
      Icon: Truck, label: "Arrange delivery", to: "/shipping",
      copy: "Covered transport to all 47 counties.",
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
            Every imported unit gets a live vessel track, a KRA assessment sheet, and an arrival date we
            commit to in writing. No "it's at the port" phone calls.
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

const QUOTE_ACCENT: Record<string, { bar: string; text: string }> = {
  sky: { bar: "bg-sky", text: "text-sky" },
  clay: { bar: "bg-clay", text: "text-clay" },
  acacia: { bar: "bg-acacia", text: "text-acacia" },
};

function Testimonials() {
  const [lead, ...rest] = TESTIMONIALS;
  const a = QUOTE_ACCENT[lead.accent];
  return (
    <Section className="pt-20">
      <SectionHead eyebrow="Owners, not reviewers" title="Handover day, in their words" />
      <div className="mt-10 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <figure className="overflow-hidden rounded-card border border-border bg-card">
          <Photo id={lead.photo} w={1000} h={600} alt={"Happy buyer with a new " + lead.role} className="aspect-[5/3]" />
          <div className="p-7">
            <Quote strokeWidth={1.5} className={"h-6 w-6 " + a.text} />
            <blockquote className="mt-4 font-display text-[1.35rem] leading-snug font-medium tracking-tight text-ink">
              {lead.quote}
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-border-soft pt-5">
              <span className={"h-9 w-1 rounded-pill " + a.bar} />
              <div>
                <p className="text-sm font-medium tracking-tight text-ink">{lead.name}</p>
                <p className="font-mono text-[11px] text-muted">{lead.role}</p>
              </div>
            </figcaption>
          </div>
        </figure>

        <div className="grid gap-5">
          {rest.map((t) => {
            const ac = QUOTE_ACCENT[t.accent];
            return (
              <figure key={t.name} className="flex flex-col justify-between rounded-card border border-border bg-paper-deep p-7">
                <blockquote className="font-display text-lg leading-snug font-medium tracking-tight text-ink">
                  "{t.quote}"
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <Photo id={t.photo} w={120} h={120} alt={t.name} className="h-10 w-10 rounded-pill" />
                  <div>
                    <p className="text-sm font-medium tracking-tight text-ink">{t.name}</p>
                    <p className={"font-mono text-[11px] " + ac.text}>{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

export default function Home() {
  return (
    <SiteLayout>
      <Hero />
      <Ticker />
      <Classes />
      <Lifestyles />
      <Featured />
      <ActionBand />
      <Corridor />
      <Testimonials />
    </SiteLayout>
  );
}