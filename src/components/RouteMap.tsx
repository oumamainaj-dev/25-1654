import { Ship, Anchor } from "lucide-react";
import { SHIP_STAGES } from "../data/site";

type Props = {
  origin: string;
  vessel: string;
  stage: number; // 0..4
  eta: string;
  compact?: boolean;
};

/* Origin anchor points on the schematic ocean plate. */
const ORIGINS: Record<string, { x: number; y: number; label: string }> = {
  "Yokohama, Japan": { x: 82, y: 26, label: "Yokohama" },
  "Jebel Ali, Dubai": { x: 62, y: 30, label: "Jebel Ali" },
  "Durban, South Africa": { x: 46, y: 82, label: "Durban" },
};

export default function RouteMap({ origin, vessel, stage, eta, compact = false }: Props) {
  const o = ORIGINS[origin] ?? ORIGINS["Jebel Ali, Dubai"];
  const dest = { x: 34, y: 52 };
  const mid = { x: (o.x + dest.x) / 2 + 6, y: (o.y + dest.y) / 2 - 10 };
  const t = Math.min(Math.max(stage / 4, 0.04), 1);

  // Quadratic bezier point at t — the vessel marker.
  const px = (1 - t) * (1 - t) * o.x + 2 * (1 - t) * t * mid.x + t * t * dest.x;
  const py = (1 - t) * (1 - t) * o.y + 2 * (1 - t) * t * mid.y + t * t * dest.y;
  const path = `M ${o.x} ${o.y} Q ${mid.x} ${mid.y} ${dest.x} ${dest.y}`;

  return (
    <div className="overflow-hidden rounded-card border border-border bg-ink">
      <div className="relative">
        <svg viewBox="0 0 100 100" className="h-56 w-full md:h-72" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M 6 0 L 0 0 0 6" fill="none" stroke="#2a2820" strokeWidth="0.25" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="#16150f" />
          <rect width="100" height="100" fill="url(#grid)" />

          {/* Landmasses, schematic */}
          <path d="M18 34 L30 30 L38 40 L36 58 L30 74 L22 66 L16 50 Z" fill="#252318" stroke="#3a372a" strokeWidth="0.4" />
          <path d="M40 74 L52 78 L50 92 L38 90 Z" fill="#252318" stroke="#3a372a" strokeWidth="0.4" />
          <path d="M52 16 L74 12 L78 26 L64 34 L54 28 Z" fill="#252318" stroke="#3a372a" strokeWidth="0.4" />
          <path d="M78 18 L92 14 L96 30 L84 34 Z" fill="#252318" stroke="#3a372a" strokeWidth="0.4" />

          <path d={path} fill="none" stroke="#3f3b2c" strokeWidth="0.9" />
          <path d={path} fill="none" stroke="#dc3a15" strokeWidth="1" pathLength={1} strokeDasharray={t + " 1"} />

          <circle cx={o.x} cy={o.y} r="1.4" fill="#eaa617" />
          <circle cx={dest.x} cy={dest.y} r="1.8" fill="#1c6b4c" />
          <circle cx={px} cy={py} r="2.4" fill="#dc3a15" stroke="#16150f" strokeWidth="0.8" />
        </svg>

        <span className="absolute top-4 left-4 rounded-pill bg-gold-soft px-2.5 py-1 font-mono text-[10px] tracking-tight text-gold">
          {o.label}
        </span>
        <span className="absolute right-4 bottom-14 rounded-pill bg-acacia-soft px-2.5 py-1 font-mono text-[10px] tracking-tight text-acacia">
          Mombasa · KPA
        </span>
        <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-pill border border-ink-soft bg-ink px-2.5 py-1 font-mono text-[10px] tracking-tight text-flame">
          <span className="inline-block h-1.5 w-1.5 rounded-pill bg-flame" /> Live AIS
        </span>
      </div>

      <div className="border-t border-ink-soft p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-tight text-white">
            <Ship strokeWidth={1.75} className="h-4 w-4 text-flame" /> {vessel}
          </p>
          <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-tight text-paper-deep">
            <Anchor strokeWidth={1.5} className="h-3.5 w-3.5 text-acacia" /> ETA {eta}
          </p>
        </div>

        {!compact ? (
          <div className="mt-5">
            <div className="flex h-1.5 gap-1">
              {SHIP_STAGES.map((s, i) => (
                <span
                  key={s}
                  className={"h-1.5 flex-1 rounded-pill " + (i <= stage ? "bg-flame" : "bg-ink-soft")}
                />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1">
              {SHIP_STAGES.map((s, i) => (
                <p
                  key={s}
                  className={
                    "font-mono text-[9px] leading-tight tracking-tight " +
                    (i <= stage ? "text-paper" : "text-faint")
                  }
                >
                  {s}
                </p>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
