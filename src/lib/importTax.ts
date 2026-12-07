/** Kenya used-vehicle import taxes, worked out the way KRA states them:
 *   import duty 25% of the customs value (CIF)
 *   excise duty 20% (engines up to 1,500 cc) or 25% (above 1,500 cc), on CIF + import duty
 *   VAT 16% on CIF + import duty + excise duty
 *   Import Declaration Fee (IDF) 3.5% and Railway Development Levy (RDL) 2%, both on CIF
 * The customs value is NOT the invoice price: KRA derives it from its Current Retail Selling Price (CRSP) list.
 * Checked against the worked example on kra.go.ke (1800 cc Toyota Auris, CIF 623,855.40 → total taxes 541,194.56). */
export type EngineBand = "upto1500" | "over1500";

export const IMPORT_RATES = { duty: 0.25, vat: 0.16, idf: 0.035, rdl: 0.02, excise: { upto1500: 0.2, over1500: 0.25 } } as const;

export function importTaxes(cif: number, band: EngineBand) {
  const value = Number.isFinite(cif) && cif > 0 ? cif : 0;
  const duty = value * IMPORT_RATES.duty;
  const excise = (value + duty) * IMPORT_RATES.excise[band];
  const vat = (value + duty + excise) * IMPORT_RATES.vat;
  const idf = value * IMPORT_RATES.idf;
  const rdl = value * IMPORT_RATES.rdl;
  const total = duty + excise + vat + idf + rdl;
  return { cif: value, duty, excise, vat, idf, rdl, total, landed: value + total };
} 