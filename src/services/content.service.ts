import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tag: string;
  date: string; // display date
  read: string;
  photo: string;
  tint: string;
  text: string;
  status: "Published" | "Draft";
  author: string;
  body?: string; // full article text, paragraphs separated by blank lines
  createdAt?: unknown;
};

/** Visitors only receive Published posts (database rule); staff receive drafts too. */
export function subscribePosts(cb: (p: Post[]) => void) {
  return live(
    "posts",
    async () => check(await supabase.from("posts").select("*").order("createdAt", { ascending: false })) as Post[],
    cb,
  );
}
export async function createPost(p: Omit<Post, "id" | "createdAt">) {
  check(await supabase.from("posts").insert(p));
}
export async function seedPost(p: Omit<Post, "id" | "createdAt">) {
  check(await supabase.from("posts").upsert(p, { onConflict: "slug" }));
}
export async function setPostStatus(id: string, status: Post["status"]) {
  check(await supabase.from("posts").update({ status }).eq("id", id));
}
export async function updatePost(id: string, patch: Partial<Post>) {
  const { id: _id, createdAt: _c, ...rest } = patch;
  check(await supabase.from("posts").update(rest).eq("id", id));
}
export async function deletePost(id: string) {
  check(await supabase.from("posts").delete().eq("id", id));
}

/** Newsletter sign-ups from Blog / Footer. Email is the primary key so duplicates collapse. */
export async function subscribeNewsletter(email: string) {
  const e = email.trim().toLowerCase();
  const { error } = await supabase.from("subscribers").insert({ email: e });
  if (error && error.code !== "23505") throw new Error(error.message); // 23505 = already subscribed → fine
}

export type Subscriber = { email: string; createdAt?: unknown };
export function subscribeSubscribers(cb: (s: Subscriber[]) => void) {
  return live(
    "subscribers",
    async () => check(await supabase.from("subscribers").select("*").order("createdAt", { ascending: false })) as Subscriber[],
    cb,
  );
}