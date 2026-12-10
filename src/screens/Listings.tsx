import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, LayoutGrid, Rows3, SearchX } from "lucide-react";
import SiteLayout, { PageHero } from "../components/SiteLayout";
import VehicleCard from "../components/VehicleCard";
import { Button, Chip, Photo, Section, inputCls, selectCls, StatusDot } from "../components/ui";
import {
  kes, kesShort, PHOTO, realPhoto,
  type Klass, type Lifestyle, type Origin,
} from "../data/vehicles";
import { useVehicles } from "../hooks/useVehicles";
import { isDealActive, effectivePrice } from "../lib/deals";
import { useWishlistActions } from "../context/WishlistContext";
import { AlertButton } from "../components/AlertButtons";

const KLASSES: Klass[] = ["Budget-Friendly", "Mid-Range", "Premium"];
const LIFESTYLES: Lifestyle[] = ["Family", "Executive", "Adventure", "Eco-Friendly"];
const ORIGINS: Origin[] = ["Japan", "Dubai", "South Africa", "Locally used"];
const FUELS = ["Petrol", "Diesel", "Hybrid", "Plug-in Hybrid", "Electric"];
const SORTS = [
  { id: "newest", label: "Newest arrivals" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "mileage", label: "Lowest mileage" },
  { id: "year", label: "Newest model year" },
];

function CheckRow({
  label,
  count,
  on,
  toggle,
  dot,
}: {
  label: string;
  count: number;
  on: boolean;
  toggle: () => void;
  dot?: string;
}) {
  return (
    <button
      type="button"
      onClick={toggle}
      className="flex w-full items-center justify-between gap-3 py-1.5 text-left"
    >
      <span className="flex items-center gap-2.5">
        <span
          className={
            "flex h-4 w-4 items-center justify-center rounded-[4px] border " +
            (on ? "border-ink bg-ink" : "border-border bg-card")
          }
        >
          {on ? <span className="h-1.5 w-1.5 rounded-[1px] bg-paper" /> : null}
        </span>
        <span className="flex items-center gap-2 text-[13px] tracking-tight text-ink-soft">
          {dot ? <span className={"h-1.5 w-1.5 rounded-pill " + dot} /> : null}
          {label}
        </span>
      </span>
      <span className="font-mono text-[10px] text-faint">{count}</span>
    </button>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border-soft px-5 py-4">
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{title}</p>
      {children}
    </div>
  );
}

export default function Listings() {
  // Live data — was: import { vehicles } from "../data/vehicles"
  const { vehicles, loading, error } = useVehicles();
  // Was: import { makes } from "../data/vehicles" (a static list computed
  // once from the 30 mock vehicles). Now derived live so a new make added
  // in the admin panel shows up in this filter immediately.
  const makes = useMemo(() => Array.from(new Set(vehicles.map((v) => v.make))).sort(), [vehicles]);

  // Footer / home links deep-link into filters, e.g. /vehicles?klass=Budget-Friendly&fuel=Hybrid
  const [params] = useSearchParams();
  const [klass, setKlass] = useState<string[]>(() => params.getAll("klass"));
  const [life, setLife] = useState<string[]>(() => params.getAll("life"));
  const [origin, setOrigin] = useState<string[]>(() => params.getAll("origin"));
  const [fuel, setFuel] = useState<string[]>(() => params.getAll("fuel"));
  const paramKey = params.toString();
  useEffect(() => {
    setKlass(params.getAll("klass"));
    setLife(params.getAll("life"));
    setOrigin(params.getAll("origin"));
    setFuel(params.getAll("fuel"));
    setMake(params.get("make") ?? "");
    setQ(params.get("q") ?? "");
    setMaxPrice(Number(params.get("maxPrice")) || 19000000);
    setMinPrice(Number(params.get("minPrice")) || 0);
    setMinYear(Number(params.get("minYear")) || 0);
    setDealsOnly(params.get("deals") === "1");
    setBody(params.get("body") ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramKey]);
  const [make, setMake] = useState(params.get("make") ?? "");
  const [maxPrice, setMaxPrice] = useState(Number(params.get("maxPrice")) || 19000000);
  const [minPrice, setMinPrice] = useState(Number(params.get("minPrice")) || 0);
  const [minYear, setMinYear] = useState(Number(params.get("minYear")) || 0);
  const [dealsOnly, setDealsOnly] = useState(params.get("deals") === "1");
  const [body, setBody] = useState(params.get("body") ?? "");
  const [savedOnly, setSavedOnly] = useState(false);
  const [sheet, setSheet] = useState(false);
  const wish = useWishlistActions();
  const [sort, setSort] = useState("newest");
  const [dense, setDense] = useState(false);
  const [q, setQ] = useState(params.get("q") ?? "");

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const results = useMemo(() => {
    let out = vehicles.filter(
      (v) =>
        (!klass.length || klass.includes(v.klass)) &&
        (!life.length || v.lifestyles.some((l) => life.includes(l))) &&
        (!origin.length || origin.includes(v.origin)) &&
        (!fuel.length || fuel.includes(v.fuel)) &&
        (!make || v.make === make) &&
        (!dealsOnly || isDealActive(v)) &&
        (!savedOnly || wish.has(v.slug)) &&
        (!body || v.body.toLowerCase().includes(body.toLowerCase())) &&
        effectivePrice(v) <= maxPrice &&
        effectivePrice(v) >= minPrice &&
        v.year >= minYear &&
        (!q || (v.make + " " + v.model).toLowerCase().includes(q.toLowerCase())),
    );
    const by: Record<string, (a: typeof out[0], b: typeof out[0]) => number> = {
      "price-asc": (a, b) => effectivePrice(a) - effectivePrice(b),
      "price-desc": (a, b) => effectivePrice(b) - effectivePrice(a),
      mileage: (a, b) => a.mileage - b.mileage,
      year: (a, b) => b.year - a.year,
      newest: () => 0,
    };
    return [...out].sort(by[sort]);
  }, [vehicles, klass, life, origin, fuel, make, maxPrice, minPrice, minYear, sort, q, dealsOnly, body, savedOnly, wish.slugs]);

  const active = [
    ...klass.map((v) => ({ v, clear: () => toggle(klass, setKlass, v) })),
    ...life.map((v) => ({ v, clear: () => toggle(life, setLife, v) })),
    ...origin.map((v) => ({ v, clear: () => toggle(origin, setOrigin, v) })),
    ...fuel.map((v) => ({ v, clear: () => toggle(fuel, setFuel, v) })),
    ...(dealsOnly ? [{ v: "Hot deals", clear: () => setDealsOnly(false) }] : []),
    ...(savedOnly ? [{ v: "Saved cars", clear: () => setSavedOnly(false) }] : []),
    ...(body ? [{ v: body, clear: () => setBody("") }] : []),
    ...(make ? [{ v: make, clear: () => setMake("") }] : []),
    ...(minPrice > 0 ? [{ v: "From " + kesShort(minPrice), clear: () => setMinPrice(0) }] : []),
    ...(minYear > 0 ? [{ v: minYear + " or newer", clear: () => setMinYear(0) }] : []),
    ...(maxPrice < 19000000 ? [{ v: "Under " + kesShort(maxPrice), clear: () => setMaxPrice(19000000) }] : []),
  ];

  const clearAll = () => {
    setKlass([]); setLife([]); setOrigin([]); setFuel([]); setMake(""); setMaxPrice(19000000); setMinPrice(0); setMinYear(0); setQ(""); setDealsOnly(false); setBody(""); setSavedOnly(false);
  };

  const count = (fn: (v: typeof vehicles[0]) => boolean) => vehicles.filter(fn).length;

  const rail = (
          <div>
    <div className="overflow-hidden rounded-card border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <p className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-tight text-ink">
                  <SlidersHorizontal strokeWidth={1.75} className="h-4 w-4" /> Filters
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-flame hover:text-flame-deep"
                >
                  Reset
                </button>
              </div>

              <FilterGroup title="Keyword">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Prado, Harrier, Leaf…"
                  className={inputCls + " h-10"}
                />
              </FilterGroup>

              <FilterGroup title="Show">
                <CheckRow label="Saved cars only" count={wish.slugs.length} on={savedOnly} toggle={() => setSavedOnly(!savedOnly)} />
                <CheckRow label="Hot deals only" count={count((v) => isDealActive(v))} on={dealsOnly} toggle={() => setDealsOnly(!dealsOnly)} />
              </FilterGroup>

              <FilterGroup title="Price band">
                {KLASSES.map((k) => (
                  <CheckRow
                    key={k}
                    label={k}
                    count={count((v) => v.klass === k)}
                    on={klass.includes(k)}
                    toggle={() => toggle(klass, setKlass, k)}
                  />
                ))}
              </FilterGroup>

              <FilterGroup title={"Max price · " + kesShort(maxPrice)}>
                <input
                  type="range"
                  min={900000}
                  max={19000000}
                  step={100000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="mt-1 h-1.5 w-full appearance-none rounded-pill bg-paper-deep accent-flame"
                />
                <div className="mt-2 flex justify-between font-mono text-[10px] text-faint">
                  <span>900K</span>
                  <span>19M</span>
                </div>
              </FilterGroup>

              <FilterGroup title="Lifestyle">
                {LIFESTYLES.map((l) => (
                  <CheckRow
                    key={l}
                    label={l}
                    dot={
                      l === "Family" ? "bg-sky" : l === "Executive" ? "bg-plum" : l === "Adventure" ? "bg-clay" : "bg-acacia"
                    }
                    count={count((v) => v.lifestyles.includes(l))}
                    on={life.includes(l)}
                    toggle={() => toggle(life, setLife, l)}
                  />
                ))}
              </FilterGroup>

              <FilterGroup title="Make">
                <select value={make} onChange={(e) => setMake(e.target.value)} className={selectCls + " h-10"}>
                  <option value="">All makes</option>
                  {makes.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </FilterGroup>

              <FilterGroup title="Fuel">
                {FUELS.map((f) => (
                  <CheckRow
                    key={f}
                    label={f}
                    count={count((v) => v.fuel === f)}
                    on={fuel.includes(f)}
                    toggle={() => toggle(fuel, setFuel, f)}
                  />
                ))}
              </FilterGroup>

              <FilterGroup title="Sourced from">
                {ORIGINS.map((o) => (
                  <CheckRow
                    key={o}
                    label={o}
                    count={count((v) => v.origin === o)}
                    on={origin.includes(o)}
                    toggle={() => toggle(origin, setOrigin, o)}
                  />
                ))}
              </FilterGroup>

              <div className="bg-paper-deep px-5 py-4">
                <p className="font-mono text-[11px] leading-relaxed text-muted">
                  Can't see it? We source to order from Japan and Dubai in 4–6 weeks.
                </p>
                <Button to="/contact" variant="ink" size="sm" className="mt-3 w-full">
                  Request a car
                </Button>
              </div>
            </div>
          </div>
  );

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Vehicle catalogue"
        title={<>{vehicles.length ? `${vehicles.length} ${vehicles.length === 1 ? "car" : "cars"}` : "Our cars"}, every one inspected before it hit this page</>}
        lead="Filter by budget, by how you'll use it, or by where it came from. Prices include duty already paid unless the unit is marked in transit."
        chips={[
          { label: vehicles.length + " units", tint: "bg-card", text: "text-ink" },
          { label: "Ex-Japan · Dubai · Durban", tint: "bg-sky-soft", text: "text-sky" },
          { label: "AA inspected", tint: "bg-acacia-soft", text: "text-acacia" },
        ]}
        right={
          <div className="overflow-hidden rounded-card border border-border bg-card">
            <div className="grid grid-cols-3 gap-px bg-border">
              {[PHOTO.whiteSuv, PHOTO.mercBlue, PHOTO.tesla, PHOTO.roadMustang, PHOTO.greyCar, PHOTO.porsche].map((p, i) => (
                <Photo key={i} id={p} w={280} h={220} alt="Catalogue vehicle" className="aspect-[4/3]" />
              ))}
            </div>
            <p className="px-4 py-3 font-mono text-[10px] tracking-tight text-muted">
              Live floor at Westlands and Kiambu Road
            </p>
          </div>
        }
      />

      <Section className="pt-10">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Filter rail */}
          <aside className="hidden lg:sticky lg:top-32 lg:block lg:self-start">
            {rail}
          </aside>

          {/* Results */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <p className="font-mono text-[11px] tracking-tight text-muted">
                <span className="text-ink">{results.length}</span> of {vehicles.length} vehicles
                {results.length ? (
                  <>
                    {" "}· from <span className="text-ink">{kes(Math.min(...results.map((r) => effectivePrice(r))))}</span>
                  </>
                ) : null}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={() => setSheet(true)} className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-card px-3 text-sm lg:hidden">
                  <SlidersHorizontal strokeWidth={1.75} className="h-4 w-4" /> Filters{active.length ? " (" + active.length + ")" : ""}
                </button>
                <AlertButton label={[make, q, maxPrice < 19000000 ? "under " + kesShort(maxPrice) : ""].filter(Boolean).join(" ") || "Any car"} suggested={maxPrice < 19000000 ? maxPrice : undefined} button="Price alert" className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-border bg-card px-3 text-sm hover:border-ink" />
                <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectCls + " h-10 w-48"}>
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <div className="flex overflow-hidden rounded-pill border border-border">
                  <button
                    type="button"
                    aria-label="Grid view"
                    onClick={() => setDense(false)}
                    className={"flex h-10 w-10 items-center justify-center " + (!dense ? "bg-ink text-paper" : "text-muted")}
                  >
                    <LayoutGrid strokeWidth={1.75} className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="List view"
                    onClick={() => setDense(true)}
                    className={"flex h-10 w-10 items-center justify-center " + (dense ? "bg-ink text-paper" : "text-muted")}
                  >
                    <Rows3 strokeWidth={1.75} className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {active.length ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {active.map((a) => (
                  <button
                    key={a.v}
                    type="button"
                    onClick={a.clear}
                    className="inline-flex items-center gap-1.5 rounded-pill bg-ink px-2.5 py-1 font-mono text-[10px] tracking-tight text-paper"
                  >
                    {a.v} <X strokeWidth={2} className="h-3 w-3" />
                  </button>
                ))}
              </div>
            ) : null}

            {results.length === 0 && (loading || error || vehicles.length === 0) ? (
              <div className="mt-10 flex flex-col items-center rounded-card border border-dashed border-border bg-card px-8 py-20 text-center">
                <SearchX strokeWidth={1.5} className="h-8 w-8 text-faint" />
                <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                  {loading ? "Loading vehicles…" : error ? "We couldn't load the vehicles" : "No vehicles listed yet"}
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  {loading
                    ? "One moment while we fetch the latest stock."
                    : error
                      ? "Please check your internet connection and try again. If it keeps happening, contact us."
                      : "Our stock is being updated. Tell us what you are looking for and we will source it for you."}
                </p>
                <div className="mt-6 flex gap-3">
                  {error ? <Button onClick={() => window.location.reload()} variant="ink" size="sm">Try again</Button> : null}
                  <Button to="/contact" variant="outline" size="sm">Request a car</Button>
                </div>
              </div>
            ) : results.length === 0 ? (
              <div className="mt-10 flex flex-col items-center rounded-card border border-dashed border-border bg-card px-8 py-20 text-center">
                <SearchX strokeWidth={1.5} className="h-8 w-8 text-faint" />
                <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                  Nothing in stock at that combination
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  Loosen the price ceiling or drop a filter. We can also source the exact spec for you.
                </p>
                <div className="mt-6 flex gap-3">
                  <Button onClick={clearAll} variant="ink" size="sm">
                    Clear all filters
                  </Button>
                  <Button to="/contact" variant="outline" size="sm">
                    Request a car
                  </Button>
                </div>
              </div>
            ) : dense ? (
              <div className="mt-6 overflow-hidden rounded-card border border-border bg-card">
                {results.map((v, i) => (
                  <Link
                    key={v.id}
                    to={"/vehicles/" + v.slug}
                    className={
                      "flex items-center gap-4 px-4 py-3.5 hover:bg-paper-deep " +
                      (i > 0 ? "border-t border-border-soft" : "")
                    }
                  >
                    <Photo id={realPhoto(v.photo)} w={200} h={150} alt={v.model} className="h-14 w-20 shrink-0 rounded-md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-semibold tracking-tight text-ink">
                        {v.year} {v.make} {v.model}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        {(v.mileage / 1000).toFixed(0)}k km · {v.fuel} · {v.gearbox} · {v.origin}
                      </p>
                    </div>
                    <span className="hidden items-center gap-1.5 font-mono text-[10px] text-muted sm:inline-flex">
                      <StatusDot status={v.status} /> {v.status}
                    </span>
                    <span className="w-32 shrink-0 text-right font-mono text-sm tracking-tight text-flame">
                      {kes(effectivePrice(v))}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((v) => (
                  <VehicleCard key={v.id} v={v} />
                ))}
              </div>
            )}

            {results.length > 0 ? (
              <div className="mt-10 flex flex-col items-center gap-3 rounded-card bg-paper-deep px-6 py-8 text-center">
                <Chip tint="bg-card" text="text-ink">
                  End of stock list
                </Chip>
                <p className="max-w-md text-sm leading-relaxed text-muted">
                  New units land every Thursday. Set a price alert and we'll message you on WhatsApp before
                  the car goes on the site.
                </p>
                <Button to="/account/profile" variant="ink" size="sm">
                  Set a price alert
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </Section>
      {sheet ? (
        <div className="fixed inset-0 z-[80] flex items-end bg-ink/60 lg:hidden" onClick={() => setSheet(false)}>
          <section role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full overflow-y-auto rounded-t-md bg-bone">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-bone px-5 py-3">
              <p className="font-display text-lg font-semibold">Filters</p>
              <button type="button" onClick={() => setSheet(false)} aria-label="Close filters" className="rounded-sm p-2 hover:bg-kraft"><X size={20} strokeWidth={1.5} /></button>
            </div>
            <div className="p-3">{rail}</div>
            <div className="sticky bottom-0 flex gap-2 border-t border-border bg-bone p-4">
              <button type="button" onClick={clearAll} className="flex-1 rounded-sm border border-line-strong px-4 py-3 text-sm">Clear all</button>
              <button type="button" onClick={() => setSheet(false)} className="flex-1 rounded-sm bg-ink px-4 py-3 text-sm font-medium text-bone">Show {results.length} cars</button>
            </div>
          </section>
        </div>
      ) : null}
    </SiteLayout>
  );
}