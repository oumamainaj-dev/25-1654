import { supabase } from "./supabase";

/**
 * Realtime subscription helper with the same shape the Firestore `onSnapshot` calls had:
 * loads once immediately, then reloads whenever ANY row in `table` changes (insert/update/delete),
 * and returns an unsubscribe function. Reloading the whole query keeps ordering/filters correct and
 * is plenty fast at dealership scale.
 *
 * Remember: the table must be in the `supabase_realtime` publication (schema.sql does this).
 */
let counter = 0;

export function live<T>(table: string, load: () => Promise<T>, cb: (value: T) => void, onError?: (e: unknown) => void): () => void {
  let alive = true;
  let running = false;
  let again = false;

  const run = async () => {
    if (running) { again = true; return; }
    running = true;
    try {
      do {
        again = false;
        const value = await load();
        if (alive) cb(value);
      } while (again && alive);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(`[live:${table}]`, e);
      if (alive) onError?.(e);
    } finally {
      running = false;
    }
  };

  run();
  const channel = supabase
    .channel(`live-${table}-${++counter}`)
    .on("postgres_changes", { event: "*", schema: "public", table }, () => { run(); })
    .subscribe();

  return () => {
    alive = false;
    supabase.removeChannel(channel);
  };
}