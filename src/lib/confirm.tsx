import { useEffect, useState } from "react";

type Ask = { message: string; confirmLabel: string; danger: boolean; resolve: (ok: boolean) => void };
let push: ((a: Ask) => void) | null = null;

/** Styled replacement for window.confirm. Resolves true if the person confirms. */
export function confirmAction(message: string, opts: { confirmLabel?: string; danger?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    if (!push) { resolve(window.confirm(message)); return; }
    push({ message, confirmLabel: opts.confirmLabel ?? "Confirm", danger: opts.danger ?? true, resolve });
  });
}

/** Mount once near the app root. */
export function ConfirmHost() {
  const [ask, setAsk] = useState<Ask | null>(null);
  useEffect(() => { push = setAsk; return () => { push = null; }; }, []);
  useEffect(() => {
    if (!ask) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") done(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  if (!ask) return null;
  function done(ok: boolean) { ask?.resolve(ok); setAsk(null); }
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-ink/60 p-4" onClick={() => done(false)}>
      <div role="alertdialog" aria-modal="true" aria-label="Please confirm" onClick={(e) => e.stopPropagation()} className="w-full max-w-[420px] rounded-sm bg-bone p-6 shadow-float">
        <p className="font-display text-[20px] leading-snug text-ink">{ask.message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button autoFocus onClick={() => done(false)} className="rounded-sm border border-line-strong px-4 py-2 text-sm text-ink hover:bg-kraft">Cancel</button>
          <button onClick={() => done(true)} className={"rounded-sm px-4 py-2 text-sm text-bone " + (ask.danger ? "bg-oxide hover:bg-oxide-deep" : "bg-ink hover:bg-ink-soft")}>{ask.confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}