/** Accepts an ISO string (Supabase timestamptz), a Date, or nullish; returns a Date or null. */
export function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

/** Milliseconds since epoch, or `fallback` when the value is missing/invalid. */
export function toMs(value: unknown, fallback = 0): number {
  const d = toDate(value);
  return d ? d.getTime() : fallback;
}

/** "12 min ago", "3 hrs ago", "Yesterday", or a short date. */
export function timeAgo(value: unknown): string {
  const date = toDate(value);
  if (!date) return "Just now";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
}

/** "08 Mar 2026". Empty string when the value is missing. */
export function fmtDate(value: unknown): string {
  const d = toDate(value);
  return d ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";
}