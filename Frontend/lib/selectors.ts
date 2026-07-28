import type { Idea, IdeaStatus, Project, ProjectStatus, User } from "./types";
import { IDEA_LIFECYCLE_ORDER } from "./types";

export function countByStatus<T extends { status: S }, S extends string>(items: T[], statuses: S[]) {
  const map = new Map<S, number>();
  statuses.forEach((s) => map.set(s, 0));
  items.forEach((i) => map.set(i.status, (map.get(i.status) ?? 0) + 1));
  return map;
}

export function ideaLifecycleCounts(ideas: Idea[]) {
  return countByStatus(ideas, IDEA_LIFECYCLE_ORDER as IdeaStatus[]);
}

export function decisionQueueIdeas(ideas: Idea[]) {
  return ideas.filter((i) => i.status === "PENDING_DECISION");
}

export function approvalRate(ideas: Idea[]) {
  const decided = ideas.filter((i) =>
    ["APPROVED", "RETURNED_FOR_REVIEW", "DEFERRED", "NOT_PURSUED"].includes(i.status)
  );
  if (decided.length === 0) return 0;
  const approved = decided.filter((i) => i.status === "APPROVED").length;
  return Math.round((approved / decided.length) * 100);
}

export function projectStats(projects: Project[]) {
  const active = projects.filter((p) =>
    ["PROJECT_CREATED", "PLANNING", "ASSIGN_STAKEHOLDERS", "DEFINE_REQUIREMENTS", "DEFINE_TIMELINE", "IN_PROGRESS"].includes(
      p.status
    )
  ).length;
  const onHold = projects.filter((p) => ["ON_HOLD", "BLOCKED"].includes(p.status)).length;
  const completed = projects.filter((p) => ["COMPLETED", "CLOSED", "ARCHIVED"].includes(p.status)).length;
  return { active, onHold, completed, total: projects.length };
}

export function innovatorParticipation(users: User[]) {
  const innovators = users.filter((u) => u.role === "INTERNAL_INNOVATOR" || u.role === "EXTERNAL_INNOVATOR");
  const contributing = innovators.filter((u) => (u.ideasSubmitted ?? 0) > 0);
  if (innovators.length === 0) return 0;
  return Math.round((contributing.length / innovators.length) * 100);
}

export function sortByDateDesc<T>(items: T[], key: (item: T) => string) {
  return [...items].sort((a, b) => new Date(key(b)).getTime() - new Date(key(a)).getTime());
}

export const PROJECT_ACTIVE_STATUSES: ProjectStatus[] = [
  "PROJECT_CREATED",
  "PLANNING",
  "ASSIGN_STAKEHOLDERS",
  "DEFINE_REQUIREMENTS",
  "DEFINE_TIMELINE",
  "IN_PROGRESS",
];
