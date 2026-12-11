import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useStock } from "../../context/StockContext";
import { isDealActive, effectivePrice, dealPercent, dealSaving } from "../../lib/deals";
import { importTaxes } from "../../lib/importTax";
import { monthly } from "../../lib/payment";
import { LENDERS } from "../../data/site";
import { kes, img, type Vehicle } from "../../data/vehicles";

/** Real stock photographs (Unsplash). Swap any of these for your own photos by pasting a full image URL. */
const HERO_PORT = img("photo-1766792852426-350350437f9e", 1800, 1000);
const HERO_CITY = img("photo-1770319942638-a5989632f2ad", 1800, 1000);
const HERO_ROAD = img("photo-1489493887464-892be6d1daae", 1800, 1000);

const SLIDE_MS = 7000;
const EXAMPLE_CIF = 2_000_000;

type Slide = {
  key: string;
  image: string;
  imageAlt: string;
  kicker: string;
  a: string;
  b: string;
  copy: string;
  cta: { label: string; to: string };
  car?: Vehicle;
};

function Row({ k, v, strong, accent }: { k: string; v: string; strong?: boolean; accent?: boolean }) {
  return (
    <div className={"flex items-baseline justify-between gap-4 py-2 " + (strong ? "border-t-2 border-ink pt-3" : "border-t border-dashed border-line-strong")}>
      <span className={strong ? "text-sm font-semibold" : "text-[13px] text-muted"}>{k}</span>
      <span className={"font-mono " + (strong ? "text-[17px] font-medium" : "text-[13px]") + (accent ? " text-teal" : "")}>{v}</span>
    </div>
  );
}

function ExampleDocket() {
  const t = importTaxes(EXAMPLE_CIF, "upto1500");
  return (
    <div className="bg-bone p-6 shadow-float sm:p-7">
      <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs tracking-[0.16em] text-oxide">PRICE DOCKET · WORKED EXAMPLE</p>
          <p className="mt-1.5 font-display text-xl font-semibold tracking-tight">Imported car, up to 1,500 cc</p>
        </div>
        <span className="-rotate-6 border-2 border-teal px-2 py-1 text-xs leading-tight tracking-[0.12em] text-teal">KRA<br />FORMULA</span>
      </div>
      <div className="mt-2">
        <Row k="Customs value (CIF)" v={kes(t.cif)} />
        <Row k="Import duty · 25%" v={kes(Math.round(t.duty))} />
        <Row k="Excise duty · 20%" v={kes(Math.round(t.excise))} />
        <Row k="VAT · 16%" v={kes(Math.round(t.vat))} />
        <Row k="IDF · 3.5% and RDL · 2%" v={kes(Math.round(t.idf + t.rdl))} />
        <Row k="Total landed cost" v={kes(Math.round(t.landed))} strong />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        An illustration with a customs value of {kes(EXAMPLE_CIF)}. KRA sets the real value from its CRSP list, so use the calculator for your own car.
      </p>
      <Link to="/shipping#duty-calculator" className="mt-4 flex items-center justify-center gap-2 rounded-xs bg-oxide py-3 text-sm font-medium text-bone hover:bg-oxide-deep">
        Work out your own <ArrowRight size={15} strokeWidth={1.5} />
      </Link>
    </div>
  );
}

function CarDocket({ v }: { v: Vehicle }) {
  const deal = isDealActive(v);
  const price = effectivePrice(v);
  const lender = LENDERS[0];
  return (
    <div className="bg-bone p-6 shadow-float sm:p-7">
      <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs tracking-[0.16em] text-oxide">PRICE DOCKET · STOCK {v.id}</p>
          <p className="mt-1.5 font-display text-xl font-semibold tracking-tight">
            {v.year} {v.make} {v.model}
          </p>
          <p className="mt-1 text-xs text-muted">
            {(v.mileage / 1000).toFixed(0)}k km · {v.fuel} · {v.gearbox}
          </p>
        </div>
        <span className="-rotate-6 border-2 border-teal px-2 py-1 text-xs leading-tight tracking-[0.12em] text-teal">
          {v.status.toUpperCase().split(" ").map((w, i) => <span key={i} className="block">{w}</span>)}
        </span>
      </div>
      <div className="mt-2">
        <Row k={v.origin === "Locally used" || v.origin === "Brand new" ? "Sourced in" : "Imported from"} v={v.origin === "Locally used" ? "Kenya" : v.origin === "Brand new" ? "Kenya" : v.origin} />
        <Row k="List price" v={kes(v.price)} />
        {deal ? <Row k={`Hot deal · −${dealPercent(v)}%`} v={"−" + kes(dealSaving(v))} accent /> : null}
        <Row k="You pay" v={kes(price)} strong />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        About {kes(monthly(price, lender.deposit, 48, lender.rate))} a month over 48 months with {lender.deposit}% deposit. Indicative: each lender sets its own terms.
      </p>
      <Link to={"/vehicles/" + v.slug} className="mt-4 flex items-center justify-center gap-2 rounded-xs bg-oxide py-3 text-sm font-medium text-bone hover:bg-oxide-deep">
        View this car <ArrowRight size={15} strokeWidth={1.5} />
      </Link>
    </div>
  );
}

export default function Hero() {
  const { vehicles } = useStock();
  const slides = useMemo<Slide[]>(() => {
    const deals = vehicles.filter((v) => isDealActive(v)).sort((a, b) => dealPercent(b) - dealPercent(a));
    const newest = [...vehicles].filter((v) => v.status !== "Reserved").slice(0, 4);
    const carA = deals[0] ?? newest[0];
    const carB = newest.find((v) => v.slug !== carA?.slug);
    const stock = vehicles.length ? `${vehicles.length} ${vehicles.length === 1 ? "car" : "cars"} in stock now.` : "Japan, Dubai and South Africa.";
    return [
      {
        key: "price",
        image: HERO_PORT,
        imageAlt: "A shipping port with cranes and container ships",
        kicker: "THE PRICE DOCKET",
        a: "See every shilling",
        b: "before you sign.",
        copy: `Duty, VAT and levies are laid out line by line before you commit. ${stock}`,
        cta: { label: "Browse stock", to: "/vehicles" },
      },
      {
        key: "deal",
        image: HERO_CITY,
        imageAlt: "Rows of cars parked in a large lot",
        kicker: deals.length ? "HOT DEALS" : "ON THE FLOOR NOW",
        a: deals.length ? "Marked down," : "Fresh arrivals,",
        b: deals.length ? "not marked up." : "ready to view.",
        copy: deals.length
          ? `${deals.length} ${deals.length === 1 ? "car is" : "cars are"} priced below list, up to ${dealPercent(deals[0])}% off. Each deal ends on its date.`
          : "Browse the newest listings and book a test drive at the showroom nearest you.",
        cta: deals.length ? { label: "See hot deals", to: "/vehicles?deals=1" } : { label: "Browse stock", to: "/vehicles" },
        car: carA,
      },
      {
        key: "ship",
        image: HERO_ROAD,
        imageAlt: "A vehicle on a dusty road in Kenya at sunset",
        kicker: "FROM PORT TO YOUR DOOR",
        a: "Follow your import",
        b: "across the ocean.",
        copy: "Every imported car gets a shipment ID, so you can see the vessel and the stage it has reached.",
        cta: { label: "Track a shipment", to: "/shipping" },
        car: carB,
      },
    ];
  }, [vehicles]);

  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  const cur = i % n;
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % n), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [i, paused, n]);

  const s = slides[cur];

  return (
    <section
      className="relative overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((sl, idx) => (
        <img
          key={sl.key}
          src={sl.image}
          alt={idx === cur ? sl.imageAlt : ""}
          aria-hidden={idx !== cur}
          className={"absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 " + (idx === cur ? "opacity-100" : "opacity-0")}
        />
      ))}
      <div className="absolute inset-0 bg-linear-to-r from-ink/90 via-ink/65 to-ink/20" aria-hidden="true" />
      <div className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-transparent" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-[1320px] items-center gap-10 px-5 py-12 md:px-10 md:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div aria-live="polite">
          <p className="text-xs tracking-[0.2em] text-gold-bright">{s.kicker}</p>
          <h1 className="mt-4 font-display text-[2.6rem] leading-[1.02] font-semibold tracking-tight text-bone md:text-[4rem]">
            {s.a}
            <br />
            <em className="font-normal text-gold-bright">{s.b}</em>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-paper md:text-[17px]">{s.copy}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to={s.cta.to} className="flex items-center gap-2 rounded-xs bg-oxide px-6 py-3.5 text-sm font-medium text-bone hover:bg-oxide-deep">
              {s.cta.label} <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
            <Link to="/shipping" className="rounded-xs border border-bone/50 px-6 py-3.5 text-sm font-medium text-bone hover:bg-bone/10">
              Order an import
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-3">
            <button onClick={() => setI((cur + n - 1) % n)} aria-label="Previous slide" className="flex h-9 w-9 items-center justify-center rounded-xs border border-bone/40 text-bone hover:bg-bone/10">
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>
            <button onClick={() => setI((cur + 1) % n)} aria-label="Next slide" className="flex h-9 w-9 items-center justify-center rounded-xs border border-bone/40 text-bone hover:bg-bone/10">
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
            <div className="ml-2 flex items-center gap-2">
              {slides.map((sl, idx) => (
                <button
                  key={sl.key}
                  aria-label={`Show slide ${idx + 1} of ${n}`}
                  aria-current={idx === cur}
                  onClick={() => setI(idx)}
                  className={"h-1.5 rounded-full transition-all " + (idx === cur ? "w-10 bg-gold-bright" : "w-5 bg-bone/40 hover:bg-bone/70")}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="w-full max-w-[440px] justify-self-start lg:justify-self-end">
          {s.car ? <CarDocket v={s.car} /> : <ExampleDocket />}
        </div>
      </div>
    </section>
  );
}