import { useState } from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Photo } from "../../components/ui";
import { kes, realPhoto, type Vehicle } from "../../data/vehicles";
import { useVehicles } from "../../hooks/useVehicles";
import { usePromo } from "../../hooks/usePromo";
import { updateVehicle } from "../../services/vehicles.service";
import { savePromo, DEFAULT_PROMO, type PromoSettings } from "../../services/settings.service";
import { isDealActive, dealPercent, dealSaving, effectivePrice } from "../../lib/deals";

const field = "h-9 w-full rounded-xs border border-line-strong bg-card px-3 text-sm focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/15";
const labelCls = "mb-1.5 block text-[13px] font-medium text-ink";
const btnPrimary = "inline-flex h-10 items-center gap-2 rounded-xs bg-ink px-5 text-sm font-medium text-bone hover:bg-ink-soft disabled:opacity-60";
const btnSecondary = "inline-flex h-10 items-center gap-2 rounded-xs border border-line-strong bg-card px-4 text-sm hover:border-ink";

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center justify-between gap-4 border-b border-line py-2 last:border-0">
      <span><span className="block text-[13px]">{label}</span>{hint ? <span className="block text-xs text-muted">{hint}</span> : null}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-teal" />
    </label>
  );
}

function CarRow({ v }: { v: Vehicle }) {
  const [price, setPrice] = useState(v.dealPrice ? String(v.dealPrice) : "");
  const [ends, setEnds] = useState(v.dealEndsAt ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const active = isDealActive(v);

  async function save(clear = false) {
    const p = clear ? 0 : Number(price) || 0;
    if (p > 0 && p >= v.price) { setMsg("Deal price must be below the normal price."); return; }
    setBusy(true); setMsg("");
    try {
      await updateVehicle(v.slug, { dealPrice: p, dealEndsAt: p > 0 ? ends : "" });
      if (clear) { setPrice(""); setEnds(""); }
      setMsg(clear ? "Deal removed." : p > 0 ? "Saved." : "No deal.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not save."); }
    setBusy(false);
  }

  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <Photo id={realPhoto(v.photo)} w={112} h={80} alt="" className="h-10 w-14 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">{v.year} {v.make} {v.model}</span>
          <span className="font-mono text-xs text-muted">{v.id}</span>
        </span>
        <span className="text-right text-xs text-muted">
          {kes(v.price)}
          <span className={"block " + (active ? "font-medium text-teal" : "")}>{active ? `Live · −${dealPercent(v)}%` : v.dealPrice ? "Expired" : "No deal"}</span>
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 pl-[68px]">
        <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Deal price (0 = none)" aria-label="Deal price in KES" className={field + " max-w-[190px] font-mono tabular-nums"} />
        <input type="date" value={ends} onChange={(e) => setEnds(e.target.value)} aria-label="Last day of the deal" className={field + " max-w-[160px]"} />
        <button type="button" disabled={busy} onClick={() => save()} className={btnSecondary + " h-9"}>Save deal</button>
        {v.dealPrice ? <button type="button" disabled={busy} onClick={() => save(true)} className="text-xs text-oxide underline">Remove</button> : null}
        {msg ? <span className="text-xs text-muted">{msg}</span> : null}
      </div>
    </div>
  );
}

export default function Promotions() {
  const { vehicles, loading } = useVehicles();
  const saved = usePromo();
  const [draft, setDraft] = useState<PromoSettings | null>(null);
  const d = draft ?? saved;
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const deals = vehicles.filter((v) => isDealActive(v));
  const sorted = [...vehicles].sort((a, b) => Number(isDealActive(b)) - Number(isDealActive(a)));
  const best = [...deals].sort((a, b) => dealPercent(b) - dealPercent(a))[0];
  const maxSaving = deals.length ? Math.max(...deals.map((v) => dealSaving(v))) : 0;
  const maxPct = deals.length ? Math.max(...deals.map((v) => dealPercent(v))) : 0;

  const update = <K extends keyof PromoSettings>(k: K, v: PromoSettings[K]) => setDraft({ ...d, [k]: v });
  async function save() {
    setBusy(true); setNote("");
    try { await savePromo(d); setDraft(null); setNote("Saved. It is live on the site now."); }
    catch { setNote("Could not save. Check your connection and try again."); }
    setBusy(false);
  }

  return (
    <DashLayout
      mode="admin"
      title="Promotions & popups"
      lead="Switch the site's sale bar, pop-up and chat on or off, and set each car's hot deal. Deals you set here appear on the site straight away."
      actions={<a href="/" target="_blank" rel="noopener noreferrer" className={btnSecondary}><ExternalLink size={15} strokeWidth={1.5} />Preview site</a>}
    >
      <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] items-start gap-5 max-xl:grid-cols-1">
        <div className="space-y-4">
          <DashCard title="Site promotions">
            <div className="px-5 py-2">
              <Toggle label="Flash sale bar" hint="Strip at the top of every page. Only shows while a deal is live." checked={d.flashBarOn} onChange={(v) => update("flashBarOn", v)} />
              <Toggle label="Sale pop-up" hint="Opens once per visit on the home page. Only shows while a deal is live." checked={d.popupOn} onChange={(v) => update("popupOn", v)} />
              <div className="grid grid-cols-2 gap-4 border-b border-line py-3 max-sm:grid-cols-1">
                <label><span className={labelCls}>Pop-up delay (seconds)</span><input className={field + " font-mono tabular-nums"} type="number" min={0} max={60} step={0.5} value={d.popupDelaySec} onChange={(e) => update("popupDelaySec", Math.min(60, Math.max(0, Number(e.target.value) || 0)))} /></label>
                <label><span className={labelCls}>Pop-up extra line (optional)</span><input className={field} maxLength={60} placeholder="e.g. Ends Sunday" value={d.headline} onChange={(e) => update("headline", e.target.value)} /></label>
              </div>
              <Toggle label="Talk to us chat" hint="The chat button at the bottom corner of every page." checked={d.chatOn} onChange={(v) => update("chatOn", v)} />
            </div>
          </DashCard>

          <DashCard title="Hot deal cars" action={<span className="text-xs text-muted">{deals.length} live</span>}>
            <div className="divide-y divide-line px-5">
              {loading ? <p className="py-4 text-sm text-muted">Loading…</p> : null}
              {!loading && !vehicles.length ? <p className="py-4 text-sm text-muted">No vehicles yet. Add a car under Vehicles, then set its deal here.</p> : null}
              {sorted.map((v) => <CarRow key={v.slug} v={v} />)}
            </div>
            <p className="border-t border-line px-5 py-3 text-xs text-muted">Leave the last day empty for a deal with no countdown.</p>
          </DashCard>
        </div>

        <DashCard title="Pop-up preview">
          <div className="p-5">
            {best ? (
              <div className="overflow-hidden border border-line-strong bg-ink text-bone">
                <div className="flex items-center justify-between border-b border-ink-line px-4 py-3"><span className="font-mono text-[10px] tracking-[0.16em] text-gold-bright">TESCO AUTO · HOT DEALS</span><span className="text-xl leading-none text-dim">×</span></div>
                <div className="p-5">
                  <p className="font-display text-3xl leading-tight">Up to {maxPct}% off</p>
                  {d.headline ? <p className="mt-2 font-display text-xl text-gold-bright italic">{d.headline}</p> : null}
                  <p className="mt-3 text-sm text-dim">Biggest cut: {best.year} {best.make} {best.model} at {kes(effectivePrice(best))}, saving {kes(dealSaving(best))}.</p>
                  <div className="mt-5 flex h-10 w-full items-center justify-center bg-oxide px-4 text-sm font-medium text-bone">Get first pick</div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">No deal is live, so visitors will not see the pop-up or the sale bar. Set a deal price on a car to turn them on.</p>
            )}
            <p className="mt-3 text-xs text-muted">{d.popupOn ? `Appears ${d.popupDelaySec} seconds after a visitor opens the home page.` : "The pop-up is switched off."}</p>
            <div className="mt-4 border-t border-line pt-4 text-sm">
              <p className="text-xs font-medium text-muted">Right now</p>
              <p className="mt-1">{deals.length} {deals.length === 1 ? "car" : "cars"} on sale{maxSaving ? `, biggest saving ${kes(maxSaving)}` : ""}.</p>
            </div>
          </div>
        </DashCard>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <button type="button" className={btnSecondary} onClick={() => { setDraft({ ...DEFAULT_PROMO }); setNote(""); }}><RotateCcw size={15} strokeWidth={1.5} />Reset to defaults</button>
        <div className="flex items-center gap-3">
          {note ? <span role="status" className="text-sm text-muted">{note}</span> : null}
          <button type="button" className={btnPrimary} disabled={busy || !draft} onClick={save}>{busy ? "Saving…" : "Save changes"}</button>
        </div>
      </div>
    </DashLayout>
  );
}