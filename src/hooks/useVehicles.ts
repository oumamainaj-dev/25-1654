import { useEffect, useState } from "react";
import { subscribeVehicles, subscribeVehicle } from "../services/vehicles.service";
import type { Vehicle } from "../data/vehicles";

/** Replaces: import { vehicles } from "../data/vehicles" */
export function useVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeVehicles(
      (v) => {
        setVehicles(v);
        setError(false);
        setLoading(false);
      },
      () => {
        setError(true);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  // `error` = the live query failed (not the same as an empty catalogue).
  return { vehicles, loading, error };
}

/** Replaces: bySlug(slug) for the VehicleDetail.tsx screen — stays live too,
 *  so a status change in the admin panel updates an open detail page instantly. */
export function useVehicle(slug: string | undefined) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setVehicle(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = subscribeVehicle(slug, (v) => {
      setVehicle(v);
      setLoading(false);
    });
    return unsubscribe;
  }, [slug]);

  return { vehicle, loading };
}