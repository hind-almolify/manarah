"use client";

import React, { useState } from "react";
import { Check, Minus, X, ShieldCheck } from "lucide-react";
import { useAppData } from "@/lib/store";
import { PageHeader, Card } from "@/components/ui/layout-bits";
import { Badge } from "@/components/ui/badge";

import { permissionAreaLabels } from "@/lib/mock-data/seed";
import type { Permission } from "@/lib/types";
import { cn } from "@/lib/utils";

const AREA_ORDER: Permission["area"][] = ["AUTH", "ORG", "USER", "IDEA", "EVAL", "GOV", "PROJ", "NOTIF", "REPORT"];

function LevelIcon({ level }: { level: Permission["level"] }) {
  if (level === "FULL")
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
        <Check size={13} />
      </span>
    );
  if (level === "LIMITED")
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-warning-soft)] text-[var(--color-warning)]">
        <Minus size={13} />
      </span>
    );
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-neutral-soft)] text-[var(--color-ink-soft)]/50">
      <X size={13} />
    </span>
  );
}

export default function RolesPermissionsPage() {
  const { roles } = useAppData();
  const [roleId, setRoleId] = useState(roles[0]?.id);
  const role = roles.find((r) => r.id === roleId) ?? roles[0];

  return (
    <div>
      <PageHeader
        title="الأدوار والصلاحيات"
        description="استعراض الأدوار المتاحة داخل الجهة ونطاق صلاحيات كل دور موزّعة حسب الوحدات الوظيفية."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "الأدوار والصلاحيات" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => setRoleId(r.id)}
            className={cn(
              "rounded-2xl border p-4 text-right transition-colors",
              role?.id === r.id ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]" : "border-[var(--color-border-soft)] bg-white hover:bg-[var(--color-surface-sunken)]/60"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
                <ShieldCheck size={16} />
              </span>
              <Badge tone="neutral">{r.userCount} مستخدم</Badge>
            </div>
            <p className="mt-3 font-display font-bold text-[var(--color-ink)]">{r.nameAr}</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-soft)]">{r.description}</p>
          </button>
        ))}
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-soft)] px-6 py-4">
          <div>
            <p className="font-display text-base font-bold text-[var(--color-ink)]">مصفوفة صلاحيات: {role?.nameAr}</p>
            <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">
              الصلاحيات المحدودة (◐) تعني أن الإجراء يقتصر على البيانات التابعة للجهة أو المرتبطة بالمستخدم فقط.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--color-ink-soft)]">
            <span className="flex items-center gap-1.5"><LevelIcon level="FULL" /> كاملة</span>
            <span className="flex items-center gap-1.5"><LevelIcon level="LIMITED" /> محدودة</span>
            <span className="flex items-center gap-1.5"><LevelIcon level="NONE" /> غير مسموح</span>
          </div>
        </div>

        <div className="divide-y divide-[var(--color-border-soft)]">
          {AREA_ORDER.map((area) => {
            const perms = role?.permissions.filter((p) => p.area === area) ?? [];
            if (perms.length === 0) return null;
            return (
              <div key={area} className="px-6 py-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[var(--color-primary)]">
                  {permissionAreaLabels[area]}
                </p>
                <div className="space-y-2">
                  {perms.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg px-1 py-1.5">
                      <div>
                        <p className="text-sm text-[var(--color-ink)]">{p.actionAr}</p>
                        {p.note && <p className="text-xs text-[var(--color-ink-soft)]">{p.note}</p>}
                      </div>
                      <LevelIcon level={p.level} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
