"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Archive, Plus, Send, Lightbulb } from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, EmptyState, Avatar } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { LifecyclePath, Timeline } from "@/components/ui/timeline";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import { FormField, Textarea, Select, Input } from "@/components/ui/form";
import { PROJECT_LIFECYCLE_ORDER } from "@/lib/types";
import type { ProjectStatus } from "@/lib/types";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_TONE, formatDate, formatDateTime } from "@/lib/utils";

const FORWARD_STATUSES = PROJECT_LIFECYCLE_ORDER.filter((s) => !["BLOCKED", "ON_HOLD", "ARCHIVED"].includes(s));

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const {
    projects,
    ideas,
    users,
    projectMembers,
    projectRequirements,
    projectUpdates,
    updateProjectStatus,
    addProjectRequirement,
    updateProjectRequirement,
    addProjectUpdateNote,
    archiveProject,
  } = useAppData();
  const { show } = useToast();

  const [tab, setTab] = useState("overview");
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [noteText, setNoteText] = useState("");

  const project = projects.find((p) => p.id === id);
  const idea = ideas.find((i) => i.id === project?.ideaId);
  const owner = users.find((u) => u.id === project?.ownerId);
  const members = useMemo(() => projectMembers.filter((m) => m.projectId === id), [projectMembers, id]);
  const requirements = useMemo(() => projectRequirements.filter((r) => r.projectId === id), [projectRequirements, id]);
  const updates = useMemo(
    () => [...projectUpdates.filter((u) => u.projectId === id)].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [projectUpdates, id]
  );

  if (!project) {
    return (
      <EmptyState title="المشروع غير موجود" action={<Button variant="outline" onClick={() => router.push("/org/projects")}>العودة لمحفظة المشاريع</Button>} />
    );
  }

  const isArchived = project.status === "ARCHIVED" || project.status === "CLOSED";
  const stepIndex = Math.max(0, FORWARD_STATUSES.indexOf(project.status));

  const timelineEvents = updates.map((u) => ({
    id: u.id,
    title:
      u.updateType === "STATUS_CHANGE" ? "تحديث الحالة" : u.updateType === "MILESTONE" ? "إنجاز رئيسي" : u.updateType === "TIMELINE_CHANGE" ? "تحديث الجدول الزمني" : "ملاحظة",
    description: u.content,
    timestamp: formatDateTime(u.createdAt),
    tone: (u.updateType === "MILESTONE" ? "success" : u.updateType === "STATUS_CHANGE" ? "info" : "neutral") as "success" | "info" | "neutral",
  }));

  return (
    <div>
      <PageHeader
        title={project.name}
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "محفظة المشاريع", href: "/org/projects" }, { label: project.name }]}
        actions={
          !isArchived && (
            <>
              <Button variant="outline" onClick={() => setStatusModalOpen(true)}>تحديث الحالة</Button>
              {project.status === "COMPLETED" && (
                <Button variant="danger" icon={<Archive size={15} />} onClick={() => setArchiveConfirmOpen(true)}>
                  إغلاق وأرشفة
                </Button>
              )}
            </>
          )
        }
      />

      <Card className="mb-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-[var(--color-ink-soft)]">مسار دورة حياة المشروع</p>
          <StatusBadge label={PROJECT_STATUS_LABELS[project.status]} tone={PROJECT_STATUS_TONE[project.status]} />
        </div>
        <LifecyclePath
          steps={FORWARD_STATUSES.map((s) => PROJECT_STATUS_LABELS[s])}
          activeIndex={FORWARD_STATUSES.includes(project.status) ? stepIndex : FORWARD_STATUSES.length}
          isTerminalOffPath={["BLOCKED", "ON_HOLD"].includes(project.status)}
        />
        <div className="mt-4 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-sunken)]">
            <div className="h-full rounded-full bg-[var(--color-beacon)]" style={{ width: `${project.progress}%` }} />
          </div>
          <span className="font-mono-num text-sm font-semibold text-[var(--color-ink)]">{project.progress}%</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card padded={false}>
            <div className="px-2">
              <Tabs
                tabs={[
                  { id: "overview", label: "نظرة عامة" },
                  { id: "requirements", label: "المتطلبات", count: requirements.length },
                  { id: "updates", label: "سجل التحديثات", count: updates.length },
                ]}
                onChange={setTab}
              />
            </div>
            <div className="p-5">
              {tab === "overview" && (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-[var(--color-ink-soft)]">{project.description}</p>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <InfoBlock label="تاريخ البدء" value={formatDate(project.startDate)} />
                    <InfoBlock label="تاريخ الإنجاز المتوقع" value={formatDate(project.expectedCompletionDate)} />
                    {project.actualCompletionDate && <InfoBlock label="تاريخ الإنجاز الفعلي" value={formatDate(project.actualCompletionDate)} />}
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-[var(--color-ink-soft)]">أعضاء فريق المشروع</p>
                    <div className="flex flex-wrap gap-2">
                      {members.map((m) => {
                        const u = users.find((x) => x.id === m.userId);
                        if (!u) return null;
                        return (
                          <div key={m.id} className="flex items-center gap-2 rounded-full border border-[var(--color-border-soft)] py-1 pr-1 pl-3">
                            <Avatar name={u.fullName} size={26} />
                            <span className="text-xs text-[var(--color-ink)]">{u.fullName}</span>
                            <Badge tone="neutral" className="text-[10px]">{m.roleInProject}</Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {idea && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-[var(--color-ink-soft)]">الفكرة الأصلية</p>
                      <Link href={`/org/ideas/${idea.id}`} className="flex items-center gap-2 rounded-xl border border-[var(--color-border-soft)] p-3 hover:bg-[var(--color-surface-sunken)]/50">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                          <Lightbulb size={14} />
                        </span>
                        <span className="text-sm text-[var(--color-ink)] hover:underline">{idea.title}</span>
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {tab === "requirements" && (
                <div>
                  <div className="mb-3 flex justify-end">
                    <Button size="sm" variant="outline" icon={<Plus size={13} />} onClick={() => setReqModalOpen(true)}>
                      إضافة متطلب
                    </Button>
                  </div>
                  {requirements.length === 0 ? (
                    <EmptyState title="لا توجد متطلبات مضافة بعد" />
                  ) : (
                    <div className="space-y-2.5">
                      {requirements.map((r) => (
                        <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border-soft)] p-3">
                          <div>
                            <p className="text-sm font-medium text-[var(--color-ink)]">{r.title}</p>
                            <p className="mt-0.5 text-xs text-[var(--color-ink-soft)]">{r.description}</p>
                            {r.dueDate && <p className="mt-1 text-[11px] text-[var(--color-ink-soft)]">الموعد المستهدف: {formatDate(r.dueDate)}</p>}
                          </div>
                          <Select
                            value={r.status}
                            onChange={(e) => updateProjectRequirement(r.id, { status: e.target.value as typeof r.status })}
                            className="w-36 shrink-0"
                          >
                            <option value="PENDING">قيد الانتظار</option>
                            <option value="IN_PROGRESS">قيد التنفيذ</option>
                            <option value="DONE">مكتمل</option>
                          </Select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "updates" && (
                <div>
                  <div className="mb-4 flex gap-2">
                    <Input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="أضف ملاحظة أو مستجدًا على المشروع..." />
                    <Button
                      icon={<Send size={14} />}
                      onClick={() => {
                        if (!noteText.trim()) return;
                        addProjectUpdateNote(project.id, noteText);
                        setNoteText("");
                        show("تمت إضافة الملاحظة");
                      }}
                    >
                      إضافة
                    </Button>
                  </div>
                  {timelineEvents.length === 0 ? <EmptyState title="لا توجد تحديثات مسجّلة بعد" /> : <Timeline events={timelineEvents} />}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-[var(--color-ink)]">مالك المشروع</h2>
            {owner && (
              <div className="flex items-center gap-3">
                <Avatar name={owner.fullName} size={40} />
                <div>
                  <Link href={`/org/users/${owner.id}`} className="text-sm font-medium text-[var(--color-ink)] hover:underline">
                    {owner.fullName}
                  </Link>
                  <p className="text-xs text-[var(--color-ink-soft)]">{owner.jobTitle}</p>
                </div>
              </div>
            )}
          </Card>
          <Card>
            <h2 className="mb-3 font-display text-sm font-bold text-[var(--color-ink)]">ملخص المتطلبات</h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              <MiniStat label="مكتمل" value={requirements.filter((r) => r.status === "DONE").length} tone="success" />
              <MiniStat label="قيد التنفيذ" value={requirements.filter((r) => r.status === "IN_PROGRESS").length} tone="info" />
              <MiniStat label="قيد الانتظار" value={requirements.filter((r) => r.status === "PENDING").length} tone="neutral" />
            </div>
          </Card>
        </div>
      </div>

      <StatusUpdateModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        current={project.status}
        onSubmit={(status, note) => {
          updateProjectStatus(project.id, status, note);
          show("تم تحديث حالة المشروع");
          setStatusModalOpen(false);
        }}
      />

      <AddRequirementModal
        open={reqModalOpen}
        onClose={() => setReqModalOpen(false)}
        onSubmit={(title, description, dueDate) => {
          addProjectRequirement(project.id, title, description, dueDate || undefined);
          setReqModalOpen(false);
          show("تمت إضافة المتطلب");
        }}
      />

      <ConfirmDialog
        open={archiveConfirmOpen}
        onClose={() => setArchiveConfirmOpen(false)}
        onConfirm={() => {
          archiveProject(project.id);
          show("تم إغلاق وأرشفة المشروع");
          setArchiveConfirmOpen(false);
        }}
        title="إغلاق وأرشفة المشروع"
        description="سيصبح المشروع للقراءة فقط بعد الأرشفة، مع بقاء جميع سجلاته محفوظة."
        confirmLabel="أرشفة المشروع"
      />
    </div>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[var(--color-surface-sunken)]/60 p-2.5">
      <p className="text-[var(--color-ink-soft)]">{label}</p>
      <p className="mt-0.5 font-medium text-[var(--color-ink)]">{value}</p>
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: number; tone: "success" | "info" | "neutral" }) {
  const toneClass = tone === "success" ? "text-[var(--color-success)]" : tone === "info" ? "text-[var(--color-info)]" : "text-[var(--color-ink-soft)]";
  return (
    <div className="rounded-xl border border-[var(--color-border-soft)] p-2.5">
      <p className={`font-mono-num text-lg font-bold ${toneClass}`}>{value}</p>
      <p className="text-[10px] text-[var(--color-ink-soft)]">{label}</p>
    </div>
  );
}

function StatusUpdateModal({
  open,
  onClose,
  current,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  current: ProjectStatus;
  onSubmit: (status: ProjectStatus, note?: string) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="تحديث حالة المشروع" key={open ? current : "closed"}>
      <StatusUpdateForm current={current} onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}

function StatusUpdateForm({
  current,
  onClose,
  onSubmit,
}: {
  current: ProjectStatus;
  onClose: () => void;
  onSubmit: (status: ProjectStatus, note?: string) => void;
}) {
  const [status, setStatus] = useState<ProjectStatus>(current);
  const [note, setNote] = useState("");

  return (
    <div className="flex flex-col gap-4">
      <FormField label="الحالة الجديدة">
        <Select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
          {PROJECT_LIFECYCLE_ORDER.map((s) => (
            <option key={s} value={s}>
              {PROJECT_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="ملاحظة (اختياري)">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="أضف سياقًا حول سبب هذا التحديث..." />
      </FormField>
      <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border-soft)] pt-4">
        <Button variant="outline" onClick={onClose}>إلغاء</Button>
        <Button onClick={() => onSubmit(status, note)}>حفظ التحديث</Button>
      </div>
    </div>
  );
}

function AddRequirementModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string, dueDate: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!title.trim()) {
      setError("عنوان المتطلب مطلوب.");
      return;
    }
    onSubmit(title, description, dueDate);
    setTitle("");
    setDescription("");
    setDueDate("");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="إضافة متطلب جديد"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button onClick={submit}>إضافة</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField label="عنوان المتطلب" required error={error}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </FormField>
        <FormField label="الوصف">
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </FormField>
        <FormField label="الموعد المستهدف">
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </FormField>
      </div>
    </Modal>
  );
}
