"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FileText, Paperclip, Ban, Gavel, FolderKanban } from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, EmptyState, Avatar } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { LifecyclePath, Timeline } from "@/components/ui/timeline";
import { Modal } from "@/components/ui/modal";
import { FormField, Textarea } from "@/components/ui/form";
import { IDEA_LIFECYCLE_ORDER } from "@/lib/types";
import {
  IDEA_STATUS_LABELS,
  IDEA_STATUS_TONE,
  SUBMITTER_TYPE_LABELS,
  RECOMMENDATION_TYPE_LABELS,
  DECISION_TYPE_LABELS,
  formatDate,
  formatDateTime,
} from "@/lib/utils";

const OFF_PATH_STATUSES = ["RETURNED_FOR_REVIEW", "DEFERRED", "NOT_PURSUED", "WITHDRAWN", "NEEDS_INFORMATION"];

export default function IdeaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { ideas, categories, strategicGoals, users, ideaStatusHistory, evaluations, recommendations, decisions, withdrawIdea } =
    useAppData();
  const { show } = useToast();
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const idea = ideas.find((i) => i.id === id);
  const history = useMemo(() => ideaStatusHistory.filter((h) => h.ideaId === id).sort((a, b) => new Date(a.changedAt).getTime() - new Date(b.changedAt).getTime()), [ideaStatusHistory, id]);
  const evaluation = evaluations.find((e) => e.ideaId === id);
  const recommendation = recommendations.find((r) => r.ideaId === id);
  const decision = decisions.find((d) => d.ideaId === id);

  if (!idea) {
    return (
      <EmptyState
        title="الفكرة غير موجودة"
        description="ربما تم حذف الرابط أو أن الفكرة لم تعد متاحة."
        action={<Button variant="outline" onClick={() => router.push("/org/ideas")}>العودة لمحفظة الأفكار</Button>}
      />
    );
  }

  const category = categories.find((c) => c.id === idea.categoryId);
  const goals = strategicGoals.filter((g) => idea.strategicGoalIds.includes(g.id));
  const submitter = users.find((u) => u.id === idea.submitterId);

  const isTerminal = idea.status === "WITHDRAWN" || idea.status === "NOT_PURSUED";
  const canWithdraw = !["APPROVED", "WITHDRAWN", "NOT_PURSUED"].includes(idea.status);

  const historyEvents = history.map((h) => ({
    id: h.id,
    title: `${IDEA_STATUS_LABELS[h.toStatus]}`,
    description: h.note,
    timestamp: formatDateTime(h.changedAt),
    tone: (OFF_PATH_STATUSES.includes(h.toStatus) ? "warning" : h.toStatus === "APPROVED" ? "success" : "info") as
      | "warning"
      | "success"
      | "info",
  }));

  return (
    <div>
      <PageHeader
        title={idea.title}
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "محفظة الأفكار", href: "/org/ideas" }, { label: idea.title }]}
        actions={
          <>
            {idea.status === "PENDING_DECISION" && (
              <Link href={`/org/decisions/${idea.id}`}>
                <Button icon={<Gavel size={16} />}>الانتقال لاتخاذ القرار</Button>
              </Link>
            )}
            {idea.status === "APPROVED" && (
              <Link href={`/org/decisions/${idea.id}`}>
                <Button icon={<FolderKanban size={16} />} variant="secondary">
                  تحويل إلى مشروع
                </Button>
              </Link>
            )}
            {canWithdraw && (
              <Button variant="outline" icon={<Ban size={16} />} onClick={() => setWithdrawOpen(true)}>
                سحب الفكرة
              </Button>
            )}
          </>
        }
      />

      <Card className="mb-5">
        <p className="mb-3 text-xs font-semibold text-[var(--color-ink-soft)]">مسار دورة حياة الفكرة</p>
        <LifecyclePath
          steps={IDEA_LIFECYCLE_ORDER.filter((s) => !["RETURNED_FOR_REVIEW", "DEFERRED", "NOT_PURSUED", "WITHDRAWN"].includes(s)).map((s) => IDEA_STATUS_LABELS[s])}
          activeIndex={
            isTerminal
              ? IDEA_LIFECYCLE_ORDER.filter((s) => !["RETURNED_FOR_REVIEW", "DEFERRED", "NOT_PURSUED", "WITHDRAWN"].includes(s)).length
              : IDEA_LIFECYCLE_ORDER.filter((s) => !["RETURNED_FOR_REVIEW", "DEFERRED", "NOT_PURSUED", "WITHDRAWN"].includes(s)).indexOf(idea.status)
          }
          isTerminalOffPath={isTerminal}
        />
        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs text-[var(--color-ink-soft)]">الحالة الحالية:</span>
          <StatusBadge label={IDEA_STATUS_LABELS[idea.status]} tone={IDEA_STATUS_TONE[idea.status]} />
          {idea.status === "NEEDS_INFORMATION" && (
            <span className="text-xs text-[var(--color-warning)]">بانتظار استكمال المعلومات من مقدّم الفكرة</span>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <h2 className="font-display text-base font-bold text-[var(--color-ink)]">وصف الفكرة</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">{idea.description}</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-1">
              <DetailBlock title="المشكلة / الفرصة" content={idea.problemStatement} />
              <DetailBlock title="الحل المقترح" content={idea.proposedSolution} />
              <DetailBlock title="الأثر المتوقع" content={idea.expectedImpact} />
            </div>
          </Card>

          {evaluation && (
            <Card>
              <h2 className="font-display text-base font-bold text-[var(--color-ink)]">نتائج التقييم</h2>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <ScoreBlock label="مواءمة استراتيجية" score={evaluation.strategicAlignmentScore} />
                <ScoreBlock label="قابلية التطبيق" score={evaluation.feasibilityScore} />
                <ScoreBlock label="جاهزية الموارد" score={evaluation.resourceReadinessScore} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-soft)]">{evaluation.notes}</p>
              <p className="mt-2 text-xs text-[var(--color-ink-soft)]">
                قيّمها {users.find((u) => u.id === evaluation.evaluatorId)?.fullName} بتاريخ {formatDate(evaluation.submittedAt)}
              </p>
            </Card>
          )}

          {recommendation && (
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--color-ink)]">التوصية</h2>
                <Badge tone="beacon">{RECOMMENDATION_TYPE_LABELS[recommendation.recommendationType]}</Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">{recommendation.summary}</p>
              <p className="mt-2 text-xs text-[var(--color-ink-soft)]">
                رفعها {users.find((u) => u.id === recommendation.submittedBy)?.fullName} بتاريخ {formatDate(recommendation.submittedAt)}
              </p>
            </Card>
          )}

          {decision && (
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--color-ink)]">القرار النهائي</h2>
                <StatusBadge
                  label={DECISION_TYPE_LABELS[decision.decisionType]}
                  tone={decision.decisionType === "APPROVE" ? "success" : decision.decisionType === "NOT_PURSUE" ? "danger" : "warning"}
                />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">
                <span className="font-medium text-[var(--color-ink)]">سبب القرار: </span>
                {decision.reason}
              </p>
              <p className="mt-2 text-xs text-[var(--color-ink-soft)]">
                اتخذه {users.find((u) => u.id === decision.decidedBy)?.fullName} بتاريخ {formatDate(decision.decidedAt)}
              </p>
            </Card>
          )}

          {idea.withdrawalReason && (
            <Card className="border-[var(--color-danger)]/20 bg-[var(--color-danger-soft)]/40">
              <h2 className="font-display text-base font-bold text-[var(--color-danger)]">سبب سحب الفكرة</h2>
              <p className="mt-2 text-sm text-[var(--color-ink-soft)]">{idea.withdrawalReason}</p>
            </Card>
          )}

          <Card>
            <h2 className="font-display text-base font-bold text-[var(--color-ink)]">سجل الحالة والقرارات</h2>
            <div className="mt-4">
              <Timeline events={historyEvents} />
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-[var(--color-ink)]">معلومات الفكرة</h2>
            <InfoRow label="التصنيف" value={category?.name ?? "—"} />
            <InfoRow label="تاريخ التقديم" value={formatDate(idea.submittedAt)} />
            <InfoRow label="آخر تحديث" value={formatDate(idea.updatedAt)} />
            {goals.length > 0 && (
              <div className="py-2">
                <p className="mb-1.5 text-xs text-[var(--color-ink-soft)]">الأهداف الاستراتيجية</p>
                <div className="flex flex-wrap gap-1.5">
                  {goals.map((g) => (
                    <Badge key={g.id} tone="beacon">{g.name}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-[var(--color-ink)]">مقدّم الفكرة</h2>
            {submitter && (
              <div className="flex items-center gap-3">
                <Avatar name={submitter.fullName} size={40} />
                <div>
                  <Link href={`/org/users/${submitter.id}`} className="text-sm font-medium text-[var(--color-ink)] hover:underline">
                    {submitter.fullName}
                  </Link>
                  <p className="text-xs text-[var(--color-ink-soft)]">{submitter.jobTitle}</p>
                </div>
              </div>
            )}
            <Badge tone={idea.submitterType === "INTERNAL" ? "primary" : "beacon"} className="mt-3">
              {SUBMITTER_TYPE_LABELS[idea.submitterType]}
            </Badge>
          </Card>

          <Card>
            <h2 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold text-[var(--color-ink)]">
              <Paperclip size={14} /> المرفقات
            </h2>
            {idea.attachments.length === 0 ? (
              <p className="text-xs text-[var(--color-ink-soft)]">لا توجد مرفقات لهذه الفكرة.</p>
            ) : (
              <div className="space-y-2">
                {idea.attachments.map((att) => (
                  <div key={att.id} className="flex items-center gap-2.5 rounded-lg border border-[var(--color-border-soft)] p-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <FileText size={14} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[var(--color-ink)]">{att.fileName}</p>
                      <p className="text-[10px] text-[var(--color-ink-soft)]">{att.sizeKb} KB</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <WithdrawModal
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        onSubmit={(reason) => {
          withdrawIdea(idea.id, reason);
          show("تم سحب الفكرة", "danger");
          setWithdrawOpen(false);
        }}
      />
    </div>
  );
}

function DetailBlock({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[var(--color-ink-soft)]">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink)]">{content}</p>
    </div>
  );
}

function ScoreBlock({ label, score }: { label: string; score: number }) {
  return (
    <div className="rounded-xl border border-[var(--color-border-soft)] p-3 text-center">
      <p className="font-mono-num text-xl font-bold text-[var(--color-primary)]">{score}/5</p>
      <p className="mt-1 text-[11px] text-[var(--color-ink-soft)]">{label}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--color-border-soft)] py-2 last:border-0">
      <span className="text-xs text-[var(--color-ink-soft)]">{label}</span>
      <span className="text-xs font-medium text-[var(--color-ink)]">{value}</span>
    </div>
  );
}

function WithdrawModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!reason.trim()) {
      setError("الرجاء توضيح سبب سحب الفكرة.");
      return;
    }
    onSubmit(reason);
    setReason("");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="سحب الفكرة"
      description="سيتم توثيق سبب السحب، وستبقى الفكرة محفوظة في السجل دون حذف."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button variant="danger" onClick={submit}>تأكيد سحب الفكرة</Button>
        </>
      }
    >
      <FormField label="سبب السحب" required error={error}>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="اذكر سبب سحب هذه الفكرة..." />
      </FormField>
    </Modal>
  );
}
