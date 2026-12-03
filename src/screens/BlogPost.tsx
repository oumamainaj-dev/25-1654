import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { Chip, Photo, Section } from "../components/ui";
import { usePosts } from "../hooks/useDashboardData";
import { PHOTO } from "../data/vehicles";

export default function BlogPost() {
  const { slug } = useParams();
  const { posts, loading } = usePosts();
  const post = posts.find((p) => p.slug === slug && p.status === "Published");

  return (
    <SiteLayout>
      <Section className="pt-14">
        <Link to="/blog" className="inline-flex items-center gap-2 font-mono text-[11px] text-muted hover:text-ink"><ArrowLeft className="h-3.5 w-3.5" /> All stories</Link>
        {!post ? (
          <div className="mt-10 rounded-card border border-border bg-card p-10 text-center">
            <p className="font-display text-2xl font-semibold">{loading ? "Loading…" : "Story not found"}</p>
            {!loading ? <p className="mt-2 text-sm text-muted">It may have been unpublished or the link is out of date.</p> : null}
          </div>
        ) : (
          <article className="mx-auto mt-8 max-w-[760px]">
            <Chip tint={post.tint} text={post.text}>{post.category}</Chip>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight text-ink">{post.title}</h1>
            <p className="mt-3 font-mono text-[11px] text-muted">{post.date} · {post.read} read · {post.author}</p>
            <Photo id={post.photo || PHOTO.showroom} w={1400} h={800} alt={post.title} className="mt-8 aspect-[7/4] rounded-card" />
            <p className="mt-8 text-lg leading-relaxed text-ink-soft">{post.excerpt}</p>
            {(post.body ?? "").split(/\n{2,}/).filter(Boolean).map((para, i) => (
              <p key={i} className="mt-5 text-[15px] leading-relaxed text-ink-soft">{para}</p>
            ))}
          </article>
        )}
      </Section>
    </SiteLayout>
  );
}