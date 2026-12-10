import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2, Download } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Chip, Field, inputCls, selectCls } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../hooks/useDashboardData";
import { createPost, deletePost, setPostStatus, subscribeSubscribers, updatePost, type Post, type Subscriber } from "../../services/content.service";
import { uploadSiteImage } from "../../services/storage.service";
import { logAudit } from "../../services/audit.service";
import { CATEGORY_STYLE, POST_CATEGORIES, slugify } from "../../data/blog";
import { downloadText, toCsv } from "../../lib/clipboard";
import { confirmAction } from "../../lib/confirm";

const EMPTY = { title: "", excerpt: "", category: "Ownership", body: "", read: "5 min", photo: "" };

export default function Content() {
  const { staff } = useAuth();
  const { posts } = usePosts();
  const [subs, setSubs] = useState<Subscriber[]>([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => subscribeSubscribers(setSubs), []);

  function startNew() { setEditId(null); setForm(EMPTY); setOpen(true); setMsg(""); }
  function startEdit(p: Post) {
    setEditId(p.id);
    setForm({ title: p.title, excerpt: p.excerpt, category: p.category, body: p.body ?? "", read: p.read, photo: p.photo });
    setOpen(true);
    setMsg("");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try { const url = await uploadSiteImage("blog", f); setForm((x) => ({ ...x, photo: url })); setMsg("Cover image uploaded."); }
    catch { setMsg("Image upload failed. Check Storage is enabled and rules are published."); }
    finally { setBusy(false); }
  }

  async function save(status: Post["status"]) {
    if (!form.title.trim() || !form.excerpt.trim()) { setMsg("A title and excerpt are required."); return; }
    setBusy(true);
    setMsg("");
    try {
      const style = CATEGORY_STYLE[form.category] ?? CATEGORY_STYLE.News;
      if (editId) {
        await updatePost(editId, { title: form.title.trim(), excerpt: form.excerpt.trim(), category: form.category, body: form.body, read: form.read, photo: form.photo, tint: style.tint, text: style.text, status });
        logAudit(`Edited post “${form.title.trim()}”`);
      } else {
        const slug = slugify(form.title) || "post-" + Date.now();
        await createPost({
          slug, title: form.title.trim(), excerpt: form.excerpt.trim(), category: form.category, tag: form.category,
          date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
          read: form.read, photo: form.photo, tint: style.tint, text: style.text, status, author: staff?.name ?? "Tesco Auto", body: form.body,
        });
        logAudit(`Created post “${form.title.trim()}” (${status})`);
      }
      setOpen(false);
      setEditId(null);
      setForm(EMPTY);
    } catch { setMsg("Could not save the post."); }
    finally { setBusy(false); }
  }

  return (
    <DashLayout mode="admin" title="Content management" lead="Publish stories to the Journal and see who has subscribed." actions={<Button onClick={startNew}><Plus className="h-4 w-4" />New post</Button>}>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      {open ? (
        <DashCard title={editId ? "Edit post" : "New post"} className="mb-6">
          <div className="grid gap-3 p-5 md:grid-cols-3">
            <Field label="Title" className="md:col-span-2"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></Field>
            <Field label="Category"><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={selectCls}>{POST_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Excerpt" className="md:col-span-3"><input value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className={inputCls} /></Field>
            <Field label="Article text (blank line between paragraphs)" className="md:col-span-3"><textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className={inputCls + " h-48 py-3"} /></Field>
            <Field label="Reading time"><input value={form.read} onChange={(e) => setForm({ ...form, read: e.target.value })} className={inputCls} /></Field>
            <div className="flex items-end gap-3 md:col-span-2">
              <Button variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>{form.photo ? "Replace cover image" : "Upload cover image"}</Button>
              {form.photo ? <span className="truncate font-mono text-[10px] text-acacia">Cover set</span> : <span className="font-mono text-[10px] text-muted">Optional — a default photo is used otherwise</span>}
            </div>
            {msg ? <p className="font-mono text-[11px] text-flame md:col-span-3">{msg}</p> : null}
            <div className="flex flex-wrap gap-2 md:col-span-3">
              <Button disabled={busy} onClick={() => save("Published")}>Publish</Button>
              <Button variant="soft" disabled={busy} onClick={() => save("Draft")}>Save as draft</Button>
              <Button variant="outline" onClick={() => { setOpen(false); setEditId(null); }}>Cancel</Button>
            </div>
          </div>
        </DashCard>
      ) : null}

      <DashCard title="Blog & news">
        {posts.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="border-b border-border font-mono text-[10px] uppercase text-muted"><tr><th className="px-5 py-3">Post</th><th>Category</th><th>Author</th><th>Date</th><th>Status</th><th /></tr></thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id} className="border-b border-border-soft hover:bg-paper-deep">
                    <td className="px-5 py-3 font-medium">{p.title}</td>
                    <td>{p.category}</td>
                    <td>{p.author}</td>
                    <td className="font-mono text-[10px]">{p.date}</td>
                    <td><Chip tint={p.status === "Published" ? "bg-acacia-soft" : "bg-gold-soft"} text={p.status === "Published" ? "text-acacia" : "text-gold"}>{p.status}</Chip></td>
                    <td>
                      <div className="flex gap-3 pr-4">
                        <button title="Edit" aria-label="Edit post" onClick={() => startEdit(p)}><Pencil className="h-4 w-4" /></button>
                        <button title={p.status === "Published" ? "Unpublish" : "Publish"} aria-label="Toggle published" onClick={() => setPostStatus(p.id, p.status === "Published" ? "Draft" : "Published")}>{p.status === "Published" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                        <button title="Delete" aria-label="Delete post" className="text-flame" onClick={async () => { if (await confirmAction(`Delete “${p.title}”?`, { confirmLabel: "Delete" })) { deletePost(p.id); logAudit(`Deleted post “${p.title}”`); } }}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="p-8 text-center text-sm text-muted">No posts of your own yet. The Journal currently shows the design’s sample stories (without full articles) — publish a post and it appears first, with its own page.</div>}
      </DashCard>

      <DashCard title={`Newsletter subscribers · ${subs.length}`} className="mt-6" action={subs.length ? <Button size="sm" variant="outline" onClick={() => downloadText("subscribers.csv", toCsv([["Email"], ...subs.map((s) => [s.email])]))}><Download className="h-3.5 w-3.5" />Export CSV</Button> : undefined}>
        {subs.length ? (
          <div className="flex flex-wrap gap-2 p-5">{subs.slice(0, 60).map((s) => <Chip key={s.email}>{s.email}</Chip>)}</div>
        ) : <div className="p-6 text-sm text-muted">No sign-ups yet. The form is on the Journal page.</div>}
      </DashCard>
    </DashLayout>
  );
}