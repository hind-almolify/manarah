// ============================================================================
// MANARA — Core Data Models
// Conceptual source of truth: PRD §17 (Data Models) + §11 (Master ERD)
// ============================================================================

export type UserRole =
  | "SUPER_ADMIN"
  | "ORG_ADMIN"
  | "INNOVATION_SPECIALIST"
  | "INTERNAL_INNOVATOR"
  | "EXTERNAL_INNOVATOR";

export type AccountStatus = "ACTIVE" | "SUSPENDED" | "DISABLED" | "PENDING_ACTIVATION";

export interface Organization {
  id: string;
  name: string;
  nameEn?: string;
  description: string;
  logoUrl?: string;
  status: "ACTIVE" | "SUSPENDED";
  contactEmail: string;
  contactPhone: string;
  sector: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  organizationId: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  jobTitle?: string;
  department?: string;
  status: AccountStatus;
  createdAt: string;
  lastActivityAt?: string;
  ideasSubmitted?: number;
  ideasApproved?: number;
  projectsInvolved?: number;
}

export interface OrganizationMembership {
  id: string;
  userId: string;
  organizationId: string;
  membershipStatus: "ACTIVE" | "INACTIVE";
  joinedAt: string;
  endedAt?: string | null;
}

export type PermissionLevel = "FULL" | "LIMITED" | "NONE";

export interface Permission {
  id: string;
  area:
    | "AUTH"
    | "ORG"
    | "USER"
    | "IDEA"
    | "EVAL"
    | "GOV"
    | "PROJ"
    | "NOTIF"
    | "REPORT";
  action: string;
  actionAr: string;
  level: PermissionLevel;
  note?: string;
}

export interface Role {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  isSystem: boolean;
  userCount: number;
  permissions: Permission[];
}

// ----------------------------------------------------------------------------
// Idea lifecycle
// ----------------------------------------------------------------------------

export type IdeaStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "NEEDS_INFORMATION"
  | "UNDER_EVALUATION"
  | "RECOMMENDATION_SUBMITTED"
  | "PENDING_DECISION"
  | "APPROVED"
  | "RETURNED_FOR_REVIEW"
  | "DEFERRED"
  | "NOT_PURSUED"
  | "WITHDRAWN";

export const IDEA_LIFECYCLE_ORDER: IdeaStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "NEEDS_INFORMATION",
  "UNDER_EVALUATION",
  "RECOMMENDATION_SUBMITTED",
  "PENDING_DECISION",
  "APPROVED",
  "RETURNED_FOR_REVIEW",
  "DEFERRED",
  "NOT_PURSUED",
  "WITHDRAWN",
];

export type SubmitterType = "INTERNAL" | "EXTERNAL";

export interface IdeaCategory {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: "ACTIVE" | "INACTIVE";
  relatedIdeasCount: number;
  strategicGoalId?: string;
  createdAt: string;
}

export interface StrategicGoal {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: "ACTIVE" | "ARCHIVED";
  createdAt: string;
  linkedIdeasCount: number;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileType: string;
  sizeKb: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface Idea {
  id: string;
  organizationId: string;
  title: string;
  description: string;
  problemStatement: string;
  proposedSolution: string;
  expectedImpact: string;
  categoryId: string;
  strategicGoalIds: string[];
  submitterId: string;
  submitterType: SubmitterType;
  status: IdeaStatus;
  submittedAt: string;
  updatedAt: string;
  attachments: Attachment[];
  withdrawalReason?: string;
}

export interface IdeaStatusHistory {
  id: string;
  ideaId: string;
  fromStatus: IdeaStatus | null;
  toStatus: IdeaStatus;
  changedAt: string;
  changedBy: string;
  note?: string;
}

// ----------------------------------------------------------------------------
// Evaluation & Governance
// ----------------------------------------------------------------------------

export interface Evaluation {
  id: string;
  ideaId: string;
  evaluatorId: string;
  strategicAlignmentScore: number; // 1-5
  feasibilityScore: number; // 1-5
  resourceReadinessScore: number; // 1-5
  notes: string;
  attachments: Attachment[];
  submittedAt: string;
}

export type RecommendationType = "APPROVE" | "RETURN_FOR_REVIEW" | "DEFER" | "NOT_PURSUE";

export interface Recommendation {
  id: string;
  ideaId: string;
  evaluationId: string;
  recommendationType: RecommendationType;
  summary: string;
  submittedBy: string;
  submittedAt: string;
}

export type DecisionType = "APPROVE" | "RETURN_FOR_REVIEW" | "DEFER" | "NOT_PURSUE";

export interface Decision {
  id: string;
  ideaId: string;
  recommendationId?: string;
  decisionType: DecisionType;
  reason: string;
  decidedBy: string;
  decidedAt: string;
}

// ----------------------------------------------------------------------------
// Projects
// ----------------------------------------------------------------------------

export type ProjectStatus =
  | "PROJECT_CREATED"
  | "PLANNING"
  | "ASSIGN_STAKEHOLDERS"
  | "DEFINE_REQUIREMENTS"
  | "DEFINE_TIMELINE"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "ON_HOLD"
  | "COMPLETED"
  | "CLOSED"
  | "ARCHIVED";

export const PROJECT_LIFECYCLE_ORDER: ProjectStatus[] = [
  "PROJECT_CREATED",
  "PLANNING",
  "ASSIGN_STAKEHOLDERS",
  "DEFINE_REQUIREMENTS",
  "DEFINE_TIMELINE",
  "IN_PROGRESS",
  "BLOCKED",
  "ON_HOLD",
  "COMPLETED",
  "CLOSED",
  "ARCHIVED",
];

export interface Project {
  id: string;
  organizationId: string;
  ideaId: string;
  name: string;
  description: string;
  ownerId: string;
  status: ProjectStatus;
  progress: number; // 0-100
  startDate: string;
  expectedCompletionDate: string;
  actualCompletionDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  roleInProject: string;
  addedAt: string;
}

export interface ProjectRequirement {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "DONE";
  dueDate?: string;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  authorId: string;
  updateType: "STATUS_CHANGE" | "NOTE" | "MILESTONE" | "TIMELINE_CHANGE";
  content: string;
  createdAt: string;
}

// ----------------------------------------------------------------------------
// Notifications
// ----------------------------------------------------------------------------

export type NotificationEntityType = "IDEA" | "DECISION" | "PROJECT" | "USER" | "ORGANIZATION";

export interface Notification {
  id: string;
  organizationId: string;
  recipientId: string;
  title: string;
  message: string;
  entityType: NotificationEntityType;
  entityId: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationTemplate {
  id: string;
  organizationId: string;
  event: string;
  eventAr: string;
  channel: "IN_APP" | "EMAIL";
  subject: string;
  body: string;
  isActive: boolean;
}

// ----------------------------------------------------------------------------
// Audit
// ----------------------------------------------------------------------------

export interface AuditLog {
  id: string;
  organizationId: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  actionAr: string;
  entityType: string;
  entityId: string;
  previousState?: string;
  newState?: string;
  ipAddress: string;
  device: string;
}

// ----------------------------------------------------------------------------
// Organization settings
// ----------------------------------------------------------------------------

export interface OrganizationSettings {
  organizationId: string;
  name: string;
  description: string;
  logoUrl?: string;
  contactEmail: string;
  contactPhone: string;
  sector: string;
  status: "ACTIVE" | "SUSPENDED";
  workflow: {
    requireEvaluationBeforeDecision: boolean;
    allowIdeaWithdrawalAfterApproval: boolean;
    autoNotifyStakeholdersOnDecision: boolean;
    defaultDecisionSlaDays: number;
  };
  notificationPreferences: {
    notifyOnNewIdea: boolean;
    notifyOnDecision: boolean;
    notifyOnProjectUpdate: boolean;
    dailyDigest: boolean;
  };
}
