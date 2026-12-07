import { supabase, check } from "../lib/supabase";
import { live } from "../lib/live";

/** People shown on the public About page. Managed in the dealer panel (Owner / Manager). */
export type TeamMember = {
  id: string;
  name: string;
  role: string;
  note: string;
  photo: string; // public image URL, or "" for none
  sortOrder: number;
};
export type Milestone = { id: string; year: string; text: string };

export function subscribeTeam(cb: (t: TeamMember[]) => void) {
  return live(
    "team_members",
    async () =>
      check(
        await supabase.from("team_members").select("*").order("sortOrder", { ascending: true }).order("createdAt", { ascending: true }),
      ) as TeamMember[],
    cb,
  );
}
export async function saveTeamMember(m: Omit<TeamMember, "id"> & { id?: string }) {
  const { id, ...row } = m;
  if (id) check(await supabase.from("team_members").update(row).eq("id", id));
  else check(await supabase.from("team_members").insert(row));
}
export async function deleteTeamMember(id: string) {
  check(await supabase.from("team_members").delete().eq("id", id));
}

export function subscribeMilestones(cb: (m: Milestone[]) => void) {
  return live(
    "milestones",
    async () =>
      check(await supabase.from("milestones").select("*").order("year", { ascending: true }).order("createdAt", { ascending: true })) as Milestone[],
    cb,
  );
}
export async function saveMilestone(m: Omit<Milestone, "id"> & { id?: string }) {
  const { id, ...row } = m;
  if (id) check(await supabase.from("milestones").update(row).eq("id", id));
  else check(await supabase.from("milestones").insert(row));
}
export async function deleteMilestone(id: string) {
  check(await supabase.from("milestones").delete().eq("id", id));
}