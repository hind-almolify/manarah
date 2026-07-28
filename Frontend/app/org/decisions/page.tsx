"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Gavel, Clock } from "lucide-react";
import { useAppData } from "@/lib/store";
import { PageHeader, Card, EmptyState } from "@/components/ui/layout-bits";
import { SearchInput } from "@/components/ui/form";
import { FilterBar, FilterDropdown } from "@/components/ui/filter-bar";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import type { Idea } from "@/lib/types";
import { formatDate } from "@/lib/utils";

function daysWaiting(iso: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
}

export default function DecisionQueuePage() {
  const { ideas, categories, users, evaluations, recommendations, orgSettings } = useAppData();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const queue = useMemo(() => {
    return ideas
      .filter((i) => i.status === "PENDING_DECISION")
      .filter((i) => (search ? i.title.toLowerCase().includes(search.toLowerCase()) : true))
      .filter((i) => (categoryFilter ? i.categoryId === categoryFilter : true))
      .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
  }, [ideas, search, categoryFilter]);

  const sla = orgSettings.workflow.defaultDecisionSlaDays;

  const columns: Column<Idea>[] = [
    {
      key: "title",
      header: "الفكرة",
      render: (idea) => (
        <div>
          <p className="text-sm font-medium text-[var(--color-ink)]">{idea.title}</p>
          <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">{categories.find((c) => c.id === idea.categoryId)?.name}</p>
        </div>
      ),
    },
    {
      key: "submitter",
      header: "مقدّم الفكرة",
      render: (idea) => <span className="text-xs text-[var(--color-ink-soft)]">{users.find((u) => u.id === idea.submitterId)?.fullName}</span>,
      hideOnMobile: true,
    },
    {
      key: "evaluation",
      header: "حالة التقييم",
      render: (idea) => {
        const done = evaluations.some((e) => e.ideaId === idea.id);
        return <Badge tone={done ? "success" : "neutral"}>{done ? "مكتمل" : "لم يبدأ"}</Badge>;
      },
      hideOnMobile: true,
    },
    {
      key: "recommendation",
      header: "التوصية",
      render: (idea) => {
        const rec = recommendations.find((r) => r.ideaId === idea.id);
        return rec ? <Badge tone="beacon">مرفوعة</Badge> : <Badge tone="neutral">لم تُرفع</Badge>;
      },
      hideOnMobile: true,
    },
    { key: "received", header: "تاريخ الاستلام", render: (idea) => <span className="text-xs text-[var(--color-ink-soft)]">{formatDate(idea.updatedAt)}</span>, hideOnMobile: true },
    {
      key: "waiting",
      header: "وقت الانتظار",
      render: (idea) => {
        const d = daysWaiting(idea.updatedAt);
        const overSla = d > sla;
        return (
          <span className={`flex items-center gap-1 text-xs font-medium ${overSla ? "text-[var(--color-danger)]" : "text-[var(--color-ink-soft)]"}`}>
            <Clock size={12} />
            {d} يوم {overSla && "(تجاوز المهلة)"}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "",
      className: "text-left",
      render: (idea) => (
        <Link href={`/org/decisions/${idea.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline">
          <Gavel size={13} /> اتخاذ القرار
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="قائمة القرارات"
        description="الأفكار التي استكملت التقييم ورُفعت بشأنها توصية، وتنتظر قرار الجهة النهائي."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "قائمة القرارات" }]}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:w-80">
          <SearchInput value={search} onChange={setSearch} placeholder="ابحث عن فكرة..." />
        </div>
        <FilterBar>
          <FilterDropdown label="التصنيف" value={categoryFilter} onChange={setCategoryFilter} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
        </FilterBar>
      </div>

      <Card padded={false} className="p-2">
        {queue.length === 0 ? (
          <EmptyState icon={Gavel} title="لا توجد أفكار بانتظار قرار حاليًا" description="ستظهر هنا الأفكار فور رفع توصية أخصائي الابتكار بشأنها." />
        ) : (
          <DataTable columns={columns} rows={queue} />
        )}
      </Card>
    </div>
  );
}
