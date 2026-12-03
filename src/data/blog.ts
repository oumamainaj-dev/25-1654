/** Category → chip colours. Static maps so Tailwind can see every class. */
export const POST_CATEGORIES = ["Ownership", "Import", "Reviews", "Car care", "News"] as const;

export const CATEGORY_STYLE: Record<string, { tint: string; text: string }> = {
  Ownership: { tint: "bg-acacia-soft", text: "text-acacia" },
  Import: { tint: "bg-gold-soft", text: "text-gold" },
  Reviews: { tint: "bg-clay-soft", text: "text-clay" },
  "Car care": { tint: "bg-sky-soft", text: "text-sky" },
  News: { tint: "bg-flame-soft", text: "text-flame" },
};

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);