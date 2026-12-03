import { supabase } from "../lib/supabase";

/**
 * Photo hosting on Supabase Storage (free tier: 1 GB).
 *  - `vehicles` and `site` buckets are public (only staff can upload/delete — enforced by the database).
 *  - `customer-documents` is private: each customer can only touch files inside their own folder.
 */
const safeName = (name: string) => name.replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "") || "file";

async function put(bucket: string, path: string, file: File): Promise<void> {
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (error) throw new Error("Upload failed. " + error.message);
}

const publicUrl = (bucket: string, path: string) => supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;

/** Uploads a real photo for a specific vehicle and returns its public URL. */
export async function uploadVehiclePhoto(slug: string, file: File): Promise<string> {
  const path = `${safeName(slug)}/${Date.now()}-${safeName(file.name)}`;
  await put("vehicles", path, file);
  return publicUrl("vehicles", path);
}

export async function deleteVehiclePhoto(url: string): Promise<void> {
  const marker = "/object/public/vehicles/";
  const i = url.indexOf(marker);
  if (i < 0) return; // not one of ours (e.g. an old external link)
  try {
    await supabase.storage.from("vehicles").remove([decodeURIComponent(url.slice(i + marker.length))]);
  } catch {
    // Already gone — safe to ignore.
  }
}

/** Private customer document (ID, KRA PIN, payslips…). Returns a link valid for one year. */
export async function uploadCustomerDocument(uid: string, label: string, file: File): Promise<{ url: string; name: string }> {
  const path = `${uid}/${safeName(label).toLowerCase()}-${Date.now()}-${safeName(file.name)}`;
  await put("customer-documents", path, file);
  const { data, error } = await supabase.storage.from("customer-documents").createSignedUrl(path, 60 * 60 * 24 * 365);
  if (error || !data) throw new Error("Could not create a link to the uploaded document.");
  return { url: data.signedUrl, name: file.name };
}

/** Staff-uploaded images for the site (blog covers etc.). */
export async function uploadSiteImage(folder: string, file: File): Promise<string> {
  const path = `${safeName(folder)}/${Date.now()}-${safeName(file.name)}`;
  await put("site", path, file);
  return publicUrl("site", path);
}