import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";
import { slugify } from "../data/blog";

export type ModelPhotoRow = { key: string; url: string; credit: string };

/** One photo per model, identified by brand + model name. */
export const photoKey = (brand: string, model: string) => `${slugify(brand)}__${slugify(model)}`;

export function subscribeModelPhotos(cb: (m: Record<string, ModelPhotoRow>) => void) {
  return live(
    "model_photos",
    async () => {
      const rows = check(await supabase.from("model_photos").select("*")) as ModelPhotoRow[];
      return Object.fromEntries(rows.map((r) => [r.key, r]));
    },
    cb,
  );
}

export async function saveModelPhoto(key: string, url: string, credit: string) {
  check(await supabase.from("model_photos").upsert({ key, url, credit }));
}

export async function removeModelPhoto(key: string) {
  check(await supabase.from("model_photos").delete().eq("key", key));
}

/** Spec sheets (only the fields staff filled in). */
export type SpecsMap = Record<string, Record<string, string>>;

export function subscribeModelSpecs(cb: (m: SpecsMap) => void) {
  return live(
    "catalogue_specs",
    async () => {
      const rows = check(await supabase.from("catalogue_specs").select("*")) as { key: string; specs: Record<string, string> }[];
      return Object.fromEntries(rows.map((r) => [r.key, r.specs ?? {}]));
    },
    cb,
  );
}

export async function saveModelSpecs(key: string, specs: Record<string, string>) {
  const clean = Object.fromEntries(Object.entries(specs).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  if (!Object.keys(clean).length) {
    check(await supabase.from("catalogue_specs").delete().eq("key", key));
    return;
  }
  check(await supabase.from("catalogue_specs").upsert({ key, specs: clean }));
}

/** Bulk save (CSV import). */
export async function saveManyModelSpecs(rows: { key: string; specs: Record<string, string> }[]) {
  if (!rows.length) return;
  check(await supabase.from("catalogue_specs").upsert(rows));
}