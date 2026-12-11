import { CATALOGUE } from "../../data/catalogue";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Search, Timer } from "lucide-react";
import { useStock } from "../../context/StockContext";
import VehicleCard from "../VehicleCard";
import { Photo } from "../ui";
import { useFlash } from "../../lib/flash";
import { effectivePrice } from "../../lib/deals";
import { importTaxes, type EngineBand } from "../../lib/importTax";
import { CORRIDORS } from "../../data/site";
import { KLASS_META, LIFESTYLE_META, kes, kesShort, realPhoto, type Klass, type Lifestyle } from "../../data/vehicles";

export function Wrap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"mx-auto w-full max-w-[1320px] px-5 md:px-10 " + className}>{children}</div>;
}

export function Heading({ eyebrow, children, lead, right, light }: { eyebrow: string; children: ReactNode; lead?: string; right?: ReactNode; light?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-xl">
        <p className={"text-xs tracking-[0.2em] " + (light ? "text-gold-bright" : "text-oxide")}>{eyebrow}</p>
        <h2 className={"mt-2.5 font-display text-[2rem] leading-[1.05] font-semibold tracking-tight md:text-[2.7rem] " + (light ? "text-bone" : "text-ink")}>{children}</h2>
        {lead ? <p className={"mt-3 text-[15px] leading-relaxed " + (light ? "text-teal-soft" : "text-muted")}>{lead}</p> : null}
      </div>
      {right}
    </div>
  );
}

const sel =
  "w-full appearance-none rounded-xs border border-line-strong bg-card px-3 py-3 text-sm text-ink focus:border-teal focus:outline-none";

/* ---------- quick search ---------- */

const BUDGETS = [
  { label: "Any budget", v: 0 },
  { label: "Up to KES 1.5M", v: 1_500_000 },
  { label: "Up to KES 3M", v: 3_000_000 },
  { label: "Up to KES 5M", v: 5_000_000 },
  { label: "Up to KES 8M", v: 8_000_000 },
  { label: "Up to KES 12M", v: 12_000_000 },
];

