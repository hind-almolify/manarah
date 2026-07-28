"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import * as seed from "./mock-data/seed";
import type {
  Idea,
  IdeaStatus,
  IdeaStatusHistory,
  User,
  IdeaCategory,
  StrategicGoal,
  Project,
  ProjectStatus,
  ProjectUpdate,
  ProjectRequirement,
  Notification,
  AuditLog,
  OrganizationSettings,
  Decision,
  DecisionType,
  Role,
} from "./types";

interface AppDataState {
  organization: typeof seed.organization;
  orgSettings: OrganizationSettings;
  currentUser: typeof seed.currentUser;
  users: User[];
  categories: IdeaCategory[];
  strategicGoals: StrategicGoal[];
  ideas: Idea[];
  ideaStatusHistory: IdeaStatusHistory[];
  evaluations: typeof seed.evaluations;
  recommendations: typeof seed.recommendations;
  decisions: Decision[];
  projects: Project[];
  projectMembers: typeof seed.projectMembers;
  projectRequirements: ProjectRequirement[];
  projectUpdates: ProjectUpdate[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  roles: Role[];
}

interface AppDataActions {
  addUser: (u: Omit<User, "id" | "organizationId" | "createdAt" | "status"> & { status?: User["status"] }) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  setUserStatus: (id: string, status: User["status"], reasonLabel: string) => void;

  addCategory: (c: Omit<IdeaCategory, "id" | "organizationId" | "createdAt" | "relatedIdeasCount">) => void;
  updateCategory: (id: string, patch: Partial<IdeaCategory>) => void;
  deleteCategory: (id: string) => void;

  addStrategicGoal: (g: Omit<StrategicGoal, "id" | "organizationId" | "createdAt" | "linkedIdeasCount">) => void;
  updateStrategicGoal: (id: string, patch: Partial<StrategicGoal>) => void;

  withdrawIdea: (id: string, reason: string) => void;

  makeDecision: (ideaId: string, decisionType: DecisionType, reason: string) => void;
  reopenIdea: (ideaId: string) => void;
  convertToProject: (
    ideaId: string,
    input: { name: string; description: string; ownerId: string; startDate: string; expectedCompletionDate: string }
  ) => string;

  updateProjectStatus: (projectId: string, status: ProjectStatus, note?: string) => void;
  addProjectRequirement: (projectId: string, title: string, description: string, dueDate?: string) => void;
  updateProjectRequirement: (id: string, patch: Partial<ProjectRequirement>) => void;
  addProjectUpdateNote: (projectId: string, content: string) => void;
  archiveProject: (projectId: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  updateOrgSettings: (patch: Partial<OrganizationSettings>) => void;

  logAction: (action: string, actionAr: string, entityType: string, entityId: string, prev?: string, next?: string) => void;
}

type AppDataContextValue = AppDataState & AppDataActions;

const AppDataContext = createContext<AppDataContextValue | null>(null);

let idCounter = 1000;
function nextId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(seed.users);
  const [categories, setCategories] = useState<IdeaCategory[]>(seed.categories);
  const [strategicGoals, setStrategicGoals] = useState<StrategicGoal[]>(seed.strategicGoals);
  const [ideas, setIdeas] = useState<Idea[]>(seed.ideas);
  const [ideaStatusHistory, setIdeaStatusHistory] = useState<IdeaStatusHistory[]>(seed.ideaStatusHistory);
  const [decisions, setDecisions] = useState<Decision[]>(seed.decisions);
  const [projects, setProjects] = useState<Project[]>(seed.projects);
  const [projectRequirements, setProjectRequirements] = useState<ProjectRequirement[]>(seed.projectRequirements);
  const [projectUpdates, setProjectUpdates] = useState<ProjectUpdate[]>(seed.projectUpdates);
  const [notifications, setNotifications] = useState<Notification[]>(seed.notifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(seed.auditLogs);
  const [orgSettings, setOrgSettings] = useState<OrganizationSettings>(seed.orgSettings);
  const [roles] = useState<Role[]>(seed.roles);

  const logAction = useCallback<AppDataActions["logAction"]>(
    (action, actionAr, entityType, entityId, prev, next) => {
      setAuditLogs((prevLogs) => [
        {
          id: nextId("log"),
          organizationId: seed.organization.id,
          timestamp: new Date().toISOString(),
          userId: seed.currentUser.id,
          userName: seed.currentUser.fullName,
          action,
          actionAr,
          entityType,
          entityId,
          previousState: prev,
          newState: next,
          ipAddress: "10.20.4.51",
          device: "Chrome · Windows",
        },
        ...prevLogs,
      ]);
    },
    []
  );

  const addUser = useCallback<AppDataActions["addUser"]>((u) => {
    const id = nextId("user");
    setUsers((prev) => [
      {
        id,
        organizationId: seed.organization.id,
        createdAt: new Date().toISOString(),
        status: u.status ?? "PENDING_ACTIVATION",
        ...u,
      },
      ...prev,
    ]);
    logAction("User Added", "إضافة مستخدم جديد", "User", id, undefined, "PENDING_ACTIVATION");
  }, [logAction]);

  const updateUser = useCallback<AppDataActions["updateUser"]>((id, patch) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
    logAction("User Updated", "تعديل حساب مستخدم", "User", id);
  }, [logAction]);

