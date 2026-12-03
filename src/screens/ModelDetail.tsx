import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import ModelPhoto from "../components/ModelPhoto";
import { Button, Card, Chip, Section } from "../components/ui";
import { REGIONS } from "./Brands";
import { CATALOGUE, SPEC_FIELDS, yearsLabel } from "../data/catalogue";
import { slugify } from "../data/blog";
import { useVehicles } from "../hooks/useVehicles";
import { useModelPhotos, useModelSpecs } from "../hooks/useDashboardData";
import { photoKey } from "../services/catalogue.service";
import { waLink } from "../lib/contact";

export default function ModelDetail() {
  const { slug = "", model = "" } = useParams();
  const { vehicles } = useVehicles();
  const photos = useModelPhotos();
  const allSpecs = useModelSpecs();

  const hit = (() => {
    for (const r of REGIONS) for (const b of r.brands) if (slugify(b.name) === slug) return { brand: b, region: r.region };
    return null;
  })();
  const m = hit ? (CATALOGUE[hit.brand.name] ?? []).find((x) => slugify(x.name) === model) : undefined;

  if (!hit || !m) {
    return (
      <SiteLayout>
        <Section className="py-24 text-center">
          <p className="font-display text-2xl font-semibold">Model not found</p>
          <Button to="/brands" variant="outline" size="sm" className="mt-5">Back to brands</Button>
        </Section>
      </SiteLayout>
    );
  }

  const { brand } = hit;
  const key = photoKey(brand.name, m.name);
  const s = allSpecs[key] ?? {};
  const rows: [string, string][] = [
    ["Brand", brand.name],
    ["Manufacturer", s.manufacturer || `${brand.name} (${brand.hq})`],
    ["Body type", m.body],
    ...(yearsLabel(s) ? [["Years produced", yearsLabel(s)] as [string, string]] : []),
    ...SPEC_FIELDS.filter((f) => !["manufacturer", "notes", "yearFrom", "yearTo"].includes(f.key) && s[f.key]).map((f): [string, string] => [f.label, s[f.key]]),
  ];
  const stock = vehicles.filter((v) => v.make.toLowerCase() === brand.name.toLowerCase() && v.model.toLowerCase().includes(m.name.split(" ")[0].toLowerCase()));

  return (
    <SiteLayout>
      <div className="border-b border-border bg-paper-deep px-6 py-8 md:px-10">
        <div className="mx-auto max-w-[1220px]">
          <Link to={`/brands/${slugify(brand.name)}`} className="inline-flex items-center gap-2 font-mono text-[11px] uppercase text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />All {brand.name} models</Link>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">{brand.name} {m.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2"><Chip tint="bg-sky-soft" text="text-sky">{m.body}</Chip><Chip tint="bg-flame-soft" text="text-flame">{hit.region}</Chip>{yearsLabel(s) ? <Chip tint="bg-acacia-soft" text="text-acacia">{yearsLabel(s)}</Chip> : null}{s.modelCode ? <Chip tint="bg-paper" text="text-ink">Code {s.modelCode}</Chip> : null}</div>
        </div>
      </div>
      <Section className="pt-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <ModelPhoto brand={brand.name} model={m.name} wiki={m.wiki ?? `${brand.name} ${m.name}`} own={photos[key]} className="aspect-[4/3] rounded-card" />
            {s.notes ? <p className="mt-5 text-sm leading-relaxed text-ink-soft">{s.notes}</p> : null}
            <div className="mt-6 flex flex-wrap gap-3">
              {stock.length ? <Button to={`/vehicles?make=${encodeURIComponent(brand.name)}&q=${encodeURIComponent(m.name.split(" ")[0])}`} size="sm">See {stock.length} in our stock</Button> : null}
              <Button href={waLink(`Hello Tesco Auto, I am interested in a ${brand.name} ${m.name}. Can you check availability or import one for me?`)} variant="outline" size="sm">Enquire about this model</Button>
            </div>
          </div>
          <Card className="h-fit overflow-hidden">
            <p className="border-b border-border px-5 py-3 font-display text-lg font-semibold">Spec sheet</p>
            <dl className="divide-y divide-border-soft">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-2.5 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd></div>
              ))}
            </dl>
            {rows.length <= 3 ? <p className="border-t border-border-soft px-5 py-3 font-mono text-[10px] text-muted">Detailed specifications for this model are being added. Ask us for the exact spec of any car we import.</p> : null}
          </Card>
        </div>
        <p className="mt-8 max-w-2xl font-mono text-[10px] leading-relaxed text-muted">Specifications vary by year, trim and market. Always confirm the exact details of the car you buy on its stock listing and import documents.</p>
      </Section>
    </SiteLayout>
  );
}