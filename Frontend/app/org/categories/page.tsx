"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Tags } from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, EmptyState } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea, Select } from "@/components/ui/form";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import type { IdeaCategory } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function CategoriesPage() {
  const { categories, strategicGoals, addCategory, updateCategory, deleteCategory } = useAppData();
  const { show } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<IdeaCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IdeaCategory | null>(null);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (c: IdeaCategory) => {
    setEditing(c);
    setModalOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="التصنيفات"
        description="إدارة تصنيفات الأفكار الخاصة بالجهة وربطها بالأهداف الاستراتيجية."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "التصنيفات" }]}
        actions={
          <Button icon={<Plus size={16} />} onClick={openAdd}>
            إضافة تصنيف
          </Button>
        }
      />

      {categories.length === 0 ? (
        <EmptyState icon={Tags} title="لا توجد تصنيفات بعد" description="أضف أول تصنيف لتنظيم الأفكار المقدَّمة داخل الجهة." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const goal = strategicGoals.find((g) => g.id === c.strategicGoalId);
            return (
              <Card key={c.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-[var(--color-ink)]">{c.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-soft)]">{c.description}</p>
                  </div>
                  <StatusBadge label={c.status === "ACTIVE" ? "مفعّل" : "غير مفعّل"} tone={c.status === "ACTIVE" ? "success" : "neutral"} />
                </div>
                {goal && <Badge tone="beacon">مرتبط بهدف: {goal.name}</Badge>}
                <div className="flex items-center justify-between border-t border-[var(--color-border-soft)] pt-3 text-xs text-[var(--color-ink-soft)]">
                  <span>{c.relatedIdeasCount} فكرة مرتبطة</span>
                  <span>{formatDate(c.createdAt)}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" icon={<Pencil size={13} />} onClick={() => openEdit(c)} className="flex-1">
                    تعديل
                  </Button>
                  {c.status === "ACTIVE" && (
                    <Button variant="ghost" size="sm" icon={<Trash2 size={13} />} onClick={() => setDeleteTarget(c)} className="text-[var(--color-danger)]">
                      إلغاء التفعيل
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <CategoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        goals={strategicGoals}
        onSubmit={(data) => {
          if (editing) {
            updateCategory(editing.id, data);
            show("تم تحديث بيانات التصنيف");
          } else {
            addCategory({ ...data, status: "ACTIVE" });
            show("تمت إضافة التصنيف بنجاح");
          }
          setModalOpen(false);
        }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteCategory(deleteTarget.id);
            show("تم إلغاء تفعيل التصنيف", "danger");
          }
          setDeleteTarget(null);
        }}
        title={`إلغاء تفعيل "${deleteTarget?.name ?? ""}"`}
        description="لن يظهر هذا التصنيف كخيار جديد عند تقديم الأفكار، وستبقى الأفكار الحالية المرتبطة به دون تغيير."
        confirmLabel="إلغاء التفعيل"
      />
    </div>
  );
}

function CategoryModal({
  open,
  onClose,
  editing,
  goals,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  editing: IdeaCategory | null;
  goals: { id: string; name: string }[];
  onSubmit: (data: { name: string; description: string; strategicGoalId?: string }) => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "تعديل التصنيف" : "إضافة تصنيف جديد"}
      key={open ? editing?.id ?? "new" : "closed"}
    >
      <CategoryForm editing={editing} goals={goals} onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}

function CategoryForm({
  editing,
  goals,
  onClose,
  onSubmit,
}: {
  editing: IdeaCategory | null;
  goals: { id: string; name: string }[];
  onClose: () => void;
  onSubmit: (data: { name: string; description: string; strategicGoalId?: string }) => void;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [goalId, setGoalId] = useState(editing?.strategicGoalId ?? "");
  const [error, setError] = useState("");

  const submit = () => {
    if (!name.trim()) {
      setError("اسم التصنيف مطلوب.");
      return;
    }
    onSubmit({ name, description, strategicGoalId: goalId || undefined });
  };

  return (
    <div className="flex flex-col gap-4">
      <FormField label="اسم التصنيف" required error={error}>
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </FormField>
      <FormField label="الوصف">
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
      </FormField>
      <FormField label="الهدف الاستراتيجي المرتبط" hint="اختياري">
        <Select value={goalId} onChange={(e) => setGoalId(e.target.value)}>
          <option value="">بدون ربط</option>
          {goals.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </Select>
      </FormField>
      <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border-soft)] pt-4">
        <Button variant="outline" onClick={onClose}>إلغاء</Button>
        <Button onClick={submit}>{editing ? "حفظ التعديلات" : "إضافة التصنيف"}</Button>
      </div>
    </div>
  );
}
