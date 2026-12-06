import { useMemo, useState } from "react";
import { ArrowRight, Bell, MessageCircle, Search } from "lucide-react";
import SiteLayout, { PageHero } from "../components/SiteLayout";
import { Button, Card, Chip, Field, Photo, Section, SectionHead, inputCls } from "../components/ui";
import { BRAND } from "../data/site";
import { usePosts } from "../hooks/useDashboardData";
import { subscribeNewsletter } from "../services/content.service";

const CATS = ["All", "Ownership", "Import", "Reviews", "Car care", "News"];

export default function Blog() {
  const [cat, setCat] = useState("All");
  const [tag, setTag] = useState("");
  const [email, setEmail] = useState("");
  const [subState, setSubState] = useState<"idle" | "ok" | "err">("idle");
  const { posts: live, loading } = usePosts();

  // Only real, published stories (written in Admin → Content) are shown — each one opens its own page.
  const all = useMemo(() => live.filter((p) => p.status === "Published"), [live]);
  const tags = useMemo(() => Array.from(new Set(all.map((p) => p.tag).filter(Boolean))).sort(), [all]);
  const posts = useMemo(() => all.filter((p) => (cat === "All" || p.category === cat) && (!tag || p.tag === tag)), [all, cat, tag]);
  const lead = posts[0];

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Tesco Auto Journal"
        title={<>Useful things to know before you own.</>}
        lead="Kenyan roads, import arithmetic, honest reviews and the small maintenance habits that save money."
        chips={[{ label: "Guides", tint: "bg-acacia-soft", text: "text-acacia" }, { label: "Reviews", tint: "bg-clay-soft", text: "text-clay" }]}
        right={
          <div className="rounded-card bg-ink p-6 text-paper">
            <Search className="h-6 w-6 text-gold-bright" />
            <p className="mt-8 font-display text-2xl font-semibold text-white">No jargon. Just useful.</p>
            <p className="mt-2 text-sm leading-relaxed text-paper-deep">Written by the people who inspect, clear and service the cars.</p>
          </div>
        }
      />

      <Section className="pt-14">
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} className={"rounded-pill border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors " + (cat === c ? "border-ink bg-ink text-paper" : "border-border bg-card text-muted hover:bg-paper-deep")}>{c}</button>
          ))}
        </div>
      </Section>

      {lead ? (
        <Section className="pt-8">
          <Card className="grid overflow-hidden lg:grid-cols-[1.1fr_1fr]">
            <Photo id={lead.photo} w={1100} h={700} alt={lead.title} className="aspect-[3/2] lg:aspect-auto" />
            <div className="flex flex-col justify-center p-7">
              <Chip tint={lead.tint} text={lead.text}>{lead.category}</Chip>
              <p className="mt-5 font-mono text-[11px] text-muted">{lead.date} · {lead.read} read</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">{lead.title}</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">{lead.excerpt}</p>
              <Button to={"/blog/" + lead.slug} size="sm" className="mt-6 w-fit">Read more <ArrowRight className="h-4 w-4" /></Button>
            </div>
          </Card>
        </Section>
      ) : (
        <Section className="pt-8">
          <Card className="p-8 text-center">
            <p className="font-display text-xl font-semibold">{loading ? "Loading stories…" : all.length ? "No stories match these filters." : "No stories published yet."}</p>
            {!loading && !all.length ? <p className="mt-2 text-sm text-muted">New guides and reviews will appear here as soon as they are published.</p> : null}
            {!loading && all.length ? <Button variant="outline" size="sm" className="mt-4" onClick={() => { setCat("All"); setTag(""); }}>Clear filters</Button> : null}
          </Card>
        </Section>
      )}

      {posts.length > 1 ? (
        <Section className="pt-14">
          <SectionHead eyebrow={(cat === "All" ? "All" : cat) + " stories"} title="The latest from the road." />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(1).map((p) => (
              <Card key={p.id} className="overflow-hidden">
                <Photo id={p.photo} w={700} h={500} alt={p.title} className="aspect-[7/5]" />
                <div className="p-5">
                  <Chip tint={p.tint} text={p.text}>{p.category}</Chip>
                  <p className="mt-4 font-mono text-[10px] text-muted">{p.date} · {p.read}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold leading-tight text-ink">{p.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{p.excerpt}</p>
                  <Button to={"/blog/" + p.slug} variant="outline" size="sm" className="mt-5">Read more <ArrowRight className="h-3.5 w-3.5" /></Button>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      <Section className="pt-14">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          {tags.length ? (
            <Card className="p-6">
              <SectionHead eyebrow="Browse by tag" title="Follow your curiosity." />
              <div className="mt-5 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <button key={t} type="button" onClick={() => setTag(tag === t ? "" : t)} aria-pressed={tag === t} className={"rounded-pill border px-3 py-1.5 font-mono text-[10px] tracking-tight " + (tag === t ? "border-ink bg-ink text-paper" : "border-border bg-paper-deep text-ink-soft hover:border-ink")}>#{t}</button>
                ))}
              </div>
            </Card>
          ) : (
            <Card className="p-6">
              <SectionHead eyebrow="Browse by tag" title="Follow your curiosity." />
              <p className="mt-4 text-sm text-muted">Tags appear here as stories are published.</p>
            </Card>
          )}
          <Card className="bg-flame p-6 text-white">
            <Bell className="h-6 w-6" />
            <p className="mt-6 font-display text-2xl font-semibold">Join our mailing list.</p>
            <p className="mt-2 text-sm text-flame-soft">Leave your email and we will send new arrivals and short guides when we publish them. To stop, email {BRAND.email} and we will remove you.</p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try { await subscribeNewsletter(email); setSubState("ok"); setEmail(""); } catch { setSubState("err"); }
              }}
              className="mt-5 flex flex-col gap-3 sm:flex-row"
            >
              <Field label="Email"><input aria-label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls + " bg-card"} placeholder="you@example.com" /></Field>
              <Button type="submit" variant="ink" className="sm:mt-5"><MessageCircle className="h-4 w-4" /> Subscribe</Button>
            </form>
            {subState === "ok" ? <p className="mt-3 text-sm text-white">Thanks — you are on the list.</p> : subState === "err" ? <p className="mt-3 text-sm text-white">Could not subscribe. Please try again.</p> : null}
          </Card>
        </div>
      </Section>
    </SiteLayout>
  );
}