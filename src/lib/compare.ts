import { useSyncExternalStore } from "react";

/** Up to three cars chosen for side-by-side comparison. Lives in memory for the visit. */
let slugs: string[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const compareStore = {
  get: () => slugs,
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => { subs.delete(f); };
  },
  toggle(slug: string) {
    if (slugs.includes(slug)) slugs = slugs.filter((x) => x !== slug);
    else if (slugs.length < 3) slugs = [...slugs, slug];
    emit();
  },
  clear() {
    slugs = [];
    emit();
  },
};

export function useCompare() {
  const list = useSyncExternalStore(compareStore.subscribe, compareStore.get, compareStore.get);
  return { list, has: (s: string) => list.includes(s), toggle: compareStore.toggle, clear: compareStore.clear, full: list.length >= 3 };
}