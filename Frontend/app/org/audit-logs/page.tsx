"use client";

import React, { useMemo, useState } from "react";
import { useAppData } from "@/lib/store";
import { PageHeader, Card, Pagination } from "@/components/ui/layout-bits";
import { SearchInput, Input } from "@/components/ui/form";
import { FilterBar, FilterDropdown } from "@/components/ui/filter-bar";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import type { AuditLog } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

const PAGE_SIZE = 10;

const ACTION_TONE: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  Added: "success",
  Approved: "success",
  Created: "success",
  Disabled: "danger",
  "Not Pursued": "danger",
  Returned: "warning",
  Deferred: "warning",
  Suspended: "warning",
  Changed: "info",
  Updated: "info",
  Archived: "neutral",
  Reopened: "info",
};

function toneFor(action: string) {
  const key = Object.keys(ACTION_TONE).find((k) => action.includes(k));
  return key ? ACTION_TONE[key] : "neutral";
}

export default function AuditLogsPage() {
  const { auditLogs, users } = useAppData();
  const [search, setSearch] = useState("");
  const [actionType, setActionType] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const actionOptions = useMemo(() => Array.from(new Set(auditLogs.map((l) => l.action))), [auditLogs]);

  const filtered = useMemo(() => {
    return auditLogs
      .filter((l) => (search ? `${l.actionAr} ${l.entityId} ${l.userName}`.toLowerCase().includes(search.toLowerCase()) : true))
      .filter((l) => (actionType ? l.action === actionType : true))
      .filter((l) => (userFilter ? l.userId === userFilter : true))
      .filter((l) => (dateFrom ? new Date(l.timestamp) >= new Date(dateFrom) : true))
      .filter((l) => (dateTo ? new Date(l.timestamp) <= new Date(dateTo + "T23:59:59") : true))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [auditLogs, search, actionType, userFilter, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: Column<AuditLog>[] = [
    { key: "time", header: "التوقيت", render: (l) => <span className="whitespace-nowrap text-xs font-mono-num text-[var(--color-ink-soft)]">{formatDateTime(l.timestamp)}</span> },
    { key: "user", header: "المستخدم", render: (l) => <span className="text-xs text-[var(--color-ink)]">{l.userName}</span> },
    { key: "action", header: "الإجراء", render: (l) => <Badge tone={toneFor(l.action)}>{l.actionAr}</Badge> },
    { key: "entity", header: "الكيان", render: (l) => <span className="font-mono-num text-xs text-[var(--color-ink-soft)]">{l.entityType} · {l.entityId}</span>, hideOnMobile: true },
    {
      key: "change",
      header: "التغيير",
      render: (l) =>
        l.previousState || l.newState ? (
          <span className="font-mono-num text-xs text-[var(--color-ink-soft)]">
            {l.previousState ?? "—"} ← {l.newState ?? "—"}
          </span>
        ) : (
          <span className="text-xs text-[var(--color-ink-soft)]/50">—</span>
        ),
      hideOnMobile: true,
    },
    { key: "device", header: "الجهاز / IP", render: (l) => <span className="font-mono-num text-[11px] text-[var(--color-ink-soft)]">{l.device} · {l.ipAddress}</span>, hideOnMobile: true },
  ];

  return (
    <div>
      <PageHeader
        title="سجل التدقيق"
        description="سجل تدقيقي غير قابل للحذف لجميع العمليات والقرارات الحساسة داخل الجهة."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "سجل التدقيق" }]}
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="sm:w-80">
          <SearchInput value={search} onChange={setSearch} placeholder="ابحث في السجل..." />
        </div>
        <FilterBar>
          <FilterDropdown label="نوع الإجراء" value={actionType} onChange={setActionType} options={actionOptions.map((a) => ({ value: a, label: a }))} />
          <FilterDropdown label="المستخدم" value={userFilter} onChange={setUserFilter} options={users.map((u) => ({ value: u.id, label: u.fullName }))} />
          <div className="flex items-center gap-1.5">
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36" aria-label="من تاريخ" />
            <span className="text-xs text-[var(--color-ink-soft)]">إلى</span>
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36" aria-label="إلى تاريخ" />
          </div>
        </FilterBar>
      </div>

      <Card padded={false} className="p-2">
        <DataTable columns={columns} rows={paged} emptyTitle="لا توجد سجلات مطابقة" />
        <div className="px-4 pb-2">
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </Card>
    </div>
  );
}
