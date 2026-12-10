import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { addAlert, type PriceAlert } from "../services/alerts.service";
import { kes } from "../data/vehicles";

type Props = {
  /** Shown in the dialog and saved on the alert, e.g. "Toyota Harrier". */
  label: string;
  slug?: string;
  /** Suggested target price in KES. */
  suggested?: number;
  button: string;
  className?: string;
};

/** Saves a price alert to the signed-in customer's account (same list as Profile & alerts). */
export function AlertButton({ label, slug, suggested, button, className }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(suggested ? String(Math.round(suggested)) : "");
  const [channel, setChannel] = useState<PriceAlert["channel"]>("WhatsApp");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  function openIt() {
    if (!user) { navigate("/account"); return; }
    setMsg(""); setOpen(true);
  }
  async function save() {
    const t = Number(target);
    if (!user || !t) { setMsg("Enter your target price in KES."); return; }
    setBusy(true);
    try {
      await addAlert(user.uid, { vehicle: label, slug, target: t, channel });
      setMsg("Saved. You can see or remove it under Profile & alerts in your account.");
    } catch { setMsg("Could not save the alert. Please try again."); }
    setBusy(false);
  }

  return (
    <>
      <button type="button" onClick={openIt} className={className ?? "inline-flex items-center gap-1.5 rounded-sm border border-line-strong px-3 py-2 text-sm hover:border-ink"}>
        <Bell size={14} strokeWidth={1.5} /> {button}
      </button>
      {open ? (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/60 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Price alert" onClick={(e) => e.stopPropagation()} className="w-full max-w-[420px] rounded-sm bg-bone p-6 shadow-float">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-[22px] leading-tight text-ink">Price alert</h2>
              <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-sm p-1 text-muted hover:bg-kraft"><X size={18} /></button>
            </div>
            <p className="mt-1 text-sm text-muted">{label}</p>
            <label className="mt-4 block text-[13px] font-medium text-ink">Tell me when it is at or below (KES)
              <input type="number" min={0} value={target} onChange={(e) => setTarget(e.target.value)} className="mt-1.5 h-11 w-full rounded-sm border border-line-strong bg-card px-3 text-sm" />
            </label>
            {suggested ? <p className="mt-1 text-xs text-muted">Current price: {kes(suggested)}</p> : null}
            <label className="mt-4 block text-[13px] font-medium text-ink">Contact me by
              <select value={channel} onChange={(e) => setChannel(e.target.value as PriceAlert["channel"])} className="mt-1.5 h-11 w-full rounded-sm border border-line-strong bg-card px-3 text-sm">
                <option>WhatsApp</option><option>SMS</option><option>Email</option>
              </select>
            </label>
            {msg ? <p role="status" className="mt-3 text-[13px] text-teal">{msg}</p> : null}
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="rounded-sm border border-line-strong px-4 py-2 text-sm hover:bg-kraft">Close</button>
              <button onClick={save} disabled={busy} className="rounded-sm bg-ink px-4 py-2 text-sm text-bone hover:bg-ink-soft disabled:opacity-60">{busy ? "Saving…" : "Save alert"}</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}