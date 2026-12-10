import { useMemo, useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls, selectCls } from "../../components/ui";
import { CATALOGUE, SPEC_FIELDS } from "../../data/catalogue";
import { useModelPhotos, useModelSpecs } from "../../hooks/useDashboardData";
import { photoKey, removeModelPhoto, saveManyModelSpecs, saveModelPhoto, saveModelSpecs } from "../../services/catalogue.service";
import { uploadSiteImage } from "../../services/storage.service";
import { logAudit } from "../../services/audit.service";
import { downloadText, toCsv } from "../../lib/clipboard";
import { parseCsv } from "../../lib/csv";
import { confirmAction } from "../../lib/confirm";

const BRANDS = Object.keys(CATALOGUE);

export default function Catalogue() {
  const photos = useModelPhotos();
  const specs = useModelSpecs();
  const [brand, setBrand] = useState(BRANDS[0]);
  const [credit, setCredit] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const csvRef = useRef<HTMLInputElement>(null);
  const pending = useRef<string>("");

  const models = CATALOGUE[brand] ?? [];
  const total = useMemo(() => BRANDS.reduce((a, b) => a + CATALOGUE[b].length, 0), []);
  const done = useMemo(() => BRANDS.reduce((a, b) => a + CATALOGUE[b].filter((m) => photos[photoKey(b, m.name)]).length, 0), [photos]);
  const withSpecs = useMemo(() => BRANDS.reduce((a, b) => a + CATALOGUE[b].filter((m) => Object.keys(specs[photoKey(b, m.name)] ?? {}).length).length, 0), [specs]);

  function pick(model: string) {
    pending.current = model;
    fileRef.current?.click();
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMsg("Please choose an image file (JPG, PNG or WebP)."); return; }
    const model = pending.current;
    setBusy(model);
    setMsg("");
    try {
      const url = await uploadSiteImage("catalogue", file);
      await saveModelPhoto(photoKey(brand, model), url, credit.trim());
      logAudit(`Catalogue photo: ${brand} ${model}`);
      setMsg(`Photo saved for ${brand} ${model}.`);
    } catch (err) {
      setMsg("Upload failed: " + (err instanceof Error ? err.message : "unknown error"));
    } finally {
      setBusy(null);
    }
  }

  async function remove(model: string) {
    if (!(await confirmAction(`Remove the photo for ${brand} ${model}?`, { confirmLabel: "Remove" }))) return;
    try { await removeModelPhoto(photoKey(brand, model)); logAudit(`Removed catalogue photo: ${brand} ${model}`); }
    catch { setMsg("Could not remove the photo."); }
  }

  function openSpecs(model: string) {
    if (editing === model) { setEditing(null); return; }
    setEditing(model);
    setDraft({ ...(specs[photoKey(brand, model)] ?? {}) });
  }

  async function saveSpecs(model: string) {
    try {
      await saveModelSpecs(photoKey(brand, model), draft);
      logAudit(`Catalogue specs: ${brand} ${model}`);
      setMsg(`Spec sheet saved for ${brand} ${model}.`);
      setEditing(null);
    } catch (err) {
      setMsg("Could not save: " + (err instanceof Error ? err.message : "unknown error"));
    }
  }

  function exportCsv() {
    const head = ["brand", "model", ...SPEC_FIELDS.map((f) => f.key)];
    const rows = BRANDS.flatMap((b) => CATALOGUE[b].map((m) => {
      const s = specs[photoKey(b, m.name)] ?? {};
      return [b, m.name, ...SPEC_FIELDS.map((f) => s[f.key] ?? "")];
    }));
    downloadText("tesco-auto-catalogue-specs.csv", toCsv([head, ...rows]));
  }

  async function importCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const table = parseCsv(await file.text());
      const head = table[0]?.map((h) => h.trim());
      if (!head || !head.includes("brand") || !head.includes("model")) { setMsg("The CSV needs “brand” and “model” columns. Use Export to get the right template."); return; }
      const bi = head.indexOf("brand");
      const mi = head.indexOf("model");
      const out: { key: string; specs: Record<string, string> }[] = [];
      let skipped = 0;
      for (const r of table.slice(1)) {
        const b = BRANDS.find((x) => x.toLowerCase() === (r[bi] ?? "").trim().toLowerCase());
        const m = b ? CATALOGUE[b].find((x) => x.name.toLowerCase() === (r[mi] ?? "").trim().toLowerCase()) : undefined;
        if (!b || !m) { skipped++; continue; }
        const s: Record<string, string> = {};
        SPEC_FIELDS.forEach((f) => { const i = head.indexOf(f.key); const v = i >= 0 ? (r[i] ?? "").trim() : ""; if (v) s[f.key] = v; });
        if (Object.keys(s).length) out.push({ key: photoKey(b, m.name), specs: s });
      }
      await saveManyModelSpecs(out);
      logAudit(`Imported catalogue specs (${out.length} models)`);
      setMsg(`Imported spec sheets for ${out.length} models.${skipped ? ` ${skipped} rows skipped (brand/model not in the catalogue).` : ""}`);
    } catch (err) {
      setMsg("Import failed: " + (err instanceof Error ? err.message : "unknown error"));
    }
  }

  return (
    <DashLayout
      mode="admin"
      title="Catalogue photos & specs"
      lead="Upload a photo and fill in the spec sheet for each model shown on the public Brands pages. Only fields you fill in are shown to visitors."
      actions={
        <div className="flex gap-2">
          <Button variant="soft" size="sm" onClick={exportCsv}><Download className="h-4 w-4" />Export CSV</Button>
          <Button variant="soft" size="sm" onClick={() => csvRef.current?.click()}><Upload className="h-4 w-4" />Import CSV</Button>
        </div>
      }
    >
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
      <input ref={csvRef} type="file" accept=".csv,text/csv" className="hidden" onChange={importCsv} />
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <Field label="Brand"><select value={brand} onChange={(e) => { setBrand(e.target.value); setEditing(null); }} className={selectCls}>{BRANDS.map((b) => <option key={b}>{b}</option>)}</select></Field>
        <Field label="Photo credit (optional — shown on the photo, e.g. “Toyota Kenya”)"><input value={credit} onChange={(e) => setCredit(e.target.value)} className={inputCls} placeholder="Source or photographer" /></Field>
        <div className="flex flex-col gap-1">
          <Chip tint="bg-acacia-soft" text="text-acacia">{done} of {total} have your photo</Chip>
          <Chip tint="bg-sky-soft" text="text-sky">{withSpecs} of {total} have a spec sheet</Chip>
        </div>
      </div>
      {msg ? <p className="mt-4 rounded-md bg-paper-deep p-3 text-sm text-ink-soft">{msg}</p> : null}

      <DashCard className="mt-6">
        <div className="divide-y divide-border-soft">
          {models.map((m) => {
            const key = photoKey(brand, m.name);
            const own = photos[key];
            const filled = Object.keys(specs[key] ?? {}).length;
            return (
              <div key={m.name} className="px-5 py-3">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-md bg-paper-deep">
                    {own ? <img src={own.url} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center font-mono text-[9px] text-muted">No photo</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{brand} {m.name}</p>
                    <p className="font-mono text-[10px] text-muted">{m.body}{own?.credit ? ` · © ${own.credit}` : ""} · {filled}/{SPEC_FIELDS.length} spec fields</p>
                  </div>
                  <Button size="sm" variant="soft" disabled={busy === m.name} onClick={() => pick(m.name)}>{busy === m.name ? "Uploading…" : own ? "Replace photo" : "Upload photo"}</Button>
                  {own ? <Button size="sm" variant="outline" onClick={() => remove(m.name)}>Remove photo</Button> : null}
                  <Button size="sm" variant={editing === m.name ? "ink" : "outline"} onClick={() => openSpecs(m.name)}>{editing === m.name ? "Close" : "Spec sheet"}</Button>
                </div>
                {editing === m.name ? (
                  <div className="mt-4 rounded-md bg-paper-deep p-4">
                    <div className="grid gap-3 md:grid-cols-3">
                      {SPEC_FIELDS.map((f) => (
                        <Field key={f.key} label={f.label} className={f.key === "notes" ? "md:col-span-3" : ""}>
                          <input value={draft[f.key] ?? ""} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} className={inputCls} placeholder={f.hint ?? ""} />
                        </Field>
                      ))}
                    </div>
                    <div className="mt-4 flex gap-2"><Button size="sm" onClick={() => saveSpecs(m.name)}>Save spec sheet</Button><Button size="sm" variant="outline" onClick={() => setEditing(null)}>Cancel</Button></div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </DashCard>
    </DashLayout>
  );
}