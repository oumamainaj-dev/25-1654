import { useEffect, useState } from "react";
import { subscribeMilestones, subscribeTeam, type Milestone, type TeamMember } from "../services/about.service";

export function useTeam() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  useEffect(() => subscribeTeam(setTeam), []);
  return team;
}

export function useMilestones() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  useEffect(() => subscribeMilestones(setMilestones), []);
  return milestones;
}