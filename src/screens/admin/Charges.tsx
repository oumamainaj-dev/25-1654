import { Fragment, useEffect, useState } from "react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls } from "../../components/ui";
import { IMPORT_CHARGES } from "../../data/site";
import { kes } from "../../data/vehicles";
import { useImportCharges } from "../../hooks/useDashboardData";
import { chargeKey, saveChargeOverrides, type ChargeOverrides } from "../../services/settings.service";
import { logAudit } from "../../services/audit.service";

export default function Charges() {
  const { charges, overrides } = useImportCharges();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [value, setValue] = useState(5250000);

  // Re-sync the editable fields whenever the saved rates change.
  useEffect(() => { setDraft({}); }, [overrides]);

  const groups = [...new Set(IMPORT_CHARGES.map((x) => x.body))];
  const dirty = Object.keys(draft).length > 0;

  async function save() {
    setSaving(true);
    setMsg("");
    try {
      const next: ChargeOverrides = { ...overrides };
      for (const [k, v] of Object.entries(draft)) {
        const n = Number(v);
        if (Number.isFinite(n) && n >= 0) next[k] = n;
      }
      await saveChargeOverrides(next);
      logAudit(`Updated ${Object.keys(draft).length} import charge rate(s)`);
      setMsg("Rates saved. The public Shipping page now shows them.");
    } catch {
      setMsg("Could not save. Check that you are signed in as staff.");
    } finally {
      setSaving(false);
    }
  }

  const duty = Math.round(value * 0.25);
  const excise = Math.round((value + duty) * 0.2);
  const vat = Math.round((value + duty + excise) * 0.16);
  const idf = Math.round(value * 0.055);
  const fixed = 38400 + 78750 + 15500 + 3050 + 45000;

  return (
    <DashLayout mode="admin" title="Import charges" lead="Keep KRA, KPA and partner rates current, transparent and auditable.">
      <DashCard title="Current rate card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-[12px]">
            <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Body</th><th>Charge</th><th>Basis</th><th>Amount (KES)</th></tr></thead>
            <tbody>
              {groups.map((body) => (
                <Fragment key={body}>
                  {charges.filter((x) => x.body === body).map((c) => {
                    const k = chargeKey(c.code, c.label);
                    return (
                      <tr key={k} className="border-b border-border-soft hover:bg-paper-deep">
                        <td className="px-5 py-3"><Chip tint={body.includes("Revenue") ? "bg-flame-soft" : "bg-sky-soft"} text={body.includes("Revenue") ? "text-flame" : "text-sky"}>{c.code}</Chip></td>
                        <td className="font-medium">{c.label}</td>
                        <td className="text-muted">{c.basis}</td>
                        <td><input type="number" min={0} value={draft[k] ?? String(c.amount)} onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))} className={inputCls + " h-9 max-w-[160px] font-mono"} /></td>
                      </tr>
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {dirty || msg ? (
          <div className="flex items-center justify-between border-t border-border bg-paper-deep px-5 py-3">
            <p className="text-sm">{dirty ? "Unsaved rate changes" : msg}</p>
            {dirty ? (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setDraft({})}>Discard</Button>
                <Button size="sm" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save changes"}</Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </DashCard>

      <DashCard title="Illustrative import calculator" className="mt-6">
        <div className="grid gap-5 p-5 md:grid-cols-3">
          <Field label="Customs value (KES)"><input type="number" min={0} value={value} onChange={(e) => setValue(Number(e.target.value) || 0)} className={inputCls} /></Field>
          <p className="self-end text-xs text-muted md:col-span-2">Flat-rate illustration (25% duty, 20% excise, 16% VAT, 5.5% IDF+RDL plus fixed port costs). KRA issues the real, vehicle-specific assessment.</p>
        </div>
        <div className="grid gap-2 border-t border-border p-5 md:grid-cols-2">
          {([["Import duty", duty], ["Excise duty", excise], ["VAT (16%)", vat], ["IDF + RDL", idf], ["KPA / insurance / NTSA / other", fixed], ["Grand total", value + duty + excise + vat + idf + fixed]] as [string, number][]).map(([x, n]) => (
            <div key={x} className="flex justify-between border-b border-border-soft py-2"><span>{x}</span><span className="font-mono">{kes(n)}</span></div>
          ))}
        </div>
      </DashCard>
    </DashLayout>
  );
}