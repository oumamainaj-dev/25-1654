import { useState } from "react";
import { Link } from "react-router-dom";
import { Gauge, Fuel, Cog, Ship, ArrowUpRight, Heart } from "lucide-react";
import { kes, realPhoto, type Vehicle } from "../data/vehicles";
import { Photo, StatusDot, Chip } from "./ui";
import { useWishlistActions } from "../context/WishlistContext";
import { isDealActive, effectivePrice, dealPercent } from "../lib/deals";

const KLASS_CHIP: Record<string, { tint: string; text: string }> = {
  "Budget-Friendly": { tint: "bg-gold-soft", text: "text-gold" },
  "Mid-Range": { tint: "bg-sky-soft", text: "text-sky" },
  Premium: { tint: "bg-plum-soft", text: "text-plum" },
};

export default function VehicleCard({ v, wide = false }: { v: Vehicle; wide?: boolean }) {
  const chip = KLASS_CHIP[v.klass];
  const deal = isDealActive(v);
  const wish = useWishlistActions();
  const saved = wish.has(v.slug);
  const [wishErr, setWishErr] = useState(false);
  return (
    <article
      className={
        "group flex flex-col overflow-hidden rounded-card border border-border bg-card hover:border-ink " +
        (wide ? "w-[340px] shrink-0 snap-start" : "")
      }
    >
      <div className="relative">
        <Photo id={realPhoto(v.photo)} w={720} h={520} alt={v.make + " " + v.model} className="aspect-[4/3]" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <Chip tint={chip.tint} text={chip.text} className="bg-card/95">
            {v.klass}
          </Chip>
          {deal ? (
            <span className="rounded-md bg-flame px-2 py-1 font-mono text-[10px] font-semibold tracking-tight text-paper">
              HOT DEAL · −{dealPercent(v)}%
            </span>
          ) : null}
        </div>
        <button
          type="button"
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={saved}
          onClick={() => { setWishErr(false); wish.toggle(v.slug).catch(() => { setWishErr(true); window.setTimeout(() => setWishErr(false), 3500); }); }}
          className={
            "absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-pill border bg-card hover:border-flame hover:text-flame " +
            (saved ? "border-flame text-flame" : "border-border text-muted")
          }
        >
          <Heart strokeWidth={1.75} className={"h-4 w-4 " + (saved ? "fill-current" : "")} />
        </button>
        {wishErr ? <span role="alert" className="absolute top-12 right-3 rounded-md bg-ink px-2 py-1 font-mono text-[10px] text-paper">Could not save. Try again.</span> : null}
        <div className="absolute bottom-0 left-0 flex items-center gap-1.5 rounded-tr-md bg-ink px-2.5 py-1.5 font-mono text-[10px] tracking-tight text-paper">
          <StatusDot status={v.status} /> {v.status}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-mono text-[11px] tracking-tight text-muted">
            {v.year} · {v.id}
          </p>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-tight text-faint">
            <Ship strokeWidth={1.5} className="h-3 w-3" /> {v.origin}
          </span>
        </div>

        <h3 className="mt-1.5 font-display text-[1.05rem] leading-tight font-semibold tracking-tight text-ink">
          {v.make} {v.model}
        </h3>

        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-2 font-mono text-lg tracking-tight text-flame">
          {kes(effectivePrice(v))}
          {deal ? <span className="text-[12px] text-faint line-through">{kes(v.price)}</span> : null}
        </p>

        <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-border-soft pt-3.5 font-mono text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Gauge strokeWidth={1.5} className="h-3.5 w-3.5 text-faint" />
            {(v.mileage / 1000).toFixed(0)}k km
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Fuel strokeWidth={1.5} className="h-3.5 w-3.5 text-faint" />
            {v.fuel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Cog strokeWidth={1.5} className="h-3.5 w-3.5 text-faint" />
            {v.gearbox}
          </span>
        </div>

        <Link
          to={"/vehicles/" + v.slug}
          className="mt-4 inline-flex items-center justify-between rounded-md border border-border px-3.5 py-2.5 text-[13px] font-medium tracking-tight text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-paper"
        >
          View details
          <ArrowUpRight strokeWidth={1.75} className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
} 