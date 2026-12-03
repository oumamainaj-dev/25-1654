import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Globe2 } from "lucide-react";
import SiteLayout, { PageHero } from "../components/SiteLayout";
import { Card, Field, Section, SectionHead, inputCls, Chip } from "../components/ui";
import { CATALOGUE } from "../data/catalogue";
import { slugify } from "../data/blog";

/**
 * Real, accurate manufacturer data — names, founding years, headquarters and
 * a one-line note are stable public facts, not something that needs image
 * verification. No brand logos here: logos are trademarked, so using them
 * needs a licence. Model photos (see BrandCatalog) are loaded live from
 * Wikipedia / Wikimedia Commons under their free licences and credited.
 */
export type Brand = { name: string; founded: number; hq: string; note: string; logo?: string };
export type Region = { region: string; accent: keyof typeof ACCENT_CLASSES; brands: Brand[] };

// Tailwind's JIT scanner needs full, literal class strings in source — a
// template literal like `bg-${accent}-soft` gets purged at build time and
// silently renders with no color. This lookup keeps every class name static.
const ACCENT_CLASSES = {
  flame: { tint: "bg-flame-soft", text: "text-flame" },
  sky: { tint: "bg-sky-soft", text: "text-sky" },
  ink: { tint: "bg-paper-deep", text: "text-ink" },
  acacia: { tint: "bg-acacia-soft", text: "text-acacia" },
  clay: { tint: "bg-clay-soft", text: "text-clay" },
  plum: { tint: "bg-plum-soft", text: "text-plum" },
  gold: { tint: "bg-gold-soft", text: "text-gold" },
} as const;

