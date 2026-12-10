import { useEffect, useState } from "react";
import { subscribePromo, DEFAULT_PROMO, type PromoSettings } from "../services/settings.service";

/** Live promotion switches set by staff under Hot deals. Defaults apply until loaded. */
export function usePromo(): PromoSettings {
  const [p, setP] = useState<PromoSettings>(DEFAULT_PROMO);
  useEffect(() => subscribePromo(setP), []);
  return p;
}