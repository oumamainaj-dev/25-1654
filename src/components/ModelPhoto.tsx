import { useEffect, useRef, useState } from "react";

/**
 * Real photo of a vehicle MODEL, fetched live from Wikipedia / Wikimedia Commons (freely licensed images,
 * credited under each photo). Nothing is copied to our servers. This is a reference image of the model,
 * not a photo of a car we have in stock.
 */
type Found = { src: string; page: string } | null;

const mem = new Map<string, Found | Promise<Found>>();
const KEY = "ta-model-photo-v1:";

function readCache(title: string): Found | undefined {
  try {
    const raw = localStorage.getItem(KEY + title);
    if (raw) return JSON.parse(raw) as Found;
  } catch { /* storage unavailable */ }
  return undefined;
}
function writeCache(title: string, v: Found) {
  try { localStorage.setItem(KEY + title, JSON.stringify(v)); } catch { /* ignore */ }
}

type Summary = {
  type?: string;
  thumbnail?: { source: string; width: number };
  originalimage?: { width: number };
  content_urls?: { desktop?: { page?: string } };
};

async function bySummary(title: string): Promise<Found> {
  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}?redirect=true`);
  if (!res.ok) return null;
  const j = (await res.json()) as Summary;
  if (j.type !== "standard" || !j.thumbnail?.source) return null;
  let src = j.thumbnail.source;
  // Ask for a sharper thumbnail only when the original is big enough (Wikimedia rejects up-scaling).
  if ((j.originalimage?.width ?? 0) >= 500) src = src.replace(/\/\d+px-/, "/500px-");
  return { src, page: j.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}` };
}

type SearchResult = { query?: { pages?: Record<string, { title: string; fullurl?: string; thumbnail?: { source: string } }> } };

async function bySearch(query: string, brand: string): Promise<Found> {
  const url =
    "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&prop=pageimages%7Cinfo&inprop=url&piprop=thumbnail&pithumbsize=500&gsrsearch=" +
    encodeURIComponent(query);
  const res = await fetch(url);
  if (!res.ok) return null;
  const j = (await res.json()) as SearchResult;
  const page = Object.values(j.query?.pages ?? {})[0];
  // Safety check: the article title must mention the brand, otherwise we would show the wrong car.
  if (!page?.thumbnail?.source || !page.title.toLowerCase().includes(brand.toLowerCase().split(" ")[0])) return null;
  return { src: page.thumbnail.source, page: page.fullurl ?? "https://en.wikipedia.org/wiki/" + encodeURIComponent(page.title.replace(/ /g, "_")) };
}

function lookup(title: string, brand: string, model: string): Promise<Found> {
  const hit = mem.get(title);
  if (hit) return Promise.resolve(hit);
  const cached = readCache(title);
  if (cached !== undefined) { mem.set(title, cached); return Promise.resolve(cached); }
  const p = (async () => {
    try {
      const a = await bySummary(title);
      if (a) return a;
      return await bySearch(`${brand} ${model} car`, brand);
    } catch {
      return undefined as unknown as Found; // network error: don't cache, try again next visit
    }
  })().then((v) => {
    if (v === undefined) { mem.delete(title); return null; }
    mem.set(title, v);
    writeCache(title, v);
    return v;
  });
  mem.set(title, p);
  return p;
}

export default function ModelPhoto({ brand, model, wiki, own, className = "" }: { brand: string; model: string; wiki: string; own?: { url: string; credit: string }; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [found, setFound] = useState<Found>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setVisible(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || own) return; // a photo uploaded by staff wins; no lookup needed
    let alive = true;
    setState("loading");
    lookup(wiki, brand, model).then((f) => { if (alive) { setFound(f); setState("done"); } });
    return () => { alive = false; };
  }, [visible, wiki, brand, model, own]);

  return (
    <div ref={box} className={"relative overflow-hidden bg-paper-deep " + className}>
      {own ? (
        <>
          <img src={own.url} alt={`${brand} ${model}`} loading="lazy" className="h-full w-full object-cover" />
          {own.credit ? <span className="absolute bottom-1.5 right-1.5 rounded-pill bg-ink/40 px-1.5 py-0.5 font-mono text-[8px] text-white/90">© {own.credit}</span> : null}
        </>
      ) : found ? (
        <>
          <img src={found.src} alt={`${brand} ${model}`} loading="lazy" className="h-full w-full object-cover" />
          <a href={found.page} target="_blank" rel="noopener noreferrer" className="absolute bottom-1.5 right-1.5 rounded-pill bg-ink/40 px-1.5 py-0.5 font-mono text-[8px] text-white/90 hover:bg-ink" title="Photo credit and licence">
            © Credit
          </a>
        </>
      ) : (
        <div className="flex h-full w-full items-center justify-center px-3 text-center font-mono text-[10px] uppercase tracking-tight text-muted">
          {state === "done" ? "Photo coming soon" : "Loading photo…"}
        </div>
      )}
    </div>
  );
}