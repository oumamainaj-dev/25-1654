import { useEffect, useMemo, useState } from "react";
import type { Vehicle } from "../data/vehicles";
import { isDealActive, dealPercent, dealSaving } from "./deals";

const pad = (n: number) => String(n).padStart(2, "0");

/** Everything the flash-sale bar, popup and section need, taken from the live hot deals.
 *  The countdown runs to the soonest deal end date; with no end dates there is no timer. */
export function useFlash(vehicles: Vehicle[]) {
  const deals = useMemo(
    () => vehicles.filter((v) => isDealActive(v)).sort((a, b) => dealPercent(b) - dealPercent(a)),
    [vehicles],
  );
  const endsAt = useMemo(() => {
    const ts = deals
      .filter((v) => v.dealEndsAt)
      .map((v) => new Date(v.dealEndsAt + "T23:59:59").getTime())
      .filter((n) => !Number.isNaN(n));
    return ts.length ? Math.min(...ts) : null;
  }, [deals]);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (endsAt === null) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [endsAt]);

  const left = endsAt === null ? null : Math.max(0, Math.floor((endsAt - now) / 1000));
  const d = left === null ? 0 : Math.floor(left / 86400);
  const h = left === null ? 0 : Math.floor((left % 86400) / 3600);
  const m = left === null ? 0 : Math.floor((left % 3600) / 60);
  const s = left === null ? 0 : left % 60;
  return {
    deals,
    best: deals[0] as Vehicle | undefined,
    hasTimer: left !== null,
    d, h: pad(h), m: pad(m), s: pad(s),
    hms: (d > 0 ? `${d}d ` : "") + `${pad(h)}:${pad(m)}:${pad(s)}`,
    maxPct: deals.length ? Math.max(...deals.map((v) => dealPercent(v))) : 0,
    maxSaving: deals.length ? Math.max(...deals.map((v) => dealSaving(v))) : 0,
  };
}