"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  RotateCcw,
  PauseCircle,
  XCircle,
  FolderKanban,
  RefreshCcw,
} from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, EmptyState, Avatar } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import { FormField, Textarea, Input, Select } from "@/components/ui/form";
import type { DecisionType } from "@/lib/types";
import {
  IDEA_STATUS_LABELS,
  IDEA_STATUS_TONE,
  DECISION_TYPE_LABELS,
  RECOMMENDATION_TYPE_LABELS,
  formatDate,
} from "@/lib/utils";

const DECISION_OPTIONS: { type: DecisionType; label: string; icon: typeof CheckCircle2; variant: "primary" | "outline" | "danger" }[] = [
  { type: "APPROVE", label: "اعتماد الفكرة", icon: CheckCircle2, variant: "primary" },
  { type: "RETURN_FOR_REVIEW", label: "إعادة للمراجعة", icon: RotateCcw, variant: "outline" },
  { type: "DEFER", label: "تأجيل القرار", icon: PauseCircle, variant: "outline" },
  { type: "NOT_PURSUE", label: "عدم المتابعة", icon: XCircle, variant: "danger" },
];

export default function DecisionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { ideas, categories, users, evaluations, recommendations, decisions, projects, makeDecision, reopenIdea, convertToProject } =
    useAppData();
  const { show } = useToast();

  const [pendingDecision, setPendingDecision] = useState<DecisionType | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);

  const idea = ideas.find((i) => i.id === id);
  const evaluation = evaluations.find((e) => e.ideaId === id);
  const recommendation = recommendations.find((r) => r.ideaId === id);
  const decision = decisions.find((d) => d.ideaId === id);
  const project = projects.find((p) => p.ideaId === id);

  if (!idea) {
    return (
      <EmptyState
        title="الفكرة غير موجودة"
        action={<Button variant="outline" onClick={() => router.push("/org/decisions")}>العودة لقائمة القرارات</Button>}
      />
    );
  }

  const category = categories.find((c) => c.id === idea.categoryId);
  const submitter = users.find((u) => u.id === idea.submitterId);

  const openDecisionFlow = (type: DecisionType) => {
    setPendingDecision(type);
    setReason("");
    setReasonError("");
  };

  const proceedToConfirm = () => {
    if (!reason.trim()) {
      setReasonError("يجب توثيق سبب القرار قبل المتابعة.");
      return;
    }
    setReasonError("");
    setConfirmOpen(true);
  };

  const confirmDecision = () => {
    if (pendingDecision) {
      makeDecision(idea.id, pendingDecision, reason);
      show("تم اتخاذ القرار وتوثيقه، وسيتم إشعار الأطراف المعنية");
    }
    setConfirmOpen(false);
    setPendingDecision(null);
  };

  return (
    <div>
      <PageHeader
        title={`قرار الجهة: ${idea.title}`}
        breadcrumbs={[
          { label: "لوحة التحكم", href: "/org/dashboard" },
          { label: "قائمة القرارات", href: "/org/decisions" },
          { label: idea.title },
        ]}
        actions={<StatusBadge label={IDEA_STATUS_LABELS[idea.status]} tone={IDEA_STATUS_TONE[idea.status]} />}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <h2 className="font-display text-base font-bold text-[var(--color-ink)]">ملخص الفكرة</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">{idea.description}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="primary">{category?.name}</Badge>
              <Badge tone="neutral">قُدّمت في {formatDate(idea.submittedAt)}</Badge>
            </div>
            <Link href={`/org/ideas/${idea.id}`} className="mt-3 inline-block text-xs font-medium text-[var(--color-primary)] hover:underline">
              عرض تفاصيل الفكرة كاملة ←
            </Link>
          </Card>

          {evaluation ? (
            <Card>
              <h2 className="font-display text-base font-bold text-[var(--color-ink)]">نتائج التقييم</h2>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <ScoreBlock label="مواءمة استراتيجية" score={evaluation.strategicAlignmentScore} />
                <ScoreBlock label="قابلية التطبيق" score={evaluation.feasibilityScore} />
                <ScoreBlock label="جاهزية الموارد" score={evaluation.resourceReadinessScore} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-soft)]">{evaluation.notes}</p>
            </Card>
          ) : (
            <Card>
              <EmptyState title="لم يتم إجراء تقييم رسمي لهذه الفكرة بعد" />
            </Card>
          )}

          {recommendation && (
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--color-ink)]">توصية أخصائي الابتكار</h2>
                <Badge tone="beacon">{RECOMMENDATION_TYPE_LABELS[recommendation.recommendationType]}</Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">{recommendation.summary}</p>
              <p className="mt-2 text-xs text-[var(--color-ink-soft)]">
                رفعها {users.find((u) => u.id === recommendation.submittedBy)?.fullName} بتاريخ {formatDate(recommendation.submittedAt)}
              </p>
            </Card>
          )}

          {/* Decision action panel */}
          {idea.status === "PENDING_DECISION" && (
            <Card className="border-[var(--color-beacon)]/30 bg-[var(--color-beacon-soft)]/25">
              <h2 className="font-display text-base font-bold text-[var(--color-ink)]">اتخاذ القرار</h2>
              <p className="mt-1 text-xs text-[var(--color-ink-soft)]">اختر أحد الإجراءات التالية بشأن هذه الفكرة.</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {DECISION_OPTIONS.map((opt) => (
                  <Button key={opt.type} variant={opt.variant} icon={<opt.icon size={15} />} onClick={() => openDecisionFlow(opt.type)}>
                    {opt.label}
                  </Button>
                ))}
              </div>
            </Card>
          )}

          {idea.status === "DEFERRED" && (
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--color-ink)]">الفكرة مؤجَّلة حاليًا</h2>
                  <p className="mt-1 text-xs text-[var(--color-ink-soft)]">يمكنك إعادة فتحها لاتخاذ قرار جديد بشأنها.</p>
                </div>
                <Button
                  variant="outline"
                  icon={<RefreshCcw size={15} />}
                  onClick={() => {
                    reopenIdea(idea.id);
                    show("تمت إعادة فتح الفكرة، وأصبحت بانتظار قرار جديد");
                  }}
                >
                  إعادة فتح الفكرة
                </Button>
              </div>
            </Card>
          )}

          {idea.status === "APPROVED" && !project && (
            <Card className="border-[var(--color-success)]/25 bg-[var(--color-success-soft)]/30">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--color-ink)]">الفكرة معتمدة</h2>
                  <p className="mt-1 text-xs text-[var(--color-ink-soft)]">حوّل الفكرة إلى مشروع لبدء مرحلة التنفيذ رسميًا.</p>
                </div>
                <Button icon={<FolderKanban size={15} />} onClick={() => setConvertOpen(true)}>
                  تحويل إلى مشروع
                </Button>
              </div>
            </Card>
          )}

          {idea.status === "APPROVED" && project && (
            <Card>
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--color-ink)]">تم إنشاء مشروع من هذه الفكرة بالفعل.</p>
                <Link href={`/org/projects/${project.id}`}>
                  <Button variant="outline" size="sm" icon={<FolderKanban size={14} />}>عرض المشروع</Button>
                </Link>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-[var(--color-ink)]">مقدّم الفكرة</h2>
            {submitter && (
              <div className="flex items-center gap-3">
                <Avatar name={submitter.fullName} size={40} />
                <div>
                  <p className="text-sm font-medium text-[var(--color-ink)]">{submitter.fullName}</p>
                  <p className="text-xs text-[var(--color-ink-soft)]">{submitter.jobTitle}</p>
                </div>
              </div>
            )}
          </Card>

          {decision && (
            <Card>
              <h2 className="mb-2 font-display text-sm font-bold text-[var(--color-ink)]">آخر قرار مُتخذ</h2>
              <StatusBadge
                label={DECISION_TYPE_LABELS[decision.decisionType]}
                tone={decision.decisionType === "APPROVE" ? "success" : decision.decisionType === "NOT_PURSUE" ? "danger" : "warning"}
              />
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-soft)]">{decision.reason}</p>
              <p className="mt-2 text-[11px] text-[var(--color-ink-soft)]">{formatDate(decision.decidedAt)}</p>
            </Card>
          )}
        </div>
      </div>

      {/* Decision reason modal */}
      <Modal
        open={!!pendingDecision}
        onClose={() => setPendingDecision(null)}
        title={pendingDecision ? `${DECISION_OPTIONS.find((o) => o.type === pendingDecision)?.label}` : ""}
        description="يجب توثيق سبب هذا القرار ليكون مسار الحوكمة واضحًا وقابلًا للمراجعة."
        footer={
          <>
            <Button variant="outline" onClick={() => setPendingDecision(null)}>إلغاء</Button>
            <Button onClick={proceedToConfirm}>متابعة</Button>
          </>
        }
      >
        <FormField label="سبب القرار" required error={reasonError}>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="وضّح الأساس الذي استند إليه القرار..." />
        </FormField>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmDecision}
        tone={pendingDecision === "NOT_PURSUE" ? "danger" : "primary"}
        title="تأكيد اتخاذ القرار"
        description="سيتم تحديث حالة الفكرة فورًا، وتوثيق القرار في السجل، وإشعار الأطراف المعنية تلقائيًا."
        confirmLabel="تأكيد القرار"
      />

      <ConvertToProjectModal
        open={convertOpen}
        onClose={() => setConvertOpen(false)}
        ideaTitle={idea.title}
        users={users}
        onSubmit={(input) => {
          const projectId = convertToProject(idea.id, input);
          show("تم إنشاء المشروع بنجاح");
          setConvertOpen(false);
          router.push(`/org/projects/${projectId}`);
        }}
      />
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

function ConvertToProjectModal({
  open,
  onClose,
  ideaTitle,
  users,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  ideaTitle: string;
  users: { id: string; fullName: string }[];
  onSubmit: (input: { name: string; description: string; ownerId: string; startDate: string; expectedCompletionDate: string }) => void;
}) {
  const [name, setName] = useState(ideaTitle);
  const [description, setDescription] = useState("");
  const [ownerId, setOwnerId] = useState(users[0]?.id ?? "");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expectedCompletionDate, setExpectedCompletionDate] = useState(() =>
    new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10)
  );
  const [error, setError] = useState("");

  const submit = () => {
    if (!name.trim() || !ownerId) {
      setError("الرجاء تعبئة اسم المشروع وتحديد مالكه.");
      return;
    }
    onSubmit({ name, description, ownerId, startDate, expectedCompletionDate });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تحويل الفكرة إلى مشروع"
      description="سيتم إنشاء مشروع جديد مرتبط بهذه الفكرة، ويمكنك استكمال خطة العمل لاحقًا."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button onClick={submit}>إنشاء المشروع</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {error && <p className="text-xs font-medium text-[var(--color-danger)]">{error}</p>}
        <FormField label="اسم المشروع" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>
        <FormField label="وصف مختصر لخطة التنفيذ الأولية">
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </FormField>
        <FormField label="مالك المشروع" required hint="يقترح النظام أطرافًا معنية بناءً على فريق الابتكار.">
          <Select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.fullName}
              </option>
            ))}
          </Select>
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="تاريخ البدء">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </FormField>
          <FormField label="تاريخ الإنجاز المتوقع">
            <Input type="date" value={expectedCompletionDate} onChange={(e) => setExpectedCompletionDate(e.target.value)} />
          </FormField>
        </div>
      </div>
    </Modal>
  );
}