export const REGIONS: Region[] = [
  {
    region: "Japan",
    accent: "flame",
    brands: [
      { name: "Toyota", founded: 1937, hq: "Toyota City", note: "World's largest automaker by volume; Land Cruiser, Corolla, RAV4, Hilux." },
      { name: "Honda", founded: 1948, hq: "Tokyo", note: "Civic, CR-V, Fit; also the world's largest motorcycle manufacturer." },
      { name: "Nissan", founded: 1933, hq: "Yokohama", note: "X-Trail, Patrol, Leaf — one of the first mass-market EVs." },
      { name: "Mazda", founded: 1920, hq: "Hiroshima", note: "Known for the rotary engine legacy and the CX-5, Demio/Mazda2." },
      { name: "Suzuki", founded: 1909, hq: "Hamamatsu", note: "Dominant in compact and kei-class vehicles; Vitara, Alto." },
      { name: "Mitsubishi", founded: 1970, hq: "Tokyo", note: "Pajero, Outlander; part of the Renault-Nissan-Mitsubishi alliance." },
      { name: "Subaru", founded: 1953, hq: "Tokyo", note: "Best known for standard all-wheel drive and boxer engines; Forester, Outback." },
      { name: "Lexus", founded: 1989, hq: "Toyota City", note: "Toyota's luxury division; RX, LX." },
      { name: "Isuzu", founded: 1916, hq: "Tokyo", note: "D-Max pickup and commercial trucks/buses." },
      { name: "Daihatsu", founded: 1907, hq: "Osaka", note: "Japan's oldest car maker; kei cars, now part of Toyota Group." },
    ],
  },
  {
    region: "South Korea",
    accent: "sky",
    brands: [
      { name: "Hyundai", founded: 1967, hq: "Seoul", note: "Tucson, Elantra; one of the world's largest automakers." },
      { name: "Kia", founded: 1944, hq: "Seoul", note: "Sportage, Sorento; Hyundai Motor Group affiliate." },
      { name: "Genesis", founded: 2015, hq: "Seoul", note: "Hyundai's standalone luxury marque." },
      { name: "SsangYong", founded: 1954, hq: "Pyeongtaek", note: "SUV and pickup specialist; now KG Mobility." },
    ],
  },
  {
    region: "Germany",
    accent: "ink",
    brands: [
      { name: "Mercedes-Benz", founded: 1926, hq: "Stuttgart", note: "GLE, C-Class; among the oldest automotive brands in the world." },
      { name: "BMW", founded: 1916, hq: "Munich", note: "X5, 3 Series; also owns Mini and Rolls-Royce." },
      { name: "Audi", founded: 1909, hq: "Ingolstadt", note: "Quattro all-wheel drive heritage; part of the Volkswagen Group." },
      { name: "Volkswagen", founded: 1937, hq: "Wolfsburg", note: "World's best-selling brand in many years; Golf, Tiguan." },
      { name: "Porsche", founded: 1931, hq: "Stuttgart", note: "911, Macan, Cayenne; performance-focused, VW Group." },
      { name: "Opel", founded: 1862, hq: "Rüsselsheim", note: "Mass-market brand, now part of Stellantis." },
    ],
  },
  {
    region: "United States",
    accent: "flame",
    brands: [
      { name: "Ford", founded: 1903, hq: "Dearborn, Michigan", note: "F-Series, Ranger; pioneered the moving assembly line." },
      { name: "Chevrolet", founded: 1911, hq: "Detroit, Michigan", note: "General Motors' core mass-market brand." },
      { name: "Cadillac", founded: 1902, hq: "Detroit, Michigan", note: "GM's luxury marque." },
      { name: "GMC", founded: 1901, hq: "Detroit, Michigan", note: "Trucks and SUVs, GM group." },
      { name: "Jeep", founded: 1943, hq: "Toledo, Ohio", note: "Wrangler, Grand Cherokee; off-road heritage, Stellantis." },
      { name: "Tesla", founded: 2003, hq: "Austin, Texas", note: "Model 3, Model Y; battery-electric only." },
      { name: "Lincoln", founded: 1917, hq: "Dearborn, Michigan", note: "Ford's luxury division." },
      { name: "Chrysler", founded: 1925, hq: "Auburn Hills, Michigan", note: "Now part of Stellantis." },
    ],
  },
  {
    region: "United Kingdom",
    accent: "acacia",
    brands: [
      { name: "Land Rover", founded: 1948, hq: "Solihull", note: "Defender, Range Rover, Discovery; part of JLR (Tata-owned)." },
      { name: "Jaguar", founded: 1935, hq: "Coventry", note: "Saloons and GTs, sister brand to Land Rover under JLR." },
      { name: "Aston Martin", founded: 1913, hq: "Gaydon", note: "British grand-touring sports cars." },
      { name: "Bentley", founded: 1919, hq: "Crewe", note: "Ultra-luxury, part of the Volkswagen Group." },
      { name: "Rolls-Royce", founded: 1904, hq: "Goodwood", note: "Ultra-luxury, owned by BMW." },
      { name: "McLaren", founded: 1963, hq: "Woking", note: "Supercars, with roots in Formula 1." },
      { name: "Mini", founded: 1969, hq: "Oxford", note: "Compact/city cars; owned by BMW Group." },
    ],
  },
  {
    region: "Italy",
    accent: "clay",
    brands: [
      { name: "Ferrari", founded: 1939, hq: "Maranello", note: "Prancing-horse supercars, Formula 1 heritage." },
      { name: "Lamborghini", founded: 1963, hq: "Sant'Agata Bolognese", note: "Supercars, part of the Volkswagen Group (Audi)." },
      { name: "Maserati", founded: 1914, hq: "Modena", note: "Luxury GT and sports cars, Stellantis." },
      { name: "Fiat", founded: 1899, hq: "Turin", note: "Mass-market compacts; 500, Panda; Stellantis." },
      { name: "Alfa Romeo", founded: 1910, hq: "Turin", note: "Sport sedans and coupes, Stellantis." },
    ],
  },
  {
    region: "France",
    accent: "plum",
    brands: [
      { name: "Peugeot", founded: 1810, hq: "Paris", note: "One of the world's oldest car makers still in production, Stellantis." },
      { name: "Renault", founded: 1899, hq: "Boulogne-Billancourt", note: "Clio, Duster; leads the Renault-Nissan-Mitsubishi alliance." },
      { name: "Citroën", founded: 1919, hq: "Paris", note: "Known for innovative ride comfort engineering, Stellantis." },
      { name: "Bugatti", founded: 1909, hq: "Molsheim", note: "Ultra-high-performance hypercars." },
    ],
  },
  {
    region: "Sweden",
    accent: "sky",
    brands: [
      { name: "Volvo", founded: 1927, hq: "Gothenburg", note: "Safety-focused; XC90, XC60; owned by China's Geely." },
      { name: "Koenigsegg", founded: 1994, hq: "Ängelholm", note: "Independent Swedish hypercar maker." },
    ],
  },
  {
    region: "China",
    accent: "gold",
    brands: [
      { name: "BYD", founded: 1995, hq: "Shenzhen", note: "One of the world's largest EV and plug-in hybrid makers." },
      { name: "Geely", founded: 1986, hq: "Hangzhou", note: "Owns Volvo, Polestar and a stake in Aston Martin." },
      { name: "Great Wall Motors", founded: 1984, hq: "Baoding", note: "SUVs and pickups; Haval, Tank brands." },
      { name: "Chery", founded: 1997, hq: "Wuhu", note: "One of China's largest vehicle exporters." },
      { name: "MG", founded: 1924, hq: "Shanghai (brand HQ)", note: "British heritage marque, now owned by China's SAIC." },
      { name: "NIO", founded: 2014, hq: "Shanghai", note: "Premium EVs with battery-swap technology." },
    ],
  },
  {
    region: "India",
    accent: "acacia",
    brands: [
      { name: "Tata Motors", founded: 1945, hq: "Mumbai", note: "Also owns Jaguar Land Rover; Nexon, Punch." },
      { name: "Mahindra", founded: 1945, hq: "Mumbai", note: "SUVs and utility vehicles; Scorpio, Thar." },
    ],
  },
  {
    region: "Czech Republic",
    accent: "sky",
    brands: [
      { name: "Škoda", founded: 1895, hq: "Mladá Boleslav", note: "One of the oldest car makers in the world; Volkswagen Group." },
    ],
  },
  {
    region: "Malaysia",
    accent: "clay",
    brands: [
      { name: "Proton", founded: 1983, hq: "Shah Alam", note: "Malaysia's first national car maker; now Geely-affiliated." },
      { name: "Perodua", founded: 1993, hq: "Rawang", note: "Malaysia's top-selling brand by volume; Daihatsu-affiliated." },
    ],
  },
];

