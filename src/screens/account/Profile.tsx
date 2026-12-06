import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Download, Shield, Trash2 } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Field, inputCls, selectCls } from "../../components/ui";
import VehicleCard from "../../components/VehicleCard";
import { SHOWROOMS } from "../../data/site";
import { kes } from "../../data/vehicles";
import { useVehicles } from "../../hooks/useVehicles";
import { useAlerts, useMyLeads, useMyProfile } from "../../hooks/useDashboardData";
import { useAuth } from "../../context/AuthContext";
import { addToWishlist, removeFromWishlist, setPref, updateProfile } from "../../services/users.service";
import { addAlert, removeAlert, type PriceAlert } from "../../services/alerts.service";
import { downloadText } from "../../lib/clipboard";

const EVENTS = ["Shipping updates", "Invoices", "Service reminders", "Price alerts", "Login activity", "Offers"];
const CHANNELS = ["Email", "SMS", "WhatsApp", "In-app"];
const DEFAULT_ON = (ch: string) => ch === "Email" || ch === "SMS" || ch === "WhatsApp";

function errMsg(e: unknown, fallback: string) {
  const code = (e as { code?: string })?.code ?? "";
  if (code.includes("wrong-password") || code.includes("invalid-credential")) return "That password is incorrect.";
  if (code.includes("weak-password")) return "New password must be at least 6 characters.";
  if (code.includes("requires-recent-login")) return "Please sign out and sign in again, then retry.";
  return fallback;
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, changePassword, deleteAccount, logout, resetPassword, recovering } = useAuth();
  const { vehicles } = useVehicles();
  const { profile, loading } = useMyProfile(user?.uid);
  const { leads } = useMyLeads(user?.uid);
  const alerts = useAlerts(user?.uid);

  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const kraRef = useRef<HTMLInputElement>(null);
  const idRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const branchRef = useRef<HTMLSelectElement>(null);

  const [addingCar, setAddingCar] = useState(false);
  const [carSlug, setCarSlug] = useState("");

  const [addingAlert, setAddingAlert] = useState(false);
  const [alertCar, setAlertCar] = useState("");
  const [alertTarget, setAlertTarget] = useState("");
  const [alertChannel, setAlertChannel] = useState<PriceAlert["channel"]>("Email");

  const [pwOpen, setPwOpen] = useState(false);
  useEffect(() => { if (recovering) setPwOpen(true); }, [recovering]);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  const [delOpen, setDelOpen] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [delMsg, setDelMsg] = useState("");
  const [resetMsg, setResetMsg] = useState("");

  const wishlistSlugs = profile?.wishlist ?? [];
  const wishlist = vehicles.filter((v) => wishlistSlugs.includes(v.slug));
  const addable = vehicles.filter((v) => !wishlistSlugs.includes(v.slug));

  async function handleSave() {
    if (!user) return;
    setSaveErr("");
    try {
      await updateProfile(user.uid, {
        name: nameRef.current?.value.trim() ?? "",
        phone: phoneRef.current?.value.trim() ?? "",
        kra: kraRef.current?.value.trim() ?? "",
        idNumber: idRef.current?.value.trim() ?? "",
        location: locationRef.current?.value.trim() ?? "",
        branch: branchRef.current?.value ?? "",
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setSaveErr("Could not save. Please try again.");
    }
  }

  async function submitAlert() {
    if (!user) return;
    const v = vehicles.find((x) => x.slug === alertCar);
    const target = Number(alertTarget);
    if (!v || !target) return;
    await addAlert(user.uid, { vehicle: `${v.make} ${v.model}`, slug: v.slug, target, channel: alertChannel });
    setAddingAlert(false);
    setAlertCar("");
    setAlertTarget("");
  }

  async function submitPassword() {
    setPwMsg("");
    try {
      await changePassword(curPw, newPw);
      setPwMsg("Password updated.");
      setCurPw("");
      setNewPw("");
      setPwOpen(false);
    } catch (e) {
      setPwMsg(errMsg(e, "Could not change the password."));
    }
  }

  async function submitDelete() {
    setDelMsg("");
    try {
      await deleteAccount(delPw);
      navigate("/");
    } catch (e) {
      setDelMsg(errMsg(e, "Could not delete the account."));
    }
  }

  function downloadMyData() {
    const data = { exportedAt: new Date().toISOString(), email: user?.email, profile, priceAlerts: alerts, requests: leads.map(({ id, ...l }) => l) };
    downloadText("tesco-auto-my-data.json", JSON.stringify(data, null, 2), "application/json");
  }

  const head = { mode: "account" as const, title: "Profile & alerts", lead: "Your details, saved cars, notifications and account controls." };
  if (loading) return <DashLayout {...head}><div className="p-8 text-center text-sm text-muted">Loading profile…</div></DashLayout>;

  return (
    <DashLayout {...head}>
      <div className="space-y-6">
        <DashCard title="Personal details">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Full name"><input ref={nameRef} defaultValue={profile?.name ?? ""} className={inputCls} /></Field>
            <Field label="Email (sign-in)"><input value={user?.email ?? profile?.email ?? ""} readOnly className={inputCls + " opacity-70"} /></Field>
            <Field label="Phone"><input ref={phoneRef} defaultValue={profile?.phone ?? ""} placeholder="+254…" className={inputCls} /></Field>
            <Field label="KRA PIN"><input ref={kraRef} defaultValue={profile?.kra ?? ""} className={inputCls} /></Field>
            <Field label="ID / passport"><input ref={idRef} defaultValue={profile?.idNumber ?? ""} className={inputCls} /></Field>
            <Field label="Physical address"><input ref={locationRef} defaultValue={profile?.location ?? ""} placeholder="e.g. Nairobi" className={inputCls} /></Field>
            <Field label="Preferred branch">
              <select ref={branchRef} defaultValue={profile?.branch || SHOWROOMS[0].city} className={selectCls}>{SHOWROOMS.map((x) => <option key={x.city}>{x.city}</option>)}</select>
            </Field>
            <div className="flex items-end gap-3">
              <Button onClick={handleSave}>Save changes</Button>
              {saved ? <span className="inline-flex items-center gap-1 font-mono text-[10px] text-acacia"><Check className="h-3.5 w-3.5" /> Saved</span> : null}
              {saveErr ? <span className="font-mono text-[10px] text-flame">{saveErr}</span> : null}
            </div>
          </div>
        </DashCard>

        <div>
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Saved cars & wishlist</p>
              <h2 className="mt-2 font-display text-2xl font-semibold">Cars you are watching</h2>
            </div>
            <Button variant="outline" size="sm" onClick={() => setAddingCar(!addingCar)}>Add car</Button>
          </div>
          {addingCar ? (
            <div className="mt-4 flex flex-wrap items-end gap-3 rounded-card border border-border bg-card p-4">
              <Field label="Vehicle in stock" className="min-w-[260px]">
                <select value={carSlug} onChange={(e) => setCarSlug(e.target.value)} className={selectCls}>
                  <option value="">Select…</option>
                  {addable.map((v) => <option key={v.id} value={v.slug}>{v.year} {v.make} {v.model}</option>)}
                </select>
              </Field>
              <Button size="sm" disabled={!carSlug} onClick={async () => { if (user && carSlug) { await addToWishlist(user.uid, carSlug); setCarSlug(""); setAddingCar(false); } }}>Save to wishlist</Button>
            </div>
          ) : null}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.length ? wishlist.map((v) => (
              <div key={v.id} className="relative">
                <VehicleCard v={v} />
                <button onClick={() => user && removeFromWishlist(user.uid, v.slug)} className="absolute top-3 right-3 rounded-pill bg-card px-2 py-1 font-mono text-[9px] text-flame">Remove</button>
              </div>
            )) : <p className="text-sm text-muted sm:col-span-2 lg:col-span-4">Nothing saved yet — tap the heart on any listing or use “Add car”.</p>}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <DashCard title="Price alerts" action={<Button variant="outline" size="sm" onClick={() => setAddingAlert(!addingAlert)}>Add alert</Button>}>
            {addingAlert ? (
              <div className="grid gap-3 border-b border-border-soft p-5">
                <Field label="Vehicle">
                  <select value={alertCar} onChange={(e) => setAlertCar(e.target.value)} className={selectCls}>
                    <option value="">Select…</option>
                    {vehicles.map((v) => <option key={v.id} value={v.slug}>{v.year} {v.make} {v.model} — {kes(v.price)}</option>)}
                  </select>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Target price (KES)"><input type="number" min={0} value={alertTarget} onChange={(e) => setAlertTarget(e.target.value)} className={inputCls} /></Field>
                  <Field label="Contact me by">
                    <select value={alertChannel} onChange={(e) => setAlertChannel(e.target.value as PriceAlert["channel"])} className={selectCls}>
                      <option>Email</option><option>SMS</option><option>WhatsApp</option>
                    </select>
                  </Field>
                </div>
                <p className="font-mono text-[10px] text-muted">Alerts are checked by our sales team, who contact you by your chosen method when a matching car drops to your target. They are not sent automatically.</p>
                <Button size="sm" disabled={!alertCar || !Number(alertTarget)} onClick={submitAlert}>Save alert</Button>
              </div>
            ) : null}
            <div className="divide-y divide-border-soft">
              {alerts.length ? alerts.map((a) => (
                <div key={a.id} className="flex items-center justify-between px-5 py-4">
                  <div><p className="text-sm font-medium">{a.vehicle}</p><p className="font-mono text-[10px] text-muted">Target {kes(a.target)} · {a.channel}</p></div>
                  <button onClick={() => user && removeAlert(user.uid, a.id)} className="font-mono text-[10px] text-flame">Remove</button>
                </div>
              )) : <p className="p-5 text-sm text-muted">No alerts yet. Add one to keep a target price on a car.</p>}
            </div>
          </DashCard>

          <DashCard title="Login & security">
            <div className="space-y-4 p-5">
              {pwOpen ? (
                <div className="space-y-3">
                  {recovering ? null : <Field label="Current password"><input type="password" value={curPw} onChange={(e) => setCurPw(e.target.value)} className={inputCls} autoComplete="current-password" /></Field>}
                  <Field label="New password (6+ characters)"><input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} className={inputCls} autoComplete="new-password" /></Field>
                  <div className="flex gap-2"><Button size="sm" disabled={(!recovering && !curPw) || newPw.length < 6} onClick={submitPassword}>Update password</Button><Button size="sm" variant="outline" onClick={() => setPwOpen(false)}>Cancel</Button></div>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => { setPwOpen(true); setPwMsg(""); }}>Change password</Button>
              )}
              {pwMsg ? <p className="font-mono text-[11px] text-muted">{pwMsg}</p> : null}
              <div className="flex flex-wrap items-center gap-3 border-t border-border-soft pt-4">
                <Button variant="outline" size="sm" onClick={async () => { if (user?.email) { try { await resetPassword(user.email); setResetMsg(`Reset link sent to ${user.email}.`); } catch { setResetMsg("Could not send the reset link."); } } }}>Email me a reset link</Button>
                {resetMsg ? <span className="font-mono text-[11px] text-muted">{resetMsg}</span> : null}
              </div>
              <div className="border-t border-border-soft pt-4">
                <p className="font-mono text-[10px] uppercase text-muted">This session</p>
                <p className="mt-2 text-xs">{user?.email}</p>
                <p className="mt-1 text-xs text-muted">Last sign-in: {user?.metadata.lastSignInTime ? new Date(user.metadata.lastSignInTime).toLocaleString("en-GB") : "—"}</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={async () => { await logout(); navigate("/"); }}>Sign out</Button>
              </div>
            </div>
          </DashCard>
        </div>

        <DashCard title="Notification preferences">
          <div className="overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead><tr><th className="pb-3 font-mono text-[10px] text-muted">Event</th>{CHANNELS.map((x) => <th key={x} className="pb-3 text-center font-mono text-[10px] text-muted">{x}</th>)}</tr></thead>
              <tbody>
                {EVENTS.map((ev) => (
                  <tr key={ev} className="border-t border-border-soft">
                    <td className="py-3">{ev}</td>
                    {CHANNELS.map((ch) => {
                      const key = `${ev}|${ch}`;
                      const on = profile?.prefs?.[key] ?? DEFAULT_ON(ch);
                      return (
                        <td key={ch} className="text-center">
                          <input type="checkbox" checked={on} onChange={(e) => user && setPref(user.uid, key, e.target.checked)} className="accent-flame" aria-label={`${ev} by ${ch}`} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted">Your choices are saved to your account and used by the dealership when contacting you.</p>
          </div>
        </DashCard>

        <DashCard title="Data & privacy">
          <div className="flex flex-wrap items-center gap-3 p-5">
            <Button variant="outline" size="sm" onClick={downloadMyData}><Download className="h-3.5 w-3.5" />Download my data</Button>
            <Button to="/privacy" variant="outline" size="sm"><Shield className="h-3.5 w-3.5" />Privacy policy &amp; consent</Button>
            <Button variant="outline" size="sm" className="border-flame text-flame" onClick={() => setDelOpen(!delOpen)}><Trash2 className="h-3.5 w-3.5" />Delete account</Button>
            {delOpen ? (
              <div className="basis-full space-y-3 rounded-md bg-flame-soft p-4">
                <p className="text-sm text-flame">This permanently deletes your profile, wishlist and sign-in. Enter your password to confirm.</p>
                <div className="flex flex-wrap gap-2">
                  <input type="password" value={delPw} onChange={(e) => setDelPw(e.target.value)} placeholder="Password" className={inputCls + " max-w-xs"} autoComplete="current-password" />
                  <Button size="sm" disabled={!delPw} onClick={submitDelete}>Permanently delete</Button>
                </div>
                {delMsg ? <p className="font-mono text-[11px] text-flame">{delMsg}</p> : null}
              </div>
            ) : null}
          </div>
        </DashCard>
      </div>
    </DashLayout>
  );
}