  const setUserStatus = useCallback<AppDataActions["setUserStatus"]>((id, status, reasonLabel) => {
    setUsers((prev) => {
      const u = prev.find((x) => x.id === id);
      if (u) logAction(reasonLabel, reasonLabel, "User", id, u.status, status);
      return prev.map((x) => (x.id === id ? { ...x, status } : x));
    });
  }, [logAction]);

  const addCategory = useCallback<AppDataActions["addCategory"]>((c) => {
    const id = nextId("cat");
    setCategories((prev) => [
      { id, organizationId: seed.organization.id, createdAt: new Date().toISOString(), relatedIdeasCount: 0, ...c },
      ...prev,
    ]);
    logAction("Category Added", "إضافة تصنيف جديد", "Category", id);
  }, [logAction]);

  const updateCategory = useCallback<AppDataActions["updateCategory"]>((id, patch) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    logAction("Category Updated", "تعديل تصنيف", "Category", id);
  }, [logAction]);

  const deleteCategory = useCallback<AppDataActions["deleteCategory"]>((id) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, status: "INACTIVE" } : c)));
    logAction("Category Deactivated", "إلغاء تفعيل تصنيف", "Category", id);
  }, [logAction]);

  const addStrategicGoal = useCallback<AppDataActions["addStrategicGoal"]>((g) => {
    const id = nextId("goal");
    setStrategicGoals((prev) => [
      { id, organizationId: seed.organization.id, createdAt: new Date().toISOString(), linkedIdeasCount: 0, ...g },
      ...prev,
    ]);
    logAction("Strategic Goal Added", "إضافة هدف استراتيجي", "StrategicGoal", id);
  }, [logAction]);

  const updateStrategicGoal = useCallback<AppDataActions["updateStrategicGoal"]>((id, patch) => {
    setStrategicGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
    logAction("Strategic Goal Updated", "تعديل هدف استراتيجي", "StrategicGoal", id);
  }, [logAction]);

  const pushHistory = useCallback((ideaId: string, from: IdeaStatus | null, to: IdeaStatus, note?: string) => {
    setIdeaStatusHistory((prev) => [
      ...prev,
      { id: nextId("hist"), ideaId, fromStatus: from, toStatus: to, changedAt: new Date().toISOString(), changedBy: seed.currentUser.id, note },
    ]);
  }, []);

  const withdrawIdea = useCallback<AppDataActions["withdrawIdea"]>((id, reason) => {
    setIdeas((prev) => {
      const idea = prev.find((i) => i.id === id);
      if (idea) pushHistory(id, idea.status, "WITHDRAWN", reason);
      return prev.map((i) => (i.id === id ? { ...i, status: "WITHDRAWN", withdrawalReason: reason, updatedAt: new Date().toISOString() } : i));
    });
    logAction("Idea Withdrawn", "سحب فكرة", "Idea", id);
  }, [logAction, pushHistory]);

  const makeDecision = useCallback<AppDataActions["makeDecision"]>((ideaId, decisionType, reason) => {
    const statusMap: Record<DecisionType, IdeaStatus> = {
      APPROVE: "APPROVED",
      RETURN_FOR_REVIEW: "RETURNED_FOR_REVIEW",
      DEFER: "DEFERRED",
      NOT_PURSUE: "NOT_PURSUED",
    };
    const newStatus = statusMap[decisionType];
    setIdeas((prev) => {
      const idea = prev.find((i) => i.id === ideaId);
      if (idea) pushHistory(ideaId, idea.status, newStatus);
      return prev.map((i) => (i.id === ideaId ? { ...i, status: newStatus, updatedAt: new Date().toISOString() } : i));
    });
    setDecisions((prev) => [
      { id: nextId("dec"), ideaId, decisionType, reason, decidedBy: seed.currentUser.id, decidedAt: new Date().toISOString() },
      ...prev,
    ]);
    logAction(
      decisionType === "APPROVE" ? "Idea Approved" : decisionType === "RETURN_FOR_REVIEW" ? "Idea Returned for Review" : decisionType === "DEFER" ? "Idea Deferred" : "Idea Not Pursued",
      decisionType === "APPROVE" ? "اعتماد فكرة" : decisionType === "RETURN_FOR_REVIEW" ? "إعادة فكرة للمراجعة" : decisionType === "DEFER" ? "تأجيل فكرة" : "قرار بعدم متابعة فكرة",
      "Idea",
      ideaId,
      "PENDING_DECISION",
      newStatus
    );
  }, [logAction, pushHistory]);

  const reopenIdea = useCallback<AppDataActions["reopenIdea"]>((ideaId) => {
    setIdeas((prev) => {
      const idea = prev.find((i) => i.id === ideaId);
      if (idea) pushHistory(ideaId, idea.status, "PENDING_DECISION", "إعادة فتح الفكرة المؤجلة لاتخاذ قرار جديد.");
      return prev.map((i) => (i.id === ideaId ? { ...i, status: "PENDING_DECISION", updatedAt: new Date().toISOString() } : i));
    });
    logAction("Idea Reopened", "إعادة فتح فكرة مؤجلة", "Idea", ideaId, "DEFERRED", "PENDING_DECISION");
  }, [logAction, pushHistory]);

  const convertToProject = useCallback<AppDataActions["convertToProject"]>((ideaId, input) => {
    const id = nextId("proj");
    setProjects((prev) => [
      {
        id,
        organizationId: seed.organization.id,
        ideaId,
        name: input.name,
        description: input.description,
        ownerId: input.ownerId,
        status: "PROJECT_CREATED",
        progress: 0,
        startDate: input.startDate,
        expectedCompletionDate: input.expectedCompletionDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    logAction("Project Created", "إنشاء مشروع من فكرة معتمدة", "Project", id, undefined, ideaId);
    return id;
  }, [logAction]);

  const updateProjectStatus = useCallback<AppDataActions["updateProjectStatus"]>((projectId, status, note) => {
    setProjects((prev) => {
      const p = prev.find((x) => x.id === projectId);
      if (p) logAction("Project Updated", "تحديث حالة مشروع", "Project", projectId, p.status, status);
      return prev.map((x) => (x.id === projectId ? { ...x, status, updatedAt: new Date().toISOString(), progress: status === "COMPLETED" ? 100 : x.progress } : x));
    });
    setProjectUpdates((prev) => [
      { id: nextId("pu"), projectId, authorId: seed.currentUser.id, updateType: "STATUS_CHANGE", content: note || `تم تحديث حالة المشروع.`, createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }, [logAction]);

  const addProjectRequirement = useCallback<AppDataActions["addProjectRequirement"]>((projectId, title, description, dueDate) => {
    setProjectRequirements((prev) => [
      { id: nextId("pr"), projectId, title, description, status: "PENDING", dueDate },
      ...prev,
    ]);
  }, []);

  const updateProjectRequirement = useCallback<AppDataActions["updateProjectRequirement"]>((id, patch) => {
    setProjectRequirements((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const addProjectUpdateNote = useCallback<AppDataActions["addProjectUpdateNote"]>((projectId, content) => {
    setProjectUpdates((prev) => [
      { id: nextId("pu"), projectId, authorId: seed.currentUser.id, updateType: "NOTE", content, createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }, []);

  const archiveProject = useCallback<AppDataActions["archiveProject"]>((projectId) => {
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, status: "ARCHIVED", updatedAt: new Date().toISOString() } : p)));
    logAction("Project Archived", "أرشفة مشروع", "Project", projectId, undefined, "ARCHIVED");
  }, [logAction]);

  const markNotificationRead = useCallback<AppDataActions["markNotificationRead"]>((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback<AppDataActions["markAllNotificationsRead"]>(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const updateOrgSettings = useCallback<AppDataActions["updateOrgSettings"]>((patch) => {
    setOrgSettings((prev) => ({ ...prev, ...patch }));
    logAction("Organization Settings Changed", "تعديل إعدادات الجهة", "Organization", seed.organization.id);
  }, [logAction]);

  const value = useMemo<AppDataContextValue>(
    () => ({
      organization: seed.organization,
      orgSettings,
      currentUser: seed.currentUser,
      users,
      categories,
      strategicGoals,
      ideas,
      ideaStatusHistory,
      evaluations: seed.evaluations,
      recommendations: seed.recommendations,
      decisions,
      projects,
      projectMembers: seed.projectMembers,
      projectRequirements,
      projectUpdates,
      notifications,
      auditLogs,
      roles,
      addUser,
      updateUser,
      setUserStatus,
      addCategory,
      updateCategory,
      deleteCategory,
      addStrategicGoal,
      updateStrategicGoal,
      withdrawIdea,
      makeDecision,
      reopenIdea,
      convertToProject,
      updateProjectStatus,
      addProjectRequirement,
      updateProjectRequirement,
      addProjectUpdateNote,
      archiveProject,
      markNotificationRead,
      markAllNotificationsRead,
      updateOrgSettings,
      logAction,
    }),
    [
      orgSettings,
      users,
      categories,
      strategicGoals,
      ideas,
      ideaStatusHistory,
      decisions,
      projects,
      projectRequirements,
      projectUpdates,
      notifications,
      auditLogs,
      roles,
      addUser,
      updateUser,
      setUserStatus,
      addCategory,
      updateCategory,
      deleteCategory,
      addStrategicGoal,
      updateStrategicGoal,
      withdrawIdea,
      makeDecision,
      reopenIdea,
      convertToProject,
      updateProjectStatus,
      addProjectRequirement,
      updateProjectRequirement,
      addProjectUpdateNote,
      archiveProject,
      markNotificationRead,
      markAllNotificationsRead,
      updateOrgSettings,
      logAction,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
