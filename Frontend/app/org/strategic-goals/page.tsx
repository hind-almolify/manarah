"use client";

import React, { useState } from "react";
import { Plus, Pencil, Target } from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, EmptyState } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import type { StrategicGoal } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function StrategicGoalsPage() {
  const { strategicGoals, categories, ideas, addStrategicGoal, updateStrategicGoal } = useAppData();
  const { show } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StrategicGoal | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div>
      <PageHeader
        title="الأهداف الاستراتيجية"
        description="ربط الأفكار والتصنيفات بأولويات الجهة الاستراتيجية لضمان المواءمة."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "الأهداف الاستراتيجية" }]}
        actions={
          <Button icon={<Plus size={16} />} onClick={() => { setEditing(null); setModalOpen(true); }}>
            إضافة هدف استراتيجي
          </Button>
        }
      />

      {strategicGoals.length === 0 ? (
        <EmptyState icon={Target} title="لا توجد أهداف استراتيجية مضافة بعد" />
      ) : (
        <div className="flex flex-col gap-3">
          {strategicGoals.map((g) => {
            const linkedCategories = categories.filter((c) => c.strategicGoalId === g.id);
            const linkedIdeas = ideas.filter((i) => i.strategicGoalIds.includes(g.id));
            const isOpen = expanded === g.id;
            return (
              <Card key={g.id}>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-display font-bold text-[var(--color-ink)]">{g.name}</p>
                      <StatusBadge label={g.status === "ACTIVE" ? "نشط" : "مؤرشف"} tone={g.status === "ACTIVE" ? "success" : "neutral"} />
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-soft)]">{g.description}</p>
                    <p className="mt-2 text-xs text-[var(--color-ink-soft)]">أُضيف بتاريخ {formatDate(g.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-center">
                      <p className="font-mono-num text-xl font-bold text-[var(--color-primary)]">{linkedIdeas.length}</p>
                      <p className="text-[10px] text-[var(--color-ink-soft)]">فكرة مرتبطة</p>
                    </div>
                    <Button variant="outline" size="sm" icon={<Pencil size={13} />} onClick={() => { setEditing(g); setModalOpen(true); }}>
                      تعديل
                    </Button>
                  </div>
                </div>

                <button
                  onClick={() => setExpanded(isOpen ? null : g.id)}
                  className="mt-3 text-xs font-medium text-[var(--color-primary)] hover:underline"
                >
                  {isOpen ? "إخفاء التفاصيل" : `عرض التصنيفات والأفكار المرتبطة (${linkedCategories.length} تصنيف)`}
                </button>

                {isOpen && (
                  <div className="mt-3 grid grid-cols-1 gap-4 border-t border-[var(--color-border-soft)] pt-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs font-semibold text-[var(--color-ink-soft)]">التصنيفات المرتبطة</p>
                      {linkedCategories.length === 0 ? (
                        <p className="text-xs text-[var(--color-ink-soft)]">لا توجد تصنيفات مرتبطة.</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {linkedCategories.map((c) => (
                            <StatusBadge key={c.id} label={c.name} tone="primary" />
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold text-[var(--color-ink-soft)]">أحدث الأفكار المرتبطة</p>
                      {linkedIdeas.length === 0 ? (
                        <p className="text-xs text-[var(--color-ink-soft)]">لا توجد أفكار مرتبطة حتى الآن.</p>
                      ) : (
                        <ul className="space-y-1.5">
                          {linkedIdeas.slice(0, 4).map((i) => (
                            <li key={i.id}>
                              <a href={`/org/ideas/${i.id}`} className="text-xs text-[var(--color-primary)] hover:underline">
                                {i.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <GoalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        onSubmit={(data) => {
          if (editing) {
            updateStrategicGoal(editing.id, data);
            show("تم تحديث الهدف الاستراتيجي");
          } else {
            addStrategicGoal({ ...data, status: "ACTIVE" });
            show("تمت إضافة الهدف الاستراتيجي بنجاح");
          }
          setModalOpen(false);
        }}
      />
    </div>
  );
}

function GoalModal({
  open,
  onClose,
  editing,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  editing: StrategicGoal | null;
  onSubmit: (data: { name: string; description: string }) => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "تعديل الهدف الاستراتيجي" : "إضافة هدف استراتيجي"}
      key={open ? editing?.id ?? "new" : "closed"}
    >
      <GoalForm editing={editing} onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}

function GoalForm({
  editing,
  onClose,
  onSubmit,
}: {
  editing: StrategicGoal | null;
  onClose: () => void;
  onSubmit: (data: { name: string; description: string }) => void;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [error, setError] = useState("");

  const submit = () => {
    if (!name.trim()) {
      setError("اسم الهدف مطلوب.");
      return;
    }
    onSubmit({ name, description });
  };

  return (
    <div className="flex flex-col gap-4">
      <FormField label="اسم الهدف الاستراتيجي" required error={error}>
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </FormField>
      <FormField label="الوصف">
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
      </FormField>
      <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border-soft)] pt-4">
        <Button variant="outline" onClick={onClose}>إلغاء</Button>
        <Button onClick={submit}>{editing ? "حفظ التعديلات" : "إضافة الهدف"}</Button>
      </div>
    </div>
  );
}
