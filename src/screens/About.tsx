import { ArrowRight, Car, Check, Landmark, MapPin, Ship, Wrench } from "lucide-react";
import SiteLayout, { PageHero } from "../components/SiteLayout";
import { Button, Card, Photo, Section, SectionHead } from "../components/ui";
import { BRAND, CORRIDORS, SHOWROOMS } from "../data/site";
import { useVehicles } from "../hooks/useVehicles";
import { useMilestones, useTeam } from "../hooks/useAbout";
import { PHOTO } from "../data/vehicles";

const WHAT_WE_DO = [
  { Icon: Car, title: "Vehicle sales", text: "New, used and leased vehicles, listed with their full details, inspection status and price.", to: "/vehicles", cta: "Browse stock", tint: "bg-flame-soft", color: "text-flame" },
  { Icon: Ship, title: "Imports", text: "We bring cars in from Japan, Dubai and South Africa, clear them at Mombasa and show you every charge first.", to: "/shipping", cta: "See how imports work", tint: "bg-sky-soft", color: "text-sky" },
  { Icon: Landmark, title: "Finance & insurance", text: "Compare lenders and insurers, see the monthly cost, and apply without leaving the site.", to: "/financing", cta: "Explore financing", tint: "bg-gold-soft", color: "text-gold" },
  { Icon: Wrench, title: "Service & parts", text: "Book the workshop, order parts, and keep your service history in your customer garage.", to: "/services", cta: "Book a service", tint: "bg-acacia-soft", color: "text-acacia" },
];

const STEPS = [
  ["Choose", "Browse the stock or the brand catalogue and save the cars you like."],
  ["Inspect", "We share the inspection details and book a test drive or a viewing."],
  ["Price", "You see the price, the import charges and the finance options before you commit."],
  ["Ship & clear", "Imported cars are tracked from the port of origin through KRA assessment at Mombasa."],
  ["Handover", "Registration, plates and delivery, finished with a handover checklist."],
];

const PROMISES = [
  "Inspect first, then list the car.",
  "Publish the numbers: price, duty and fees up front.",
  "No hidden step between payment and handover.",
  "Your documents and personal details stay private.",
];