export function QuickSearch() {
  const { vehicles } = useStock();
  const nav = useNavigate();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(0);
  const [budget, setBudget] = useState(0);
  const [origin, setOrigin] = useState("");

  const makes = useMemo(() => Array.from(new Set([...Object.keys(CATALOGUE), ...vehicles.map((v) => v.make)])).sort(), [vehicles]);
  const models = useMemo(() => {
    const fromCatalogue = make ? (CATALOGUE[make] ?? []).map((m) => m.name) : [];
    const fromStock = vehicles.filter((v) => !make || v.make === make).map((v) => v.model);
    return Array.from(new Set([...fromCatalogue, ...fromStock])).sort();
  }, [vehicles, make]);
  const years = useMemo(() => {
    const top = new Date().getFullYear() + 1;
    const fromStock = vehicles.map((v) => v.year);
    const low = Math.min(2005, ...fromStock);
    return Array.from({ length: top - low + 1 }, (_, i) => top - i);
  }, [vehicles]);
  const matches = useMemo(
    () =>
      vehicles.filter(
        (v) =>
          (!make || v.make === make) &&
          (!model || v.model === model) &&
          (!year || v.year >= year) &&
          (!budget || effectivePrice(v) <= budget) &&
          (!origin || v.origin === origin),
      ).length,
    [vehicles, make, model, year, budget, origin],
  );

  function go(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (make) p.set("make", make);
    if (model) p.set("q", model);
    if (year) p.set("minYear", String(year));
    if (budget) p.set("maxPrice", String(budget));
    if (origin) p.append("origin", origin);
    nav("/vehicles" + (p.toString() ? "?" + p.toString() : ""));
  }

  return (
    <form onSubmit={go} className="relative z-10 -mt-6 border border-line-strong bg-bone p-4 shadow-float sm:p-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[repeat(5,1fr)_auto]">
        <label className="block">
          <span className="mb-1 block text-xs tracking-[0.12em] text-muted-2">MAKE</span>
          <select className={sel} value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
            <option value="">Any make</option>
            {makes.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs tracking-[0.12em] text-muted-2">MODEL</span>
          <select className={sel} value={model} onChange={(e) => setModel(e.target.value)}>
            <option value="">Any model</option>
            {models.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs tracking-[0.12em] text-muted-2">YEAR FROM</span>
          <select className={sel} value={year} onChange={(e) => setYear(Number(e.target.value))}>
            <option value={0}>Any year</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs tracking-[0.12em] text-muted-2">BUDGET</span>
          <select className={sel} value={budget} onChange={(e) => setBudget(Number(e.target.value))}>
            {BUDGETS.map((b) => <option key={b.v} value={b.v}>{b.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs tracking-[0.12em] text-muted-2">SOURCE</span>
          <select className={sel} value={origin} onChange={(e) => setOrigin(e.target.value)}>
            <option value="">Anywhere</option>
            {["Locally used", "Brand new", "Japan", "Dubai", "South Africa"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <button className="col-span-2 mt-auto flex items-center justify-center gap-2 rounded-xs bg-teal px-7 py-3 text-sm font-medium text-bone hover:bg-teal-deep md:col-span-3 xl:col-span-1">
          <Search size={16} strokeWidth={1.5} />
          {vehicles.length ? `Show ${matches} ${matches === 1 ? "car" : "cars"}` : "Search"}
        </button>
      </div>
    </form>
  );
}

/* ---------- import routes strip ---------- */

export function RoutesStrip() {
  return (
    <section className="mt-6 border-y border-teal-line bg-teal text-bone">
      <Wrap className="flex flex-wrap items-center gap-x-8 gap-y-3 py-3.5">
        <p className="flex items-center gap-2 text-xs tracking-[0.16em] text-gold-bright">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-bright" /> IMPORT ROUTES
        </p>
        <div className="flex flex-1 flex-wrap items-center gap-x-8 gap-y-2 text-[13px]">
          {CORRIDORS.map((c) => (
            <span key={c.origin} className="text-teal-soft">
              <span className="text-bone">{c.origin.split(",")[0]}</span> → {c.port} · {c.days}
            </span>
          ))}
        </div>
        <Link to="/shipping" className="flex items-center gap-1.5 text-[13px] font-medium text-bone hover:text-gold-bright">
          Track a shipment <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      </Wrap>
    </section>
  );
}

/* ---------- browse by body type and make ---------- */

const BODY_GROUPS: { label: string; test: (b: string) => boolean; param: string; icon: ReactNode }[] = [
  { label: "SUVs", param: "SUV", test: (b) => /suv|crossover/i.test(b), icon: <path d="M5 38h54M9 38l5-14h28l8 14M18 24l3-8h18l4 8M16 46a5 5 0 1 0 10 0M42 46a5 5 0 1 0 10 0" /> },
  { label: "Saloons", param: "Sedan", test: (b) => /sedan|saloon/i.test(b), icon: <path d="M5 38h54M9 38l6-12h18l12 12M22 26l3-9h12l8 9M16 46a5 5 0 1 0 10 0M42 46a5 5 0 1 0 10 0" /> },
  { label: "Hatchbacks", param: "Hatchback", test: (b) => /hatch/i.test(b), icon: <path d="M5 38h54M10 38l6-13h20l10 13M28 25l3-8h8l7 8M16 46a5 5 0 1 0 10 0M40 46a5 5 0 1 0 10 0" /> },
  { label: "Pickups", param: "Pickup", test: (b) => /pick/i.test(b), icon: <path d="M3 38h58M7 38V26h16l5-9h10v21M38 28h20v10M14 46a5 5 0 1 0 10 0M42 46a5 5 0 1 0 10 0" /> },
  { label: "Vans & minivans", param: "van", test: (b) => /van|mini|bus/i.test(b), icon: <path d="M4 40h56M6 40V20h38l12 12v8M14 20v-5h24M16 48a5 5 0 1 0 10 0M42 48a5 5 0 1 0 10 0" /> },
  { label: "Wagons", param: "Wagon", test: (b) => /wagon|estate/i.test(b), icon: <path d="M4 38h56M8 38l5-13h30l8 13M16 25l3-7h22l3 7M14 46a5 5 0 1 0 10 0M42 46a5 5 0 1 0 10 0" /> },
];

export function BrowseBy() {
  const { vehicles } = useStock();
  const groups = BODY_GROUPS.map((g) => ({ ...g, count: vehicles.filter((v) => g.test(v.body)).length })).filter((g) => g.count > 0);
  const makes = useMemo(() => {
    const m = new Map<string, number>();
    vehicles.forEach((v) => m.set(v.make, (m.get(v.make) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 14);
  }, [vehicles]);
  if (!groups.length && !makes.length) return null;
  return (
    <section className="pt-16 md:pt-20">
      <Wrap>
        <Heading eyebrow="BROWSE BY SHAPE" right={<Link to="/vehicles" className="flex items-center gap-1.5 text-sm font-medium text-teal hover:text-ink">All stock <ArrowRight size={15} strokeWidth={1.5} /></Link>}>
          Start with the <em className="text-oxide">shape</em> you need
        </Heading>
        {groups.length ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {groups.map((g) => (
              <Link key={g.label} to={"/vehicles?body=" + encodeURIComponent(g.param)} className="group border border-line bg-bone p-4 hover:border-ink">
                <svg viewBox="0 0 64 56" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-full text-teal group-hover:text-oxide" aria-hidden="true">
                  {g.icon}
                </svg>
                <p className="mt-3 text-sm font-semibold">{g.label}</p>
                <p className="text-xs text-muted">{g.count} in stock</p>
              </Link>
            ))}
          </div>
        ) : null}
        {makes.length ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs tracking-[0.14em] text-muted-2">POPULAR MAKES</span>
            {makes.map(([m, c]) => (
              <Link key={m} to={"/vehicles?make=" + encodeURIComponent(m)} className="rounded-full border border-line-strong px-3.5 py-1.5 text-[13px] hover:border-ink hover:bg-bone">
                {m} <span className="font-mono text-xs text-muted-2">{c}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </Wrap>
    </section>
  );
}

/* ---------- flash deals ---------- */

export function FlashDeals() {
  const { vehicles } = useStock();
  const f = useFlash(vehicles);
  const rail = useRef<HTMLDivElement>(null);
  if (!f.deals.length) return null;
  const scroll = (d: number) => rail.current?.scrollBy({ left: d * 340, behavior: "smooth" });
  return (
    <section id="flash" className="mt-16 bg-ink py-12 md:mt-20 md:py-16">
      <Wrap>
        <Heading
          light
          eyebrow="FLASH SALE · HOT DEALS"
          lead={`${f.deals.length} ${f.deals.length === 1 ? "car is" : "cars are"} priced below list. Each price is already reduced, and no code is needed.`}
          right={
            <div className="flex items-center gap-4">
              {f.hasTimer ? (
                <div className="flex items-center gap-2 border border-ink-line bg-ink-soft px-3.5 py-2.5 font-mono text-bone">
                  <Timer size={15} strokeWidth={1.5} className="text-gold-bright" />
                  <span className="text-xs tracking-wider text-dim">ENDS IN</span>
                  <span className="text-[17px]">{f.hms}</span>
                </div>
              ) : null}
              <div className="flex gap-2">
                <button onClick={() => scroll(-1)} aria-label="Previous" className="flex h-10 w-10 items-center justify-center rounded-xs border border-ink-line text-bone hover:bg-ink-soft"><ChevronLeft size={17} strokeWidth={1.5} /></button>
                <button onClick={() => scroll(1)} aria-label="Next" className="flex h-10 w-10 items-center justify-center rounded-xs border border-ink-line text-bone hover:bg-ink-soft"><ChevronRight size={17} strokeWidth={1.5} /></button>
              </div>
            </div>
          }
        >
          Up to <em className="font-normal text-gold-bright">{f.maxPct}% off</em>, while they last
        </Heading>
        <div ref={rail} className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
          {f.deals.slice(0, 10).map((v) => <VehicleCard key={v.id} v={v} wide />)}
        </div>
        <div className="mt-6">
          <Link to="/vehicles?deals=1" className="inline-flex items-center gap-2 rounded-xs bg-oxide px-6 py-3.5 text-sm font-medium text-bone hover:bg-oxide-deep">
            See all hot deals <ArrowRight size={15} strokeWidth={1.5} />
          </Link>
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- budget classes and lifestyles ---------- */

export function Segments() {
  const { vehicles } = useStock();
  const classes = (Object.keys(KLASS_META) as Klass[]).map((k) => {
    const list = vehicles.filter((v) => v.klass === k);
    const prices = list.map((v) => effectivePrice(v));
    const withPhoto = list.find((v) => realPhoto(v.photo));
    return {
      k,
      count: list.length,
      range: prices.length ? `${kesShort(Math.min(...prices))} – ${kesShort(Math.max(...prices))}` : KLASS_META[k].range,
      photo: withPhoto ? realPhoto(withPhoto.photo) : "",
    };
  });
  return (
    <section className="pt-16 md:pt-20">
      <Wrap>
        <Heading eyebrow="SHOP BY BUDGET" lead="Three bands, so you start with what you can afford rather than what you wish you could.">
          Pick a <em className="text-oxide">budget band</em>
        </Heading>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {classes.map((c) => (
            <Link key={c.k} to={"/vehicles?klass=" + encodeURIComponent(c.k)} className="group overflow-hidden border border-line bg-bone hover:border-ink">
              <Photo id={c.photo} w={640} h={360} alt={c.k} className="h-[170px] w-full" />
              <div className="p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold tracking-tight">{c.k}</h3>
                  <span className="font-mono text-xs text-muted">{c.count} {c.count === 1 ? "car" : "cars"}</span>
                </div>
                <p className="mt-1 font-mono text-sm text-teal">{c.range}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{KLASS_META[c.k].blurb}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs tracking-[0.14em] text-muted-2">OR BY HOW YOU LIVE</span>
          {(Object.keys(LIFESTYLE_META) as Lifestyle[]).map((l) => (
            <Link key={l} to={"/vehicles?life=" + encodeURIComponent(l)} className="rounded-full border border-line-strong px-3.5 py-1.5 text-[13px] hover:border-ink hover:bg-bone">
              {LIFESTYLE_META[l].label}
            </Link>
          ))}
        </div>
      </Wrap>
    </section>
  );
}

/* ---------- how it works ---------- */

export function HowItWorks() {
  const steps = [
    { n: "01", t: "Pick a car", d: "Filter by budget, use or make. Every listing shows its price and how it is sourced." },
    { n: "02", t: "Reserve it", d: "Place a reservation online. A team member contacts you to confirm the details." },
    { n: "03", t: "We ship and clear", d: "Imports are shipped to Mombasa and cleared by us. Follow progress with your shipment ID." },
    { n: "04", t: "Collect or deliver", d: "Collect from a showroom, or arrange delivery once registration is complete." },
  ];
  return (
    <section className="pt-16 md:pt-20">
      <Wrap>
        <Heading eyebrow="HOW BUYING WORKS" lead="No surprises at the end: the charges are shown at each step.">
          Four steps from listing to <em className="text-oxide">keys</em>
        </Heading>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {steps.map((s) => (
            <li key={s.n} className="border border-line bg-bone p-6">
              <span className="font-mono text-xs text-oxide">{s.n}</span>
              <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  );
}

/* ---------- inventory ---------- */

const TABS = [
  { k: "all", label: "All" },
  { k: "Available", label: "In stock" },
  { k: "In transit", label: "On the water" },
  { k: "Arriving soon", label: "Arriving soon" },
] as const;

export function Inventory() {
  const { vehicles, loading } = useStock();
  const [tab, setTab] = useState<(typeof TABS)[number]["k"]>("all");
  const list = vehicles.filter((v) => tab === "all" || v.status === tab);
  const shown = list.slice(0, 8);
  return (
    <section id="inventory" className="pt-16 md:pt-20">
      <Wrap>
        <Heading eyebrow="THE FLOOR" lead="The newest listings, updated live as stock changes." right={<Link to="/vehicles" className="flex items-center gap-1.5 text-sm font-medium text-teal hover:text-ink">View all {vehicles.length || ""} <ArrowRight size={15} strokeWidth={1.5} /></Link>}>
          What&rsquo;s on the <em className="text-oxide">floor</em> now
        </Heading>
        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const c = vehicles.filter((v) => t.k === "all" || v.status === t.k).length;
            return (
              <button key={t.k} onClick={() => setTab(t.k)} aria-pressed={tab === t.k} className={"rounded-full border px-4 py-2 text-[13px] " + (tab === t.k ? "border-ink bg-ink text-bone" : "border-line-strong hover:border-ink")}>
                {t.label} <span className="font-mono text-xs opacity-70">{c}</span>
              </button>
            );
          })}
        </div>
        {shown.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((v) => <VehicleCard key={v.id} v={v} />)}
          </div>
        ) : (
          <div className="mt-6 border border-dashed border-line-strong bg-bone p-10 text-center text-sm text-muted">
            {loading ? "Loading stock…" : vehicles.length ? "No cars in this group right now." : "Stock is being updated. Message us and we will tell you what is arriving."}
          </div>
        )}
      </Wrap>
    </section>
  );
}

/* ---------- import + landed cost ---------- */

export function ImportSection() {
  const [cif, setCif] = useState(2_000_000);
  const [band, setBand] = useState<EngineBand>("upto1500");
  const t = importTaxes(cif, band);
  const stages = ["Order placed", "Shipped from port", "At sea", "Arrives at Mombasa", "Cleared by KRA", "Delivered"];
  return (
    <section id="import" className="pt-16 md:pt-20">
      <Wrap>
        <Heading eyebrow="IMPORT & DELIVERY" lead="Tell us the car you want. We source it, ship it, clear it and hand it over, and you can follow each stage.">
          Order the car you <em className="text-oxide">want</em>
        </Heading>
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="overflow-hidden border border-line bg-bone">
            <div className="p-6">
              <ol className="grid gap-2.5 sm:grid-cols-2">
                {stages.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 text-sm">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-teal font-mono text-xs text-teal">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {CORRIDORS.map((c) => (
                  <div key={c.origin} className="border border-line bg-card p-3.5">
                    <p className="text-[13px] font-semibold">{c.origin.split(",")[0]}</p>
                    <p className="mt-0.5 font-mono text-xs text-teal">{c.days}</p>
                    <p className="mt-1 text-xs text-muted">{c.note}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/shipping" className="flex items-center gap-2 rounded-xs bg-oxide px-5 py-3 text-sm font-medium text-bone hover:bg-oxide-deep">Start an import order <ArrowRight size={15} strokeWidth={1.5} /></Link>
                <Link to="/shipping" className="rounded-xs border border-line-strong px-5 py-3 text-sm font-medium hover:border-ink">Track a shipment</Link>
              </div>
            </div>
          </div>

          <div className="bg-teal p-6 text-bone sm:p-7">
            <p className="text-xs tracking-[0.2em] text-gold-bright">KNOW THE NUMBER FIRST</p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">Import taxes estimate</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-teal-soft">Enter the customs value and engine size. We apply the KRA formula.</p>
            <label className="mt-5 block">
              <span className="mb-1 block text-xs tracking-[0.12em] text-teal-soft">CUSTOMS VALUE (CIF), KES</span>
              <input type="number" min={0} step={50000} value={cif || ""} onChange={(e) => setCif(Math.max(0, Number(e.target.value)))} className="w-full rounded-xs border border-teal-line bg-teal-deep px-3.5 py-3 font-mono text-sm text-bone focus:border-gold-bright focus:outline-none" />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {([["upto1500", "Up to 1,500 cc"], ["over1500", "Above 1,500 cc"]] as const).map(([k, l]) => (
                <button key={k} onClick={() => setBand(k)} aria-pressed={band === k} className={"rounded-xs border px-3 py-2.5 text-[13px] " + (band === k ? "border-gold-bright bg-teal-deep text-gold-bright" : "border-teal-line text-teal-soft hover:text-bone")}>{l}</button>
              ))}
            </div>
            <dl className="mt-5 space-y-2 font-mono text-[13px]">
              {[
                ["Import duty · 25%", t.duty],
                [band === "upto1500" ? "Excise duty · 20%" : "Excise duty · 25%", t.excise],
                ["VAT · 16%", t.vat],
                ["IDF 3.5% + RDL 2%", t.idf + t.rdl],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-dashed border-teal-line pb-2"><dt className="font-sans text-teal-soft">{k}</dt><dd>{kes(Math.round(v as number))}</dd></div>
              ))}
              <div className="flex justify-between pt-1 text-base text-gold-bright"><dt className="font-sans font-semibold">Total taxes</dt><dd>{kes(Math.round(t.total))}</dd></div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-teal-soft">An estimate. KRA sets the customs value from its CRSP list, so the final bill can differ.</p>
            <Link to="/shipping#duty-calculator" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-bone hover:text-gold-bright">Open the full calculator <ArrowRight size={14} strokeWidth={1.5} /></Link>
          </div>
        </div>
      </Wrap>
    </section>
  );
}