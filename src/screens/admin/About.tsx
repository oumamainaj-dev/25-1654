import { useRef, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import DashLayout, { DashCard } from "../../components/DashLayout";
import { Button, Field, inputCls } from "../../components/ui";
import { useMilestones, useTeam } from "../../hooks/useAbout";
import { deleteMilestone, deleteTeamMember, saveMilestone, saveTeamMember } from "../../services/about.service";
import { uploadSiteImage } from "../../services/storage.service";
import { logAudit } from "../../services/audit.service";
import { confirmAction } from "../../lib/confirm";

const EMPTY_PERSON = { id: "", name: "", role: "", note: "", photo: "", sortOrder: 1 };
const EMPTY_MILESTONE = { id: "", year: "", text: "" };

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

export default function AdminAbout() {
  const team = useTeam();
  const milestones = useMilestones();
  const [person, setPerson] = useState(EMPTY_PERSON);
  const [milestone, setMilestone] = useState(EMPTY_MILESTONE);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(true);
    setMsg("");
    try {
      await fn();
      setMsg(label);
    } catch (err) {
      setMsg("Could not save: " + (err instanceof Error ? err.message : "unknown error") + ". Only Owner and Manager accounts can edit this page.");
    } finally {
      setBusy(false);
    }
  }

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMsg("Please choose an image file (JPG, PNG or WebP)."); return; }
    await run("Photo uploaded. Press Save to keep it.", async () => {
      const url = await uploadSiteImage("team", file);
      setPerson((p) => ({ ...p, photo: url }));
    });
  }

  async function savePerson() {
    if (!person.name.trim() || !person.role.trim()) return;
    await run(person.id ? "Team member updated." : "Team member added.", async () => {
      await saveTeamMember({
        ...(person.id ? { id: person.id } : {}),
        name: person.name.trim(),
        role: person.role.trim(),
        note: person.note.trim(),
        photo: person.photo,
        sortOrder: Number(person.sortOrder) || 1,
      });
      logAudit((person.id ? "Updated team member: " : "Added team member: ") + person.name.trim());
      setPerson(EMPTY_PERSON);
    });
  }

  async function saveMile() {
    if (!milestone.year.trim() || !milestone.text.trim()) return;
    await run(milestone.id ? "Milestone updated." : "Milestone added.", async () => {
      await saveMilestone({
        ...(milestone.id ? { id: milestone.id } : {}),
        year: milestone.year.trim(),
        text: milestone.text.trim(),
      });
      logAudit((milestone.id ? "Updated milestone: " : "Added milestone: ") + milestone.year.trim());
      setMilestone(EMPTY_MILESTONE);
    });
  }

  return (
    <DashLayout
      mode="admin"
      title="About page"
      lead="The team and milestones shown on the public About page. Leave a list empty and that section stays hidden."
    >
      {msg ? <p className="mb-4 rounded-md bg-paper-deep px-4 py-3 text-xs text-ink-soft">{msg}</p> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <DashCard title={`Team (${team.length})`}>
          <div className="space-y-3 p-5">
            {team.length === 0 ? <p className="text-sm text-muted">No team members yet. The About page hides the team section until you add one.</p> : null}
            {team.map((t) => (
              <div key={t.id} className="flex items-center gap-3 rounded-md border border-border-soft p-3">
                {t.photo ? (
                  <img src={t.photo} alt={t.name} className="h-11 w-11 shrink-0 rounded-pill object-cover" />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-paper-deep font-display text-sm font-semibold text-flame">{initials(t.name)}</span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{t.name}</p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.1em] text-muted">{t.role} · order {t.sortOrder}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setPerson({ ...t })}><Pencil className="h-3.5 w-3.5" /></Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    if (!(await confirmAction(`Remove ${t.name} from the About page?`, { confirmLabel: "Remove" }))) return;
                    run("Team member removed.", async () => { await deleteTeamMember(t.id); logAudit("Removed team member: " + t.name); });
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}

            <div className="mt-4 grid gap-3 border-t border-border-soft pt-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{person.id ? "Edit team member" : "Add team member"}</p>
              <Field label="Name"><input className={inputCls} maxLength={100} value={person.name} onChange={(e) => setPerson({ ...person, name: e.target.value })} /></Field>
              <Field label="Role"><input className={inputCls} maxLength={100} placeholder="e.g. Sales Manager" value={person.role} onChange={(e) => setPerson({ ...person, role: e.target.value })} /></Field>
              <Field label="Short note (optional)"><input className={inputCls} maxLength={300} placeholder="One line about what they do" value={person.note} onChange={(e) => setPerson({ ...person, note: e.target.value })} /></Field>
              <Field label="Order on the page (1 = first)"><input type="number" min={1} className={inputCls} value={person.sortOrder} onChange={(e) => setPerson({ ...person, sortOrder: Number(e.target.value) })} /></Field>
              <div className="flex flex-wrap items-center gap-3">
                {person.photo ? <img src={person.photo} alt="" className="h-11 w-11 rounded-pill object-cover" /> : null}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
                <Button size="sm" variant="outline" disabled={busy} onClick={() => fileRef.current?.click()}><Upload className="h-3.5 w-3.5" /> {person.photo ? "Change photo" : "Upload photo (optional)"}</Button>
                {person.photo ? <Button size="sm" variant="outline" onClick={() => setPerson({ ...person, photo: "" })}>Remove photo</Button> : null}
              </div>
              <div className="flex gap-2">
                <Button onClick={savePerson} disabled={busy || !person.name.trim() || !person.role.trim()}><Plus className="h-4 w-4" /> {person.id ? "Save changes" : "Add to About page"}</Button>
                {person.id ? <Button variant="outline" onClick={() => setPerson(EMPTY_PERSON)}><X className="h-4 w-4" /> Cancel</Button> : null}
              </div>
            </div>
          </div>
        </DashCard>

        <DashCard title={`Milestones (${milestones.length})`}>
          <div className="space-y-3 p-5">
            {milestones.length === 0 ? <p className="text-sm text-muted">No milestones yet. The About page hides this section until you add one.</p> : null}
            {milestones.map((m) => (
              <div key={m.id} className="flex items-start gap-3 rounded-md border border-border-soft p-3">
                <span className="w-16 shrink-0 font-display text-lg font-semibold text-flame">{m.year}</span>
                <p className="min-w-0 flex-1 text-sm text-ink-soft">{m.text}</p>
                <Button size="sm" variant="outline" onClick={() => setMilestone({ ...m })}><Pencil className="h-3.5 w-3.5" /></Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    if (!(await confirmAction(`Remove the ${m.year} milestone?`, { confirmLabel: "Remove" }))) return;
                    run("Milestone removed.", async () => { await deleteMilestone(m.id); logAudit("Removed milestone: " + m.year); });
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}

            <div className="mt-4 grid gap-3 border-t border-border-soft pt-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{milestone.id ? "Edit milestone" : "Add milestone"}</p>
              <Field label="Year or date"><input className={inputCls} maxLength={20} placeholder="e.g. 2026" value={milestone.year} onChange={(e) => setMilestone({ ...milestone, year: e.target.value })} /></Field>
              <Field label="What happened"><input className={inputCls} maxLength={500} value={milestone.text} onChange={(e) => setMilestone({ ...milestone, text: e.target.value })} /></Field>
              <div className="flex gap-2">
                <Button onClick={saveMile} disabled={busy || !milestone.year.trim() || !milestone.text.trim()}><Plus className="h-4 w-4" /> {milestone.id ? "Save changes" : "Add milestone"}</Button>
                {milestone.id ? <Button variant="outline" onClick={() => setMilestone(EMPTY_MILESTONE)}><X className="h-4 w-4" /> Cancel</Button> : null}
              </div>
            </div>
          </div>
        </DashCard>
      </div>
    </DashLayout>
  );
}