export default function About() {
  const { vehicles: stock } = useVehicles();
  const team = useTeam();
  const milestones = useMilestones();
  return (
    <SiteLayout>
      <PageHero
        eyebrow={"About " + BRAND.name}
        title={<>Cars you can trust, from the showroom to your gate.</>}
        lead={BRAND.tagline + " We keep the paperwork, the charges and the shipment in plain sight."}
        chips={[
          { label: "New · Used · Leased", tint: "bg-flame-soft", text: "text-flame" },
          { label: "Japan · Dubai · South Africa", tint: "bg-acacia-soft", text: "text-acacia" },
        ]}
        right={<Photo id={PHOTO.showroom} w={900} h={600} alt={BRAND.name + " showroom"} className="aspect-[3/2] rounded-card" />}
      />

      <Section className="pt-14">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <SectionHead
              eyebrow="Who we are"
              title="A Kenyan dealership that shows its working."
              lead={BRAND.name + " sells and imports vehicles for Kenyan buyers. Buying a car, especially an imported one, can feel like a gamble. We take the fog out of it by showing the inspection, the duty assessment, the lender assumptions and the handover plan before you decide."}
            />
            <div className="mt-7 flex gap-3">
              <Button to="/contact">Talk to our team <ArrowRight className="h-4 w-4" /></Button>
              <Button to="/vehicles" variant="outline">Browse stock</Button>
            </div>
          </div>
          <Card className="overflow-hidden">
            <Photo id={PHOTO.keys} w={900} h={600} alt="Vehicle keys at handover" className="aspect-[3/2]" />
            <div className="p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Our promise</p>
              <ul className="mt-3 space-y-2">
                {PROMISES.map((p) => (
                  <li key={p} className="flex gap-2 text-sm leading-relaxed text-ink-soft">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-acacia" /> {p}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </Section>

      <Section className="pt-14">
        <SectionHead eyebrow="What we do" title="Everything around buying a car, in one place." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHAT_WE_DO.map((w) => (
            <Card key={w.title} className="flex flex-col p-5">
              <span className={"flex h-10 w-10 items-center justify-center rounded-md " + w.tint}>
                <w.Icon strokeWidth={1.75} className={"h-5 w-5 " + w.color} />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{w.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{w.text}</p>
              <Button to={w.to} variant="outline" size="sm" className="mt-5 self-start">{w.cta} <ArrowRight className="h-3.5 w-3.5" /></Button>
            </Card>
          ))}
        </div>
      </Section>

      <Section className="pt-14">
        <SectionHead eyebrow="How a purchase works" title="Five steps, no surprises." />
        <div className="mt-8 grid gap-3 md:grid-cols-5">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="rounded-card border border-border bg-card p-5">
              <span className="font-display text-2xl font-semibold text-flame">{i + 1}</span>
              <p className="mt-2 font-display font-semibold text-ink">{t}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="pt-14">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border md:grid-cols-3">
          {[
            [String(stock.length), "vehicles in stock now"],
            [String(CORRIDORS.length), "import routes"],
            [String(SHOWROOMS.length), "Kenyan offices"],
          ].map(([n, l]) => (
            <div key={l} className="bg-card p-5">
              <p className="font-display text-3xl font-semibold text-flame">{n}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{l}</p>
            </div>
          ))}
        </div>
      </Section>

      {milestones.length ? (
        <Section className="pt-14">
          <SectionHead eyebrow="Our story" title="How we got here." />
          <div className="mt-8 grid gap-3">
            {milestones.map((m) => (
              <div key={m.id} className="grid gap-3 rounded-card border border-border bg-card p-5 md:grid-cols-[100px_1fr] md:items-center">
                <span className="font-display text-2xl font-semibold text-flame">{m.year}</span>
                <p className="text-sm leading-relaxed text-ink-soft">{m.text}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {team.length ? (
        <Section className="pt-14">
          <SectionHead eyebrow="The people" title="A team that knows the route." />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((t) => (
              <Card key={t.id} className="overflow-hidden">
                {t.photo ? (
                  <Photo id={t.photo} w={500} h={500} alt={t.name} className="aspect-square" />
                ) : (
                  <div className="flex aspect-square items-center justify-center bg-paper-deep font-display text-5xl font-semibold text-flame">
                    {t.name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                  </div>
                )}
                <div className="p-4">
                  <p className="font-display font-semibold text-ink">{t.name}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-flame">{t.role}</p>
                  {t.note ? <p className="mt-3 text-xs leading-relaxed text-muted">{t.note}</p> : null}
                </div>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      <Section className="pt-14">
        <SectionHead eyebrow="Find us" title={SHOWROOMS.length + " offices, one standard."} />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {SHOWROOMS.map((s) => (
            <Card key={s.city} className="p-5">
              <div className="flex items-start gap-3">
                <span className={"flex h-9 w-9 items-center justify-center rounded-md " + s.tint}>
                  <MapPin className={"h-4 w-4 " + s.text} />
                </span>
                <div>
                  <p className="font-display font-semibold text-ink">{s.city}</p>
                  <p className="mt-1 text-sm text-muted">{s.address}</p>
                  <p className="mt-3 font-mono text-[11px] text-ink">{s.hours} · {s.phone}</p>
                  <p className="mt-1 text-xs text-muted">{s.note}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <p className="mt-5 font-mono text-[11px] text-muted">Head office: {BRAND.address}</p>
      </Section>

      <Section className="pt-14">
        <div className="rounded-card bg-ink p-8 text-paper md:flex md:items-center md:justify-between">
          <div>
            <p className="font-display text-2xl font-semibold text-white">Ready to make a move?</p>
            <p className="mt-2 text-sm text-paper-deep">Visit us, ask a question or book a test drive.</p>
          </div>
          <Button to="/contact" className="mt-5 md:mt-0">Contact us <ArrowRight className="h-4 w-4" /></Button>
        </div>
      </Section>
    </SiteLayout>
  );
}