"use client";

import React from "react";
import Link from "next/link";
import {
  Lightbulb,
  Send,
  Eye,
  Clock,
  CheckCircle2,
  PauseCircle,
  RotateCcw,
  FolderKanban,
  Activity,
  Users,
  TrendingUp,
  ArrowLeft,
} from "lucide-react";
import { useAppData } from "@/lib/store";
import { PageHeader, StatCard, Card } from "@/components/ui/layout-bits";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Timeline, type TimelineEvent } from "@/components/ui/timeline";
import { IdeaLifecycleOverview } from "@/components/organization/idea-lifecycle-overview";
import {
  ideaLifecycleCounts,
  decisionQueueIdeas,
  approvalRate,
  projectStats,
  innovatorParticipation,
  sortByDateDesc,
} from "@/lib/selectors";
import {
  IDEA_STATUS_LABELS,
  IDEA_STATUS_TONE,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_TONE,
  SUBMITTER_TYPE_LABELS,
  formatDate,
  timeAgo,
  formatPercent,
} from "@/lib/utils";

export default function DashboardPage() {
  const { ideas, projects, users, categories, auditLogs, decisions, currentUser } = useAppData();

  const lifecycleCounts = ideaLifecycleCounts(ideas);
  const pStats = projectStats(projects);
  const decisionQueue = decisionQueueIdeas(ideas);
  const recentIdeas = sortByDateDesc(ideas, (i) => i.updatedAt).slice(0, 6);
  const recentActivity: TimelineEvent[] = sortByDateDesc(auditLogs, (l) => l.timestamp)
    .slice(0, 7)
    .map((log) => ({
      id: log.id,
      title: log.actionAr,
      description: `${log.userName} · ${log.entityType} #${log.entityId}`,
      timestamp: timeAgo(log.timestamp),
      tone:
        log.action.includes("Approved") || log.action.includes("Added")
          ? "success"
          : log.action.includes("Disabled") || log.action.includes("Not Pursued")
            ? "danger"
            : log.action.includes("Returned") || log.action.includes("Deferred") || log.action.includes("Hold")
              ? "warning"
              : "info",
    }));

  const approvedRecently = ideas.filter((i) => i.status === "APPROVED").length;
  const deferredCount = ideas.filter((i) => i.status === "DEFERRED").length;
  const returnedCount = ideas.filter((i) => i.status === "RETURNED_FOR_REVIEW").length;

  return (
    <div>
      <PageHeader
        title={`مرحبًا بعودتك، ${currentUser.fullName.split(" ")[0]}`}
        description="نظرة شاملة على منظومة الابتكار داخل الجهة، من الأفكار المقدَّمة إلى المشاريع قيد التنفيذ."
        actions={
          <>
            <Link href="/org/decisions">
              <Button variant="secondary" icon={<Activity size={16} />}>
                مراجعة قائمة القرارات
              </Button>
            </Link>
            <Link href="/org/ideas">
              <Button variant="outline">محفظة الأفكار</Button>
            </Link>
          </>
        }
      />

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="إجمالي الأفكار" value={ideas.length} icon={Lightbulb} tone="primary" />
        <StatCard
          label="مُقدَّمة"
          value={lifecycleCounts.get("SUBMITTED") ?? 0}
          icon={Send}
          tone="info"
        />
        <StatCard
          label="قيد المراجعة/التقييم"
          value={
            (lifecycleCounts.get("UNDER_REVIEW") ?? 0) + (lifecycleCounts.get("UNDER_EVALUATION") ?? 0)
          }
          icon={Eye}
          tone="info"
        />
        <StatCard label="بانتظار قرار الجهة" value={decisionQueue.length} icon={Clock} tone="warning" />
        <StatCard label="أفكار معتمدة" value={approvedRecently} icon={CheckCircle2} tone="success" />
        <StatCard label="أفكار مؤجَّلة" value={deferredCount} icon={PauseCircle} tone="neutral" />
        <StatCard label="أُعيدت للمراجعة" value={returnedCount} icon={RotateCcw} tone="warning" />
        <StatCard label="نسبة الاعتماد" value={formatPercent(approvalRate(ideas))} icon={TrendingUp} tone="beacon" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <StatCard label="مشاريع تم إنشاؤها" value={pStats.total} icon={FolderKanban} tone="primary" />
        <StatCard label="مشاريع قيد التنفيذ" value={pStats.active} icon={Activity} tone="success" />
        <StatCard label="مشاركة المبتكرين" value={formatPercent(innovatorParticipation(users))} icon={Users} tone="info" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Idea lifecycle overview */}
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--color-ink)]">نظرة عامة على دورة حياة الفكرة</h2>
              <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">توزيع الأفكار الحالية عبر مراحل دورة الحياة الرسمية</p>
            </div>
          </div>
          <IdeaLifecycleOverview counts={lifecycleCounts} />
        </Card>

        {/* Decision queue summary */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[var(--color-ink)]">ملخص قائمة القرارات</h2>
            <Link href="/org/decisions" className="text-xs font-medium text-[var(--color-primary)] hover:underline">
              عرض الكل
            </Link>
          </div>
          <div className="space-y-3">
            <SummaryRow label="بانتظار قرار الجهة" value={decisionQueue.length} tone="warning" href="/org/decisions" />
            <SummaryRow
              label="اعتُمدت مؤخرًا"
              value={decisions.filter((d) => d.decisionType === "APPROVE").length}
              tone="success"
              href="/org/ideas?status=APPROVED"
            />
            <SummaryRow label="مؤجَّلة" value={deferredCount} tone="neutral" href="/org/ideas?status=DEFERRED" />
            <SummaryRow label="أُعيدت للمراجعة" value={returnedCount} tone="warning" href="/org/ideas?status=RETURNED_FOR_REVIEW" />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Recent ideas */}
        <Card className="lg:col-span-3" padded={false}>
          <div className="flex items-center justify-between px-6 pt-6">
            <h2 className="font-display text-base font-bold text-[var(--color-ink)]">أحدث الأفكار</h2>
            <Link href="/org/ideas" className="text-xs font-medium text-[var(--color-primary)] hover:underline">
              عرض المحفظة كاملة
            </Link>
          </div>
          <div className="mt-3 divide-y divide-[var(--color-border-soft)]">
            {recentIdeas.map((idea) => (
              <Link
                key={idea.id}
                href={`/org/ideas/${idea.id}`}
                className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-[var(--color-surface-sunken)]/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--color-ink)]">{idea.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">
                    {categories.find((c) => c.id === idea.categoryId)?.name} · {SUBMITTER_TYPE_LABELS[idea.submitterType]} · {formatDate(idea.submittedAt)}
                  </p>
                </div>
                <StatusBadge label={IDEA_STATUS_LABELS[idea.status]} tone={IDEA_STATUS_TONE[idea.status]} />
              </Link>
            ))}
          </div>
          <div className="h-2" />
        </Card>

        {/* Project overview */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[var(--color-ink)]">نظرة على المشاريع</h2>
            <Link href="/org/projects" className="text-xs font-medium text-[var(--color-primary)] hover:underline">
              عرض الكل
            </Link>
          </div>
          <div className="space-y-3">
            {sortByDateDesc(projects, (p) => p.updatedAt)
              .slice(0, 4)
              .map((p) => (
                <Link
                  key={p.id}
                  href={`/org/projects/${p.id}`}
                  className="block rounded-xl border border-[var(--color-border-soft)] p-3 hover:bg-[var(--color-surface-sunken)]/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-[var(--color-ink)]">{p.name}</p>
                    <StatusBadge label={PROJECT_STATUS_LABELS[p.status]} tone={PROJECT_STATUS_TONE[p.status]} />
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-sunken)]">
                    <div className="h-full rounded-full bg-[var(--color-beacon)]" style={{ width: `${p.progress}%` }} />
                  </div>
                </Link>
              ))}
          </div>
        </Card>
      </div>

      {/* Recent activity */}
      <Card className="mt-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[var(--color-ink)]">النشاط الأخير</h2>
          <Link href="/org/audit-logs" className="flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline">
            سجل التدقيق الكامل
            <ArrowLeft size={13} />
          </Link>
        </div>
        <Timeline events={recentActivity} />
      </Card>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  tone,
  href,
}: {
  label: string;
  value: number;
  tone: "warning" | "success" | "neutral";
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl border border-[var(--color-border-soft)] px-4 py-3 hover:bg-[var(--color-surface-sunken)]/50"
    >
      <span className="text-sm text-[var(--color-ink)]">{label}</span>
      <StatusBadge label={String(value)} tone={tone} />
    </Link>
  );
}
