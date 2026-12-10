import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pencil, Copy, Archive, Plus, X } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Photo, inputCls, selectCls, Field, StatusDot } from "../../components/ui";
import { kes, realPhoto, type Vehicle } from "../../data/vehicles";
import { useVehicles } from "../../hooks/useVehicles";
import { createVehicle, updateVehicle, deleteVehicle } from "../../services/vehicles.service";
import { uploadVehiclePhoto, deleteVehiclePhoto } from "../../services/storage.service";
import { confirmAction } from "../../lib/confirm";

const EMPTY_FORM: Partial<Vehicle> = {
  make: "", model: "", year: new Date().getFullYear(), price: 0, mileage: 0,
  fuel: "Petrol", gearbox: "Automatic", klass: "Mid-Range", origin: "Japan",
  status: "Available", blurb: "", photo: "", gallery: [],
  chassis: "", modelCode: "", dealPrice: 0, dealEndsAt: "", engine: "", drive: "2WD", body: "", colour: "", seats: 5, consumption: "", safety: 0,
};

export default function Vehicles() {
  // Live data — was: import { vehicles } from "../../data/vehicles"
  const { vehicles } = useVehicles();

  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [klass, setKlass] = useState("All");
  const [status, setStatus] = useState("All");
  const [panel, setPanel] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Vehicle>>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);

  const rows = vehicles.filter(
    (v) =>
      (!q || (v.make + v.model + v.id).toLowerCase().includes(q.toLowerCase())) &&
      (klass === "All" || v.klass === klass) &&
      (status === "All" || v.status === status),
  );

  function openCreate() {
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setPanel(true);
  }

  function openEdit(v: Vehicle) {
    setEditingSlug(v.slug);
    setForm(v);
    setPanel(true);
  }

  function field<K extends keyof Vehicle>(key: K) {
    return {
      value: (form[key] as string | number) ?? "",
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value })),
    };
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    const slugForUpload = form.slug || (form.make + "-" + form.model).toLowerCase().replace(/\s+/g, "-");
    if (!files.length || !slugForUpload || slugForUpload === "-") return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) urls.push(await uploadVehiclePhoto(slugForUpload, file));
      setForm((f) => ({
        ...f,
        photo: realPhoto(f.photo) ? f.photo : urls[0],
        gallery: [...(f.gallery ?? []).filter(realPhoto), ...urls],
      }));
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    const slug =
      form.slug ||
      `${form.make}-${form.model}-${form.year}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const vehicle: Vehicle = {
      ...(EMPTY_FORM as Vehicle),
      ...(form as Vehicle),
      id: form.id || `TA-${Math.floor(Math.random() * 900 + 100)}`,
      slug,
    };
    // Form inputs can arrive as text — the database needs real numbers.
    const num = (x: unknown) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
    vehicle.year = num(vehicle.year);
    vehicle.price = num(vehicle.price);
    vehicle.mileage = num(vehicle.mileage);
    vehicle.dealPrice = num(vehicle.dealPrice);
    vehicle.dealEndsAt = vehicle.dealPrice > 0 ? String(vehicle.dealEndsAt ?? "") : "";
    if (vehicle.dealPrice > 0 && vehicle.dealPrice >= vehicle.price) {
      window.alert("The deal price must be lower than the normal price.");
      return;
    }
    vehicle.seats = num(vehicle.seats) || 5;
    vehicle.safety = Math.min(5, Math.max(0, Math.round(num(vehicle.safety))));
    vehicle.rating = num(vehicle.rating);
    vehicle.reviews = num(vehicle.reviews);
    if (!vehicle.make.trim() || !vehicle.model.trim() || !vehicle.year) {
      window.alert("Make, model and year are required.");
      return;
    }
    try {
      if (editingSlug) await updateVehicle(editingSlug, vehicle);
      else await createVehicle(vehicle);
      setPanel(false);
    } catch (e) {
      window.alert("Could not save the vehicle: " + (e instanceof Error ? e.message : "unknown error"));
    }
  }

  async function handleDuplicate(v: Vehicle) {
    await createVehicle({ ...v, id: `TA-${Math.floor(Math.random() * 900 + 100)}`, slug: `${v.slug}-copy` });
  }

  async function handleBulkRemove() {
    const targets = vehicles.filter((v) => selected.includes(v.id));
    if (!targets.length) return;
    if (!(await confirmAction(`Permanently remove ${targets.length} vehicle(s) from the live catalogue? This cannot be undone.`, { confirmLabel: "Remove" }))) return;
    try {
      for (const v of targets) await deleteVehicle(v.slug);
      setSelected([]);
    } catch (e) {
      window.alert("Could not remove some vehicles: " + (e instanceof Error ? e.message : "unknown error"));
    }
  }

  async function handleArchive(v: Vehicle) {
    if (await confirmAction(`Remove ${v.year} ${v.make} ${v.model} from the live catalogue?`, { confirmLabel: "Remove" })) {
      await deleteVehicle(v.slug);
    }
  }

  return (
    <DashLayout
      mode="admin"
      title="Vehicle management"
      lead="Control the live catalogue, media and stock status."
      actions={
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add vehicle
        </Button>
      }
    >
      <div className="flex flex-wrap gap-2 rounded-card border border-border bg-card p-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search stock or model"
          className={inputCls + " max-w-xs"}
        />
        <select value={klass} onChange={(e) => setKlass(e.target.value)} className={selectCls + " max-w-[180px]"}>
          <option>All</option>
          <option>Budget-Friendly</option>
          <option>Mid-Range</option>
          <option>Premium</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls + " max-w-[180px]"}>
          <option>All</option>
          {["Available", "In transit", "Reserved", "Arriving soon"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        {selected.length > 0 && (
          <Button size="sm" variant="outline" onClick={handleBulkRemove}>
            <Archive className="h-4 w-4" />Remove {selected.length} selected from catalogue
          </Button>
        )}
      </div>

      {panel && (
        <DashCard title={editingSlug ? "Edit vehicle" : "Add vehicle"} className="mt-4">
          <div className="grid gap-3 p-5 md:grid-cols-4">
            <Field label="Make"><input className={inputCls} {...field("make")} /></Field>
            <Field label="Model"><input className={inputCls} {...field("model")} /></Field>
            <Field label="Year"><input type="number" className={inputCls} {...field("year")} /></Field>
            <Field label="Price (KES)"><input type="number" className={inputCls} {...field("price")} /></Field>
            <Field label="Hot deal price (KES) — 0 = no deal"><input type="number" className={inputCls} {...field("dealPrice")} /></Field>
            <Field label="Deal ends (last day, optional)"><input type="date" className={inputCls} {...field("dealEndsAt")} /></Field>
            <Field label="Mileage"><input type="number" className={inputCls} {...field("mileage")} /></Field>
            <Field label="Fuel">
              <select className={selectCls} {...field("fuel")}>
                {["Petrol", "Diesel", "Hybrid", "Electric", "Plug-in Hybrid"].map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Gearbox">
              <select className={selectCls} {...field("gearbox")}>
                {["Automatic", "Manual", "CVT", "Single-speed"].map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Class">
              <select className={selectCls} {...field("klass")}>
                {["Budget-Friendly", "Mid-Range", "Premium"].map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Origin">
              <select className={selectCls} {...field("origin")}>
                {["Japan", "Dubai", "South Africa", "Locally used", "Brand new"].map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select className={selectCls} {...field("status")}>
                {["Available", "In transit", "Reserved", "Arriving soon"].map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Chassis no. (VIN)"><input className={inputCls} {...field("chassis")} placeholder="e.g. JTMHY7AJ0E4012345" /></Field>
            <Field label="Model code"><input className={inputCls} {...field("modelCode")} placeholder="e.g. GRJ150W" /></Field>
            <Field label="Engine"><input className={inputCls} {...field("engine")} placeholder="e.g. 2.7L petrol" /></Field>
            <Field label="Drivetrain">
              <select className={selectCls} {...field("drive")}>
                {["2WD", "AWD", "4WD"].map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field label="Body style"><input className={inputCls} {...field("body")} placeholder="SUV, Sedan, Pickup…" /></Field>
            <Field label="Colour"><input className={inputCls} {...field("colour")} /></Field>
            <Field label="Seats"><input type="number" className={inputCls} {...field("seats")} /></Field>
            <Field label="Fuel consumption"><input className={inputCls} {...field("consumption")} placeholder="e.g. 9.5 L/100 km" /></Field>
            <Field label="Safety rating (0–5 stars)"><input type="number" min={0} max={5} className={inputCls} {...field("safety")} /></Field>
            <Field label="Description" className="md:col-span-3">
              <input className={inputCls} {...field("blurb")} />
            </Field>

            <div className="md:col-span-4">
              <p className="mb-2 font-mono text-[10px] uppercase text-muted">Media uploads</p>
              <div className="flex flex-wrap gap-2">
                {(form.gallery ?? []).filter(realPhoto).map((url) => (
                  <div key={url} className="w-28">
                    <Photo id={url} w={200} h={150} alt={form.model ?? "Vehicle"} className="h-20 w-28 rounded-md" />
                    <div className="mt-1 flex justify-between font-mono text-[9px]">
                      {form.photo === url ? <span className="text-acacia">Main photo</span> : <button type="button" className="text-sky" onClick={() => setForm((f) => ({ ...f, photo: url }))}>Make main</button>}
                      <button type="button" className="text-flame" onClick={() => { deleteVehiclePhoto(url); setForm((f) => { const g = (f.gallery ?? []).filter((x) => x !== url); return { ...f, gallery: g, photo: f.photo === url ? g[0] ?? "" : f.photo }; }); }}>Remove</button>
                    </div>
                  </div>
                ))}
                <label className="flex h-20 w-28 cursor-pointer items-center justify-center rounded-md border border-dashed border-border font-mono text-[9px] text-muted">
                  {uploading ? "Uploading…" : "+ Add photo"}
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
                </label>
              </div>
            </div>

            <div className="md:col-span-4 flex gap-2">
              <Button onClick={handleSave}>Save vehicle</Button>
              <Button variant="outline" onClick={() => setPanel(false)}>
                <X className="h-4 w-4" /> Cancel
              </Button>
            </div>
          </div>
        </DashCard>
      )}

      <DashCard className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-[12px]">
            <thead className="border-b border-border font-mono text-[10px] uppercase text-muted">
              <tr>
                <th className="px-4 py-3">
                  <input type="checkbox" onChange={(e) => setSelected(e.target.checked ? rows.map((v) => v.id) : [])} />
                </th>
                <th>Stock</th>
                <th>Vehicle</th>
                <th>Class</th>
                <th className="text-right">Price</th>
                <th className="text-right">Mileage</th>
                <th>Origin</th>
                <th>Status</th>
                <th className="text-right">Photos</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((v, i) => (
                <tr key={v.id} className="border-b border-border-soft hover:bg-paper-deep">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(v.id)}
                      onChange={(e) =>
                        setSelected(e.target.checked ? [...selected, v.id] : selected.filter((x) => x !== v.id))
                      }
                    />
                  </td>
                  <td className="font-mono text-muted">{v.id}</td>
                  <td className="flex items-center gap-3 py-2">
                    <Photo id={realPhoto(v.photo)} w={200} h={150} alt={v.model} className="h-12 w-16 rounded-md" />
                    <span className="font-medium">{v.year} {v.make} {v.model}</span>
                  </td>
                  <td><Chip tint="bg-paper-deep">{v.klass}</Chip></td>
                  <td className="text-right font-mono">{kes(v.price)}</td>
                  <td className="text-right font-mono">{v.mileage.toLocaleString()}</td>
                  <td>{v.origin}</td>
                  <td>
                    <Chip tint="bg-acacia-soft" text="text-acacia">
                      <StatusDot status={v.status} />
                      {v.status}
                    </Chip>
                  </td>
                  <td className="text-right font-mono">{(v.gallery ?? []).filter(realPhoto).length ? (v.gallery ?? []).filter(realPhoto).length : <span className="text-flame">Needs photo</span>}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(v)}><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => handleDuplicate(v)}><Copy className="h-4 w-4" /></button>
                      <button title="Remove from catalogue" aria-label="Remove from catalogue" onClick={() => handleArchive(v)}><Archive className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DashCard>
    </DashLayout>
  );
}