export default function Brands() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    if (!q.trim()) return REGIONS;
    const needle = q.toLowerCase();
    return REGIONS.map((r) => ({ ...r, brands: r.brands.filter((b) => b.name.toLowerCase().includes(needle) || (CATALOGUE[b.name] ?? []).some((m) => m.name.toLowerCase().includes(needle))) }))
      .filter((r) => r.brands.length);
  }, [q]);

  const totalBrands = REGIONS.reduce((sum, r) => sum + r.brands.length, 0);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="World vehicle brands"
        title={<>Every major manufacturer, in one place.</>}
        lead="A reference directory of the world's automobile manufacturers and their well-known models, with real model photos. Open any brand to browse its models. This is separate from our actual stock; see Vehicles for what's currently available to buy."
        chips={[
          { label: `${totalBrands} brands`, tint: "bg-flame-soft", text: "text-flame" },
          { label: `${REGIONS.length} regions`, tint: "bg-acacia-soft", text: "text-acacia" },
        ]}
        right={
          <div className="flex h-40 items-center justify-center rounded-card bg-sky-soft">
            <Globe2 className="h-16 w-16 text-sky" strokeWidth={1.5} />
          </div>
        }
      />

      <Section className="pt-14">
        <Field label="Search brands or models" className="max-w-sm">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className={inputCls + " pl-9"} placeholder="Try Toyota or Land Cruiser…" />
          </div>
        </Field>

        <div className="mt-8 space-y-12">
          {filtered.map((r) => (
            <div key={r.region}>
              <SectionHead eyebrow="Region" title={r.region} />
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {r.brands.map((b) => (
                  <Link key={b.name} to={`/brands/${slugify(b.name)}`} className="block">
                  <Card className="h-full p-5 transition hover:border-flame">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-display text-lg font-semibold tracking-tight text-ink">{b.name}</p>
                      <Chip tint={ACCENT_CLASSES[r.accent].tint} text={ACCENT_CLASSES[r.accent].text}>{b.founded}</Chip>
                    </div>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-tight text-muted">{b.hq}</p>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">{b.note}</p>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-tight text-flame">View {(CATALOGUE[b.name] ?? []).length} models with photos →</p>
                  </Card>
                  </Link>
                ))}
              </div>
            </div>
          ))}
          {!filtered.length ? (
            <Card className="p-8 text-center">
              <p className="font-display text-xl font-semibold">No matching brand</p>
              <p className="mt-2 text-sm text-muted">Try a different search term.</p>
            </Card>
          ) : null}
        </div>
      </Section>
    </SiteLayout>
  );
}