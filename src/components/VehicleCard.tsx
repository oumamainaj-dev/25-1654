import { useState } from "react";
import { Link } from "react-router-dom";
import { Columns3, Heart, MapPin } from "lucide-react";
import { kes, realPhoto, type Vehicle } from "../data/vehicles";
import { Photo, StatusDot } from "./ui";
import { useWishlistActions } from "../context/WishlistContext";
import { isDealActive, effectivePrice, dealPercent, dealSaving } from "../lib/deals";
import { useCompare } from "../lib/compare";
import { monthly } from "../lib/payment";
import { LENDERS } from "../data/site";

export default function VehicleCard({ v, wide = false }: { v: Vehicle; wide?: boolean }) {
  const wish = useWishlistActions();
  const cmp = useCompare();
  const saved = wish.has(v.slug);
  const [wishErr, setWishErr] = useState(false);
  const deal = isDealActive(v);
  const price = effectivePrice(v);
  const lender = LENDERS[0];
  const inCompare = cmp.has(v.slug);

  return (
    <article
      className={
        "group flex flex-col border border-line bg-card hover:border-line-strong " +
        (wide ? "w-[300px] shrink-0 snap-start sm:w-[320px]" : "")
      }
    >
      <div className="relative">
        <Photo id={realPhoto(v.photo)} w={720} h={520} alt={v.make + " " + v.model} className="h-[170px] w-full" />
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {deal ? (
            <span className="bg-oxide px-2 py-1 font-mono text-xs text-bone">−{dealPercent(v)}%</span>
          ) : null}
          <span className={"px-2 py-1 text-xs font-medium tracking-wide " + (v.origin === "Locally used" || v.origin === "Brand new" ? "bg-teal text-bone" : "bg-gold-bright text-ink")}>
            {v.origin === "Locally used" ? "In Kenya" : v.origin === "Brand new" ? "Brand new" : "Ex-" + v.origin}
          </span>
        </div>
        <button
          type="button"
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={saved}
          onClick={() => {
            setWishErr(false);
            wish.toggle(v.slug).catch(() => {
              setWishErr(true);
              window.setTimeout(() => setWishErr(false), 3500);
            });
          }}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-card/90 text-ink hover:bg-card"
        >
          <Heart size={15} strokeWidth={1.5} className={saved ? "fill-oxide text-oxide" : ""} />
        </button>
        {wishErr ? <span role="alert" className="absolute top-12 right-3 rounded-xs bg-ink px-2 py-1 font-mono text-[10px] text-paper">Could not save. Try again.</span> : null}
        <div className="absolute bottom-0 left-0 flex items-center gap-1.5 bg-ink px-2.5 py-1.5 font-mono text-[10px] tracking-tight text-paper">
          <StatusDot status={v.status} /> {v.status}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-semibold tracking-tight">
          {v.make} {v.model} <span className="font-mono text-muted">{v.year}</span>
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">
          {(v.mileage / 1000).toFixed(0)}k km · {v.fuel} · {v.gearbox}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-teal">
          <MapPin size={11} strokeWidth={1.5} />
          {v.origin === "Locally used" || v.origin === "Brand new" ? "In Kenya" : "Imported from " + v.origin}
        </p>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2 font-mono text-[17px] font-medium">
          {kes(price)}
          {deal ? <span className="text-xs font-normal text-muted-2 line-through">{kes(v.price)}</span> : null}
        </p>
        {deal ? (
          <p className="text-xs text-teal">You save {kes(dealSaving(v))}</p>
        ) : (
          <p className="text-xs text-muted">
            from {kes(monthly(price, lender.deposit, 48, lender.rate))}/mo · {lender.deposit}% deposit
          </p>
        )}
        <div className="mt-4 flex gap-2">
          <Link
            to={"/vehicles/" + v.slug}
            className="flex-1 rounded-xs bg-oxide py-2.5 text-center text-[13px] font-medium text-bone hover:bg-oxide-deep"
          >
            View details
          </Link>
        </div>
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-muted hover:text-ink">
          <input
            type="checkbox"
            checked={inCompare}
            disabled={!inCompare && cmp.full}
            onChange={() => cmp.toggle(v.slug)}
            className="h-3.5 w-3.5 accent-teal"
          />
          <Columns3 size={13} strokeWidth={1.5} />
          Add to compare
        </label>
      </div>
    </article>
  );
}