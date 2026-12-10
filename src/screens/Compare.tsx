import { Link, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { Photo } from "../components/ui";
import { kes, realPhoto, type Vehicle } from "../data/vehicles";
import { LENDERS } from "../data/site";
import { effectivePrice } from "../lib/deals";
import { monthly } from "../lib/payment";
import { useCompare } from "../lib/compare";
import { useStock } from "../context/StockContext";

type Row = { label: string; value: (v: Vehicle) => string; score?: (v: Vehicle) => number; best?: "low" | "high"; note?: string };

export default function Compare() {
  return (
    <SiteLayout>
      <CompareBody />
    </SiteLayout>
  );
}

function CompareBody() {
  const [params, setParams] = useSearchParams();
  const { list, toggle } = useCompare();
  const { vehicles, loading } = useStock();
  const urlSlugs = (params.get("ids") || "").split(",").filter(Boolean);
  const slugs = (urlSlugs.length ? urlSlugs : list).slice(0, 3);
  const cars = slugs.map((s) => vehicles.find((v) => v.slug === s)).filter((v): v is Vehicle => Boolean(v));
  const lender = LENDERS[0];

  function remove(slug: string) {
    if (!urlSlugs.length) toggle(slug);
    const next = slugs.filter((s) => s !== slug);
    setParams(next.length ? { ids: next.join(",") } : {});
  }

  const rows: Row[] = [
    { label: "Price", value: (v) => kes(effectivePrice(v)), score: effectivePrice, best: "low" },
    ...(lender
      ? [{ label: "Monthly estimate", value: (v: Vehicle) => `${kes(monthly(effectivePrice(v), lender.deposit ?? 20, Math.min(48, lender.maxTerm ?? 48), lender.rate))}/mo`, score: (v: Vehicle) => monthly(effectivePrice(v), lender.deposit ?? 20, Math.min(48, lender.maxTerm ?? 48), lender.rate), best: "low" as const, note: "Estimate only. Not a loan offer." }]
      : []),
    { label: "Year", value: (v) => String(v.year), score: (v) => v.year, best: "high" },
    { label: "Mileage", value: (v) => `${v.mileage.toLocaleString("en-KE")} km`, score: (v) => v.mileage, best: "low" },
    { label: "Fuel", value: (v) => v.fuel },
    { label: "Gearbox", value: (v) => v.gearbox },
    { label: "Drive", value: (v) => v.drive },
    { label: "Engine", value: (v) => v.engine || "—" },
    { label: "Body", value: (v) => v.body || "—" },
    { label: "Seats", value: (v) => String(v.seats) },
    { label: "Colour", value: (v) => v.colour || "—" },
    { label: "Origin", value: (v) => v.origin },
    { label: "Status", value: (v) => v.status },
  ];

  const bestOf = (r: Row) => {
    if (!r.score || cars.length < 2) return [] as string[];
    const scores = cars.map(r.score);
    const target = r.best === "high" ? Math.max(...scores) : Math.min(...scores);
    if (scores.every((s) => s === target)) return [];
    return cars.filter((v) => r.score!(v) === target).map((v) => v.slug);
  };

  return (
    <main className="min-h-[55vh] bg-paper px-5 py-8 md:px-10 md:py-10">
      <div className="mx-auto max-w-[1440px]">
        <p className="text-xs tracking-[0.16em] text-teal">SHORTLIST</p>
        <h1 className="mt-2 font-display text-[32px] leading-tight font-semibold tracking-tight md:text-[40px]">Compare cars</h1>

        {cars.length < 2 ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border border-line bg-bone p-5">
            <div>
              <h2 className="font-display text-xl font-semibold">{cars.length ? "Add another car to compare" : loading ? "Loading…" : "Your comparison is empty"}</h2>
              <p className="mt-1 text-sm text-muted">Tick "Add to compare" on up to 3 cars to see prices and specs side by side.</p>
            </div>
            <Link to="/vehicles" className="rounded-sm bg-ink px-5 py-3 text-sm font-medium text-bone hover:bg-ink-soft">Browse cars</Link>
          </div>
        ) : null}

        {cars.length ? (
          <div className="mt-7 overflow-x-auto border border-line bg-bone">
            <table className="w-full min-w-[720px] table-fixed border-collapse text-left">
              <thead>
                <tr>
                  <th className="sticky left-0 z-20 w-[150px] border-b border-line bg-kraft p-4 align-top text-xs font-medium tracking-wide text-muted md:w-[190px]">COMPARE</th>
                  {cars.map((v) => (
                    <th key={v.slug} className="w-[260px] border-b border-l border-line bg-bone p-4 align-top">
                      <div className="relative">
                        <Photo id={realPhoto(v.photo)} w={520} h={300} alt={`${v.year} ${v.make} ${v.model}`} className="h-[150px] w-full" />
                        <button onClick={() => remove(v.slug)} aria-label={`Remove ${v.make} ${v.model}`} className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center bg-card/95 text-ink hover:text-oxide">
                          <X size={16} strokeWidth={1.5} />
                        </button>
                      </div>
                      <h2 className="mt-3 font-display text-lg leading-tight font-semibold">{v.make} {v.model}</h2>
                      <Link to={"/vehicles/" + v.slug} className="mt-3 inline-block rounded-sm bg-ink px-3.5 py-2 text-xs font-medium text-bone hover:bg-ink-soft">View car</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const best = bestOf(r);
                  const vals = cars.map(r.value);
                  const differs = new Set(vals).size > 1;
                  return (
                    <tr key={r.label}>
                      <th scope="row" className="sticky left-0 z-10 border-b border-line bg-kraft px-4 py-3 text-xs font-medium text-muted">{r.label}</th>
                      {cars.map((v, i) => (
                        <td key={v.slug} className="border-b border-l border-line bg-card px-4 py-3 align-top text-sm">
                          <span className={best.includes(v.slug) ? "font-medium text-teal" : differs ? "text-ink" : "text-muted"}>{vals[i]}</span>
                          {best.includes(v.slug) ? <span className="ml-2 inline-block border border-teal-line px-1.5 py-0.5 font-mono text-[9px] tracking-wide text-teal">{r.best === "high" ? "Newest" : "Lowest"}</span> : null}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
        <p className="mt-5 text-xs text-muted-2">Prices show any active hot deal. Monthly figures are estimates using a typical lender's rate and a deposit, not a loan offer.</p>
      </div>
    </main>
  );
}