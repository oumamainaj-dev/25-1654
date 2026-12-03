import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

export type Review = {
  id: string;
  vehicleSlug: string;
  uid: string;
  name: string;
  rating: number; // 1–5
  text: string;
  createdAt: unknown;
};

export function subscribeVehicleReviews(slug: string, cb: (r: Review[]) => void) {
  return live(
    "reviews",
    async () => check(await supabase.from("reviews").select("*").eq("vehicleSlug", slug).order("createdAt", { ascending: false })) as Review[],
    cb,
  );
}

export async function createReview(r: Omit<Review, "id" | "createdAt">) {
  check(await supabase.from("reviews").insert(r));
}

export async function deleteReview(id: string) {
  check(await supabase.from("reviews").delete().eq("id", id));
}