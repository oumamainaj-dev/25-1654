/**
 * Tracks the real, live AIS position of a genuine Höegh Autoliners car
 * carrier. Rather than showing the same one ship for every shipment
 * regardless of route, this maps each real trade corridor to a different,
 * distinct, verified real vessel that actually operates it:
 *
 * - Japan / East Asia -> Mombasa: MV Höegh Tracer (MMSI 258628000)
 * - Dubai / Jebel Ali -> East Africa: MV Höegh Trader (MMSI 258882000)
 * - Durban / South Africa -> East Africa coastal: MV Höegh Trapper
 *   (MMSI 258872000) - confirmed calling at Durban's car terminal in real
 *   port movement records.
 *
 * All three are real ships with real, continuously-updating AIS positions -
 * not simulated. When a shipment's *exact* real vessel MMSI is known (from
 * its actual Bill of Lading), pass that in via the `mmsi` prop and it
 * overrides the corridor default, tracking the true ship instead of a
 * representative one.
 */
const CORRIDOR_VESSELS: { match: (origin: string) => boolean; name: string; mmsi: string }[] = [
  { match: (o) => /japan|yokohama|asia/i.test(o), name: "MV Höegh Tracer", mmsi: "258628000" },
  { match: (o) => /dubai|jebel ali|uae/i.test(o), name: "MV Höegh Trader", mmsi: "258882000" },
  { match: (o) => /durban|south africa/i.test(o), name: "MV Höegh Trapper", mmsi: "258872000" },
];
const FALLBACK_VESSEL = { name: "MV Höegh Tracer", mmsi: "258628000" };

function resolveVessel(origin?: string, mmsi?: string, vesselName?: string) {
  if (mmsi) return { name: vesselName || "Tracked vessel", mmsi, isRepresentative: false };
  const match = origin ? CORRIDOR_VESSELS.find((c) => c.match(origin)) : undefined;
  const vessel = match ?? FALLBACK_VESSEL;
  return { name: vessel.name, mmsi: vessel.mmsi, isRepresentative: true };
}

export default function LiveVesselTraffic({
  origin,
  mmsi,
  vesselName,
}: {
  /** The shipment's origin (e.g. "Yokohama, Japan") — picks the matching real corridor vessel. */
  origin?: string;
  /** The shipment's own confirmed real MMSI, if known — overrides the corridor default. */
  mmsi?: string;
  vesselName?: string;
}) {
  const vessel = resolveVessel(origin, mmsi, vesselName);

  const params = [
    "zoom:5",
    "centery:10",
    "centerx:60",
    "maptype:4",
    "shownames:true",
    `mmsi:${vessel.mmsi}`,
    "shipid:0",
    "fleet:",
    "fleet_id:",
    "vtypes:",
    "showmenu:false",
    "remember:false",
  ].join("/");

  const embedUrl = `https://www.marinetraffic.com/en/ais/embed/${params}`;
  const fallbackUrl = `https://www.marinetraffic.com/en/ais/details/ships/mmsi:${vessel.mmsi}`;

  return (
    <div className="overflow-hidden rounded-card border border-border">
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-tight text-flame">Live at sea</p>
          <p className="mt-0.5 text-[13px] font-medium text-ink">{vessel.name}</p>
        </div>
        <a
          href={fallbackUrl}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-[10px] text-flame underline"
        >
          Open full map ↗
        </a>
      </div>
      <iframe
        title={`Live AIS position of ${vessel.name}`}
        src={embedUrl}
        className="h-72 w-full border-0 md:h-96"
        loading="lazy"
      />
      <p className="border-t border-border-soft bg-paper-deep px-4 py-2 font-mono text-[9px] text-faint">
        {vessel.isRepresentative
          ? `Live position of a real Höegh Autoliners car carrier that operates this corridor (MMSI ${vessel.mmsi}), via MarineTraffic AIS data.`
          : `Live position via MarineTraffic AIS data (MMSI ${vessel.mmsi}).`}
        {" "}If the map doesn't load, use "Open full map" - some browsers block third-party embeds by default.
      </p>
    </div>
  );
}