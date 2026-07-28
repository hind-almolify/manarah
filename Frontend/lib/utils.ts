import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  IdeaStatus,
  ProjectStatus,
  DecisionType,
  RecommendationType,
  AccountStatus,
  UserRole,
  SubmitterType,
} from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ----------------------------------------------------------------------------
// Date formatting (Arabic, Gregorian)
// ----------------------------------------------------------------------------

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `منذ ${minutes} د`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `منذ ${hours} س`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `منذ ${days} يوم`;
  const months = Math.floor(days / 30);
  if (months < 12) return `منذ ${months} شهر`;
  const years = Math.floor(months / 12);
  return `منذ ${years} سنة`;
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("ar-SA").format(n);
}

export function formatPercent(n: number) {
  return `${new Intl.NumberFormat("ar-SA").format(n)}%`;
}

// ----------------------------------------------------------------------------
// Label maps
// ----------------------------------------------------------------------------

export const IDEA_STATUS_LABELS: Record<IdeaStatus, string> = {
  DRAFT: "مسودة",
  SUBMITTED: "مُقدَّمة",
  UNDER_REVIEW: "قيد المراجعة",
  NEEDS_INFORMATION: "بانتظار معلومات إضافية",
  UNDER_EVALUATION: "قيد التقييم",
  RECOMMENDATION_SUBMITTED: "التوصية مرفوعة",
  PENDING_DECISION: "بانتظار القرار",
  APPROVED: "معتمدة",
  RETURNED_FOR_REVIEW: "أُعيدت للمراجعة",
  DEFERRED: "مؤجَّلة",
  NOT_PURSUED: "غير مُتابَعة",
  WITHDRAWN: "مسحوبة",
};

export const IDEA_STATUS_TONE: Record<
  IdeaStatus,
  "neutral" | "info" | "warning" | "success" | "danger"
> = {
  DRAFT: "neutral",
  SUBMITTED: "info",
  UNDER_REVIEW: "info",
  NEEDS_INFORMATION: "warning",
  UNDER_EVALUATION: "info",
  RECOMMENDATION_SUBMITTED: "info",
  PENDING_DECISION: "warning",
  APPROVED: "success",
  RETURNED_FOR_REVIEW: "warning",
  DEFERRED: "neutral",
  NOT_PURSUED: "danger",
  WITHDRAWN: "danger",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PROJECT_CREATED: "تم إنشاء المشروع",
  PLANNING: "التخطيط",
  ASSIGN_STAKEHOLDERS: "تحديد الأطراف المعنية",
  DEFINE_REQUIREMENTS: "تحديد المتطلبات",
  DEFINE_TIMELINE: "تحديد الجدول الزمني",
  IN_PROGRESS: "قيد التنفيذ",
  BLOCKED: "معلَّق (عائق)",
  ON_HOLD: "متوقف مؤقتًا",
  COMPLETED: "مكتمل",
  CLOSED: "مغلق",
  ARCHIVED: "مؤرشف",
};

export const PROJECT_STATUS_TONE: Record<
  ProjectStatus,
  "neutral" | "info" | "warning" | "success" | "danger"
> = {
  PROJECT_CREATED: "info",
  PLANNING: "info",
  ASSIGN_STAKEHOLDERS: "info",
  DEFINE_REQUIREMENTS: "info",
  DEFINE_TIMELINE: "info",
  IN_PROGRESS: "success",
  BLOCKED: "danger",
  ON_HOLD: "warning",
  COMPLETED: "success",
  CLOSED: "neutral",
  ARCHIVED: "neutral",
};

export const DECISION_TYPE_LABELS: Record<DecisionType, string> = {
  APPROVE: "اعتماد",
  RETURN_FOR_REVIEW: "إعادة للمراجعة",
  DEFER: "تأجيل",
  NOT_PURSUE: "عدم المتابعة",
};

export const RECOMMENDATION_TYPE_LABELS: Record<RecommendationType, string> = {
  APPROVE: "التوصية بالاعتماد",
  RETURN_FOR_REVIEW: "التوصية بالإعادة للمراجعة",
  DEFER: "التوصية بالتأجيل",
  NOT_PURSUE: "التوصية بعدم المتابعة",
};

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  ACTIVE: "نشط",
  SUSPENDED: "مُعلَّق",
  DISABLED: "مُعطَّل",
  PENDING_ACTIVATION: "بانتظار التفعيل",
};

export const ACCOUNT_STATUS_TONE: Record<
  AccountStatus,
  "neutral" | "info" | "warning" | "success" | "danger"
> = {
  ACTIVE: "success",
  SUSPENDED: "warning",
  DISABLED: "danger",
  PENDING_ACTIVATION: "info",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "إدارة منصة منارة",
  ORG_ADMIN: "مسؤول الجهة",
  INNOVATION_SPECIALIST: "أخصائي الابتكار",
  INTERNAL_INNOVATOR: "مبتكر داخلي",
  EXTERNAL_INNOVATOR: "مبتكر خارجي",
};

export const SUBMITTER_TYPE_LABELS: Record<SubmitterType, string> = {
  INTERNAL: "مبتكر داخلي",
  EXTERNAL: "مبتكر خارجي",
};

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts[0][0] + parts[1][0];
}
