import { useMemo, useState } from "react";
import { Card, Field, inputCls, Section, SectionHead, selectCls } from "./ui";
import { kes } from "../data/vehicles";
import { IMPORT_RATES, importTaxes, type EngineBand } from "../lib/importTax";

/** Interactive import-tax estimator for the public Shipping page.
 *  Uses the rates and bases KRA publishes; the customs value is the visitor's own estimate. */
export default function ImportDutyCalculator() {
  const [cif, setCif] = useState(2_340_000);
  const [band, setBand] = useState<EngineBand>("over1500");
  const t = useMemo(() => importTaxes(cif, band), [cif, band]);
  const exciseRate = IMPORT_RATES.excise[band] * 100;

  const rows: [string, string, number][] = [
    ["Import duty", "25% of customs value", t.duty],
    ["Excise duty", `${exciseRate}% of (customs value + import duty)`, t.excise],
    ["VAT", "16% of (customs value + import duty + excise)", t.vat],
    ["Import Declaration Fee", "3.5% of customs value", t.idf],
    ["Railway Development Levy", "2% of customs value", t.rdl],
  ];

  return (
    <Section className="pt-14" id="duty-calculator">
      <SectionHead
        eyebrow="Duty calculator"
        title="Estimate your import taxes"
        lead="Enter the customs value (the CIF figure KRA assesses) and the engine size. The rates are the ones KRA publishes."
      />
      <Card className="mt-8 p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-5">
            <Field label="Customs value, CIF (KES)">
              <input
                type="number"
                min={0}
                step={50000}
                value={cif}
                onChange={(e) => setCif(Math.max(0, Number(e.target.value)))}
                className={inputCls}
              />
            </Field>
            <p className="font-mono text-[10px] leading-relaxed text-muted">
              KRA does not use your invoice. It values the car from its Current Retail Selling Price (CRSP) list, adjusted for age, so
              ask us for the assessed value of the exact car before you rely on this number.
            </p>
            <Field label="Engine size">
              <select value={band} onChange={(e) => setBand(e.target.value as EngineBand)} className={selectCls}>
                <option value="upto1500">Up to 1,500 cc (excise 20%)</option>
                <option value="over1500">Above 1,500 cc (excise 25%)</option>
              </select>
            </Field>
          </div>

          <div className="rounded-card bg-paper-deep p-5">
            <table className="w-full text-left text-sm">
              <tbody>
                {rows.map(([label, basis, amount]) => (
                  <tr key={label} className="border-b border-border-soft last:border-0">
                    <td className="py-2.5 pr-3">
                      <span className="block text-ink">{label}</span>
                      <span className="block font-mono text-[10px] text-muted">{basis}</span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-ink">{kes(Math.round(amount))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 flex items-baseline justify-between border-t border-ink pt-3">
              <span className="font-display font-semibold text-ink">Total import taxes</span>
              <span className="font-display text-2xl font-semibold text-flame">{kes(Math.round(t.total))}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between font-mono text-[11px] text-muted">
              <span>Customs value + taxes</span>
              <span>{kes(Math.round(t.landed))}</span>
            </div>
          </div>
        </div>
        <p className="mt-5 font-mono text-[10px] leading-relaxed text-faint">
          Not included: port charges and storage, KEBS inspection, clearing-agent fees, NTSA registration and number plates, and the cost of
          bringing the car to you. Electric and some special vehicles have different excise rules. The amount on your KRA assessment is final.
        </p>
      </Card>
    </Section>
  );
}