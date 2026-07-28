"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { useAppData } from "@/lib/store";
import { PageHeader, Card, EmptyState } from "@/components/ui/layout-bits";
import { SearchInput } from "@/components/ui/form";
import { FilterBar, FilterDropdown } from "@/components/ui/filter-bar";
import { StatusBadge } from "@/components/ui/badge";
import { PROJECT_LIFECYCLE_ORDER } from "@/lib/types";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_TONE, formatDate } from "@/lib/utils";

export default function ProjectsPortfolioPage() {
  const { projects, users } = useAppData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");

  const filtered = useMemo(() => {
    return projects
      .filter((p) => (search ? p.name.toLowerCase().includes(search.toLowerCase()) : true))
      .filter((p) => (statusFilter ? p.status === statusFilter : true))
      .filter((p) => (ownerFilter ? p.ownerId === ownerFilter : true))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [projects, search, statusFilter, ownerFilter]);

  const owners = users.filter((u) => projects.some((p) => p.ownerId === u.id));

  return (
    <div>
      <PageHeader
        title="محفظة المشاريع"
        description="متابعة المشاريع الناتجة عن الأفكار المعتمدة عبر مراحل دورة حياتها."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "محفظة المشاريع" }]}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:w-80">
          <SearchInput value={search} onChange={setSearch} placeholder="ابحث عن مشروع..." />
        </div>
        <FilterBar>
          <FilterDropdown
            label="الحالة"
            value={statusFilter}
            onChange={setStatusFilter}
            options={PROJECT_LIFECYCLE_ORDER.map((s) => ({ value: s, label: PROJECT_STATUS_LABELS[s] }))}
          />
          <FilterDropdown label="المالك" value={ownerFilter} onChange={setOwnerFilter} options={owners.map((o) => ({ value: o.id, label: o.fullName }))} />
        </FilterBar>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={FolderKanban} title="لا توجد مشاريع مطابقة" description="جرّب تعديل عوامل التصفية أو البحث." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const owner = users.find((u) => u.id === p.ownerId);
            return (
              <Link key={p.id} href={`/org/projects/${p.id}`}>
                <Card className="flex h-full flex-col gap-3 transition-shadow hover:shadow-[0_4px_24px_-8px_rgba(16,35,31,0.2)]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display font-bold leading-snug text-[var(--color-ink)]">{p.name}</p>
                    <StatusBadge label={PROJECT_STATUS_LABELS[p.status]} tone={PROJECT_STATUS_TONE[p.status]} />
                  </div>
                  <p className="line-clamp-2 text-xs text-[var(--color-ink-soft)]">{p.description}</p>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-[var(--color-ink-soft)]">
                      <span>نسبة الإنجاز</span>
                      <span className="font-mono-num font-semibold text-[var(--color-ink)]">{p.progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-sunken)]">
                      <div className="h-full rounded-full bg-[var(--color-beacon)]" style={{ width: `${p.progress}%` }} />
                    </div>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-[var(--color-border-soft)] pt-3 text-xs text-[var(--color-ink-soft)]">
                    <span>{owner?.fullName}</span>
                    <span>{formatDate(p.expectedCompletionDate)}</span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
