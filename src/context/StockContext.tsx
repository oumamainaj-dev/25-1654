import { createContext, useContext, type ReactNode } from "react";
import { useVehicles } from "../hooks/useVehicles";
import type { Vehicle } from "../data/vehicles";

type Stock = { vehicles: Vehicle[]; loading: boolean; error: boolean };
const Ctx = createContext<Stock>({ vehicles: [], loading: true, error: false });

/** One live vehicle subscription shared by the header bar, popups and every home section. */
export function StockProvider({ children }: { children: ReactNode }) {
  const s = useVehicles();
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>;
}

export const useStock = () => useContext(Ctx);