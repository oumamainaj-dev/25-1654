import { useCallback, useEffect, useState } from "react";
import { Ship } from "lucide-react";
import RouteMap from "./RouteMap";
import LiveVesselTraffic from "./LiveVesselTraffic";
import { Button, Card, inputCls, Section, SectionHead } from "./ui";
import { SHIP_STAGES } from "../data/site";
import { trackShipment, type PublicShipment } from "../services/shipments.service";

/**
 * Public "Track My Shipment" tool. Replaces Tracking() in screens/Shipping.tsx.
 * It never loads the shipments table: it asks the database for ONE shipment by its exact
 * shipment ID or Bill of Lading number, so visitors cannot see anyone else's shipments.
 */
export default function TrackShipment() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const [shipment, setShipment] = useState<PublicShipment | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "notfound" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const lookup = useCallback(async (q: string, quiet = false) => {
    if (!quiet) setStatus("loading");
    try {
      const found = await trackShipment(q);
      if (found) {
        setShipment(found);
        setStatus("idle");
      } else if (!quiet) {
        setShipment(null);
        setStatus("notfound");
      }
    } catch (err) {
      if (!quiet) {
        setShipment(null);
        setErrorMsg(err instanceof Error ? err.message : "");
        setStatus("error");
      }
    }
  }, []);

  function track() {
    const q = query.trim();
    if (!q) return;
    setSearched(q);
    lookup(q);
  }

  // While a shipment is on screen, refresh it every minute so stage and ETA changes appear without a reload.
  useEffect(() => {
    if (!shipment || !searched) return;
    const t = setInterval(() => lookup(searched, true), 60_000);
    return () => clearInterval(t);
  }, [shipment?.id, searched, lookup]);

  return (
    <Section className="pt-14" id="track">
      <SectionHead
        eyebrow="Live tracking"
        title="Know where the ship is, not just that it shipped"
        lead="Enter your shipment ID (TA-SHP-…) or Bill of Lading number from your booking confirmation."
      />
      <Card className="mt-8 p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (status === "notfound" || status === "error") setStatus("idle");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") track();
            }}
            placeholder="e.g. TA-SHP-7K2M-9QXD"
            className={inputCls}
          />
          <Button onClick={track} disabled={status === "loading" || !query.trim()}>
            <Ship className="h-4 w-4" /> {status === "loading" ? "Searching…" : "Track My Shipment"}
          </Button>
        </div>

        {status === "notfound" ? (
          <p className="mt-3 text-xs text-flame">
            No shipment matches &quot;{searched}&quot;. Check the ID or Bill of Lading number on your booking confirmation, or call us.
          </p>
        ) : null}
        {status === "error" ? (
          <p className="mt-3 text-xs text-flame">{errorMsg || "Could not look that up right now. Check your connection and try again."}</p>
        ) : null}

        {shipment ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-4">
              <RouteMap origin={shipment.origin} vessel={shipment.vessel} stage={shipment.stage} eta={shipment.eta} />
              {shipment.stage >= 1 && shipment.stage < 3 ? (
                <LiveVesselTraffic
                  origin={shipment.origin}
                  mmsi={shipment.mmsi}
                  vesselName={shipment.mmsi ? shipment.vessel : undefined}
                />
              ) : null}
            </div>
            <div className="rounded-md bg-paper-deep p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Shipment details</p>
              <p className="mt-3 font-display text-lg font-semibold text-ink">{shipment.vehicle}</p>
              <dl className="mt-4 space-y-2 font-mono text-[11px] text-muted">
                <div className="flex justify-between gap-3">
                  <dt>Shipment ID</dt>
                  <dd className="text-ink">{shipment.id}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Bill of Lading</dt>
                  <dd className="text-ink">{shipment.bl}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Status</dt>
                  <dd className="text-ink">{SHIP_STAGES[shipment.stage]}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>ETA</dt>
                  <dd className="text-ink">{shipment.eta}</dd>
                </div>
              </dl>
            </div>
          </div>
        ) : null}
      </Card>
    </Section>
  );
}