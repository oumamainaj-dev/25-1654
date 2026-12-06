import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import SiteLayout, { PageHero } from "../components/SiteLayout";
import ModelPhoto from "../components/ModelPhoto";
import { Button, Card, Chip, Field, Section, inputCls } from "../components/ui";
import { REGIONS } from "./Brands";
import { CATALOGUE, producedIn, yearsLabel } from "../data/catalogue";
import { slugify } from "../data/blog";
import { useVehicles } from "../hooks/useVehicles";
import { waLink } from "../lib/contact";
import { useModelPhotos, useModelSpecs } from "../hooks/useDashboardData";
import { photoKey } from "../services/catalogue.service";

export default function BrandCatalog() {
  const { slug = "" } = useParams();
  const { vehicles } = useVehicles();
  const photos = useModelPhotos();
  const specs = useModelSpecs();
  const [year, setYear] = useState("");
  const [q, setQ] = useState("");
  const [body, setBody] = useState("All");

  const found = useMemo(() => {
    for (const r of REGIONS) for (const b of r.brands) if (slugify(b.name) === slug) return { brand: b, region: r.region };
    return null;
  }, [slug]);

  const models = found ? CATALOGUE[found.brand.name] ?? [] : [];
  const bodies = useMemo(() => ["All", ...Array.from(new Set(models.map((m) => m.body))).sort()], [models]);
  const shown = models.filter((m) => (body === "All" || m.body === body) && m.name.toLowerCase().includes(q.trim().toLowerCase()) && (!Number(year) || producedIn(specs[photoKey(found?.brand.name ?? "", m.name)], Number(year))));
  const inStock = found ? vehicles.filter((v) => v.make.toLowerCase() === found.brand.name.toLowerCase()).length : 0;

  if (!found) {
    return (
      <SiteLayout>
        <Section className="py-24 text-center">
          <p className="font-display text-2xl font-semibold">Brand not found</p>
          <Button to="/brands" variant="outline" size="sm" className="mt-5">Back to all brands</Button>
        </Section>
      </SiteLayout>
    );
  }

  const { brand } = found;
  return (
    <SiteLayout>
      <PageHero
        eyebrow={`${brand.name} · ${found.region}`}
        title={<>{brand.name} models</>}
        lead={`${brand.note} Founded ${brand.founded}, headquartered in ${brand.hq}.`}
        chips={[
          { label: `${models.length} models listed`, tint: "bg-flame-soft", text: "text-flame" },
          { label: `${inStock} in our stock`, tint: "bg-acacia-soft", text: "text-acacia" },
        ]}
      />
      <Section className="pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Link to="/brands" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />All brands</Link>
          <div className="flex flex-wrap gap-3">
            {inStock ? <Button to={`/vehicles?make=${encodeURIComponent(brand.name)}`} size="sm">See {brand.name} in stock ({inStock})</Button> : null}
            <Button href={waLink(`Hello Tesco Auto, I would like you to source a ${brand.name} for me.`)} variant="outline" size="sm">Ask us to source a {brand.name}</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label={`Search ${brand.name} models`} className="max-w-sm">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className={inputCls + " pl-9"} placeholder="e.g. SUV model name…" />
            </div>
          </Field>
          <Field label="Produced in year" className="w-40">
            <input type="number" min={1950} max={2100} value={year} onChange={(e) => setYear(e.target.value)} className={inputCls} placeholder="e.g. 2015" />
          </Field>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {bodies.map((x) => (
              <button key={x} type="button" onClick={() => setBody(x)} className={"rounded-pill border px-3 py-1.5 font-mono text-[10px] uppercase tracking-tight " + (body === x ? "border-ink bg-ink text-paper" : "border-border bg-paper text-muted hover:bg-paper-deep")}>{x}</button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((m) => (
            <Card key={m.name} className="overflow-hidden">
              <Link to={`/brands/${slugify(brand.name)}/${slugify(m.name)}`} className="block">
                <ModelPhoto brand={brand.name} model={m.name} wiki={m.wiki ?? `${brand.name} ${m.name}`} own={photos[photoKey(brand.name, m.name)]} className="aspect-[4/3]" />
              </Link>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/brands/${slugify(brand.name)}/${slugify(m.name)}`} className="font-display text-lg font-semibold tracking-tight text-ink hover:text-flame">{brand.name} {m.name}</Link>
                  <Chip tint="bg-sky-soft" text="text-sky">{m.body}</Chip>
                </div>
                {yearsLabel(specs[photoKey(brand.name, m.name)]) ? <p className="mt-1 font-mono text-[10px] text-muted">{yearsLabel(specs[photoKey(brand.name, m.name)])}</p> : null}
                <div className="mt-4 flex gap-2"><Button to={`/brands/${slugify(brand.name)}/${slugify(m.name)}`} size="sm" className="flex-1">Spec sheet</Button><Button href={waLink(`Hello Tesco Auto, I am interested in a ${brand.name} ${m.name}. Can you check availability or import one for me?`)} variant="outline" size="sm" className="flex-1">Enquire</Button></div>
              </div>
            </Card>
          ))}
        </div>
        {!shown.length ? <Card className="mt-8 p-8 text-center"><p className="font-display text-xl font-semibold">No matching model</p><p className="mt-2 text-sm text-muted">Try a different search or body type. The year filter only matches models whose production years have been entered.</p></Card> : null}
        <p className="mt-8 max-w-2xl font-mono text-[10px] leading-relaxed text-muted">
          Model photos are freely licensed images shown with their original credit (tap “© Credit” on a photo for the author and licence). They show the model in general, not a car we have in stock.
          </p>
      </Section>
    </SiteLayout>
  );
}