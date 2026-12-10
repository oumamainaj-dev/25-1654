import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Info, Mail, Phone, MapPin } from "lucide-react";
import SiteLayout, { PageHero } from "./SiteLayout";
import { Section, Chip } from "./ui";
import { BRAND } from "../data/site";

export type Clause = {
  id: string;
  n: string;
  title: string;
  plain?: string;
  tone?: "flame" | "sky" | "acacia" | "gold" | "plum" | "clay";
  body: ReactNode;
};

const TONE: Record<string, { tint: string; text: string }> = {
  flame: { tint: "bg-flame-soft", text: "text-flame" },
  sky: { tint: "bg-sky-soft", text: "text-sky" },
  acacia: { tint: "bg-acacia-soft", text: "text-acacia" },
  gold: { tint: "bg-gold-soft", text: "text-gold" },
  plum: { tint: "bg-plum-soft", text: "text-plum" },
  clay: { tint: "bg-clay-soft", text: "text-clay" },
};

/** Defined term — rendered in mono so definitions read as definitions. */
export function T({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[0.92em] text-ink">{children}</span>;
}

export function LegalTable({
  head,
  rows,
}: {
  head: string[];
  rows: (string | ReactNode)[][];
}) {
  return (
    <div className="mt-4 overflow-x-auto rounded-sm border border-border">
      <table className="w-full min-w-[520px] text-left">
        <thead className="border-b border-border bg-paper-deep">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border-soft last:border-0 align-top">
              {r.map((c, j) => (
                <td key={j} className={"px-4 py-3 text-[13px] leading-relaxed " + (j === 0 ? "text-ink" : "text-muted")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-muted">
          <span className="mt-2 h-1 w-1 shrink-0 rounded-pill bg-faint" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export default function LegalPage({
  eyebrow,
  title,
  lead,
  updated,
  emblem,
  clauses,
  officer,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  updated: string;
  emblem: ReactNode;
  clauses: Clause[];
  officer: { role: string; name: string; email: string };
}) {
  return (
    <SiteLayout>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        lead={lead}
        chips={[
          { label: "Last updated " + updated, tint: "bg-card", text: "text-ink" },
          { label: "Governing law: Kenya", tint: "bg-acacia-soft", text: "text-acacia" },
          { label: clauses.length + " clauses", tint: "bg-sky-soft", text: "text-sky" },
        ]}
        right={emblem}
      />

      <Section className="pt-12">
        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          {/* Clause index */}
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Clause index</p>
            <nav className="mt-3 max-h-[70vh] space-y-0.5 overflow-y-auto pr-1">
              {clauses.map((c) => (
                <a
                  key={c.id}
                  href={"#" + c.id}
                  className="flex gap-2.5 rounded-sm px-2.5 py-2 text-[12.5px] leading-snug text-ink-soft hover:bg-paper-deep"
                >
                  <span className="font-mono text-[10px] text-faint">{c.n}</span>
                  {c.title}
                </a>
              ))}
            </nav>
            <div className="mt-6 rounded-sm border border-border bg-card p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Need a signed copy?</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Ask at the Westlands front desk and we'll print and stamp the version current on your
                purchase date.
              </p>
            </div>
          </aside>

          {/* Clauses */}
          <div className="space-y-5">
            {clauses.map((c) => {
              const tone = TONE[c.tone ?? "sky"];
              return (
                <article
                  key={c.id}
                  id={c.id}
                  className="scroll-mt-32 rounded-sm border border-border bg-card p-6 md:p-7"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-flame">{c.n}</span>
                    <h2 className="font-display text-xl leading-tight font-semibold tracking-tight text-ink">
                      {c.title}
                    </h2>
                  </div>

                  {c.plain ? (
                    <div className={"mt-4 flex gap-3 rounded-sm px-4 py-3 " + tone.tint}>
                      <Info strokeWidth={1.75} className={"mt-0.5 h-4 w-4 shrink-0 " + tone.text} />
                      <p className={"text-[13px] leading-relaxed " + tone.text}>
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em]">In plain English · </span>
                        {c.plain}
                      </p>
                    </div>
                  ) : null}

                  <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-muted">{c.body}</div>
                </article>
              );
            })}

            {/* Contact block */}
            <div className="rounded-sm border border-ink bg-ink p-7 text-paper">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-flame">{officer.role}</p>
              <p className="mt-3 font-display text-xl font-semibold tracking-tight text-white">{officer.name}</p>
              <div className="mt-4 grid gap-2 font-mono text-[11px] text-paper-deep sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <Mail strokeWidth={1.5} className="h-3.5 w-3.5 text-acacia" /> {officer.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone strokeWidth={1.5} className="h-3.5 w-3.5 text-gold-bright" /> {BRAND.phone}
                </p>
                <p className="flex items-start gap-2 sm:col-span-2">
                  <MapPin strokeWidth={1.5} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky" /> {BRAND.address}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink-soft pt-4">
                <Chip tint="bg-ink-soft/40" text="text-paper-deep">{BRAND.reg}</Chip>
                <Chip tint="bg-ink-soft/40" text="text-paper-deep">KRA PIN: {BRAND.pin}</Chip>
                <Chip tint="bg-ink-soft/40" text="text-paper-deep">ODPC registration: {BRAND.odpc}</Chip>
              </div>
              <p className="mt-5 font-mono text-[11px] text-faint">
                Written complaints are acknowledged within 3 working days and resolved or escalated within 21.
                See also our{" "}
                <Link to="/faq" className="text-flame-soft underline">
                  FAQ
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </Section>
    </SiteLayout>
  );
}