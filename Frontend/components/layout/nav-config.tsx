import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Settings,
  Tags,
  Target,
  Lightbulb,
  Gavel,
  FolderKanban,
  BarChart3,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/org/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/org/users", label: "المستخدمون", icon: Users },
  { href: "/org/roles-permissions", label: "الأدوار والصلاحيات", icon: ShieldCheck },
  { href: "/org/settings", label: "إعدادات الجهة", icon: Settings },
  { href: "/org/categories", label: "التصنيفات", icon: Tags },
  { href: "/org/strategic-goals", label: "الأهداف الاستراتيجية", icon: Target },
  { href: "/org/ideas", label: "محفظة الأفكار", icon: Lightbulb },
  { href: "/org/decisions", label: "قائمة القرارات", icon: Gavel },
  { href: "/org/projects", label: "محفظة المشاريع", icon: FolderKanban },
  { href: "/org/reports", label: "التقارير والمؤشرات", icon: BarChart3 },
  { href: "/org/audit-logs", label: "سجل التدقيق", icon: ScrollText },
];

export const PAGE_TITLES: Record<string, string> = {
  "/org/dashboard": "لوحة تحكم الجهة",
  "/org/users": "إدارة المستخدمين",
  "/org/roles-permissions": "الأدوار والصلاحيات",
  "/org/settings": "إعدادات الجهة",
  "/org/categories": "التصنيفات",
  "/org/strategic-goals": "الأهداف الاستراتيجية",
  "/org/ideas": "محفظة الأفكار",
  "/org/decisions": "قائمة القرارات",
  "/org/projects": "محفظة المشاريع",
  "/org/reports": "التقارير والمؤشرات",
  "/org/audit-logs": "سجل التدقيق",
  "/org/notifications": "الإشعارات",
  "/org/profile": "الملف الشخصي",
};
