"use client";

import React, { useState } from "react";
import { Building2, Workflow, Bell, Save, RotateCcw } from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea, Select, Checkbox } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";

export default function OrganizationSettingsPage() {
  const { orgSettings, updateOrgSettings } = useAppData();
  const { show } = useToast();
  const [form, setForm] = useState(orgSettings);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const dirty = JSON.stringify(form) !== JSON.stringify(orgSettings);

  const patch = (p: Partial<typeof form>) => setForm((f) => ({ ...f, ...p }));
  const patchWorkflow = (p: Partial<typeof form.workflow>) => setForm((f) => ({ ...f, workflow: { ...f.workflow, ...p } }));
  const patchNotif = (p: Partial<typeof form.notificationPreferences>) =>
    setForm((f) => ({ ...f, notificationPreferences: { ...f.notificationPreferences, ...p } }));

  const save = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "اسم الجهة مطلوب.";
    if (!form.contactEmail.includes("@")) errs.contactEmail = "بريد إلكتروني غير صحيح.";
    if (Object.keys(errs).length) {
      setErrors(errs);
      show("تعذّر حفظ الإعدادات، يرجى مراجعة الحقول", "danger");
      return;
    }
    setErrors({});
    updateOrgSettings(form);
    show("تم حفظ إعدادات الجهة بنجاح");
  };

  const cancel = () => {
    setForm(orgSettings);
    setErrors({});
  };

  return (
    <div>
      <PageHeader
        title="إعدادات الجهة"
        description="إدارة الملف التعريفي للجهة، ومسارات العمل، وتفضيلات الإشعارات."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "إعدادات الجهة" }]}
        actions={
          dirty ? (
            <>
              <Button variant="outline" icon={<RotateCcw size={15} />} onClick={cancel}>
                تراجع
              </Button>
              <Button icon={<Save size={15} />} onClick={save}>
                حفظ التغييرات
              </Button>
            </>
          ) : (
            <Badge tone="success">جميع التغييرات محفوظة</Badge>
          )
        }
      />

      <div className="grid grid-cols-1 gap-5">
        <Card>
          <SectionHeader icon={Building2} title="الملف التعريفي للجهة" description="البيانات الأساسية المعروضة عبر المنصة." />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="اسم الجهة" required error={errors.name} className="sm:col-span-2">
              <Input value={form.name} onChange={(e) => patch({ name: e.target.value })} />
            </FormField>
            <FormField label="الوصف" className="sm:col-span-2">
              <Textarea value={form.description} onChange={(e) => patch({ description: e.target.value })} />
            </FormField>
            <FormField label="القطاع">
              <Select value={form.sector} onChange={(e) => patch({ sector: e.target.value })}>
                <option>القطاع الحكومي</option>
                <option>القطاع الخاص</option>
                <option>القطاع غير الربحي</option>
              </Select>
            </FormField>
            <FormField label="حالة الجهة">
              <Select value={form.status} onChange={(e) => patch({ status: e.target.value as "ACTIVE" | "SUSPENDED" })}>
                <option value="ACTIVE">نشطة</option>
                <option value="SUSPENDED">معلَّقة</option>
              </Select>
            </FormField>
            <FormField label="البريد الإلكتروني للتواصل" required error={errors.contactEmail}>
              <Input value={form.contactEmail} onChange={(e) => patch({ contactEmail: e.target.value })} />
            </FormField>
            <FormField label="رقم التواصل">
              <Input value={form.contactPhone} onChange={(e) => patch({ contactPhone: e.target.value })} />
            </FormField>
          </div>
        </Card>

        <Card>
          <SectionHeader icon={Workflow} title="مسارات العمل" description="ضبط قواعد سير عمل الحوكمة الخاصة بالجهة." />
          <div className="mt-4 flex flex-col gap-3.5">
            <Checkbox
              label="اشتراط وجود تقييم قبل اتخاذ القرار على الفكرة"
              checked={form.workflow.requireEvaluationBeforeDecision}
              onChange={(e) => patchWorkflow({ requireEvaluationBeforeDecision: e.target.checked })}
            />
            <Checkbox
              label="السماح بسحب الفكرة بعد اعتمادها"
              checked={form.workflow.allowIdeaWithdrawalAfterApproval}
              onChange={(e) => patchWorkflow({ allowIdeaWithdrawalAfterApproval: e.target.checked })}
            />
            <Checkbox
              label="إشعار الأطراف المعنية تلقائيًا عند اتخاذ القرار"
              checked={form.workflow.autoNotifyStakeholdersOnDecision}
              onChange={(e) => patchWorkflow({ autoNotifyStakeholdersOnDecision: e.target.checked })}
            />
            <FormField label="المهلة الافتراضية لاتخاذ القرار (بالأيام)" hint="تُستخدم لحساب مؤشر «وقت الانتظار» في قائمة القرارات.">
              <Input
                type="number"
                min={1}
                value={form.workflow.defaultDecisionSlaDays}
                onChange={(e) => patchWorkflow({ defaultDecisionSlaDays: Number(e.target.value) })}
                className="max-w-[140px]"
              />
            </FormField>
          </div>
        </Card>

        <Card>
          <SectionHeader icon={Bell} title="تفضيلات الإشعارات" description="التحكم في الأحداث التي تصل كإشعارات داخل المنصة." />
          <div className="mt-4 flex flex-col gap-3.5">
            <Checkbox label="إشعار عند تقديم فكرة جديدة" checked={form.notificationPreferences.notifyOnNewIdea} onChange={(e) => patchNotif({ notifyOnNewIdea: e.target.checked })} />
            <Checkbox label="إشعار عند اتخاذ قرار بشأن فكرة" checked={form.notificationPreferences.notifyOnDecision} onChange={(e) => patchNotif({ notifyOnDecision: e.target.checked })} />
            <Checkbox label="إشعار عند تحديث حالة مشروع" checked={form.notificationPreferences.notifyOnProjectUpdate} onChange={(e) => patchNotif({ notifyOnProjectUpdate: e.target.checked })} />
            <Checkbox label="ملخص يومي بالمستجدات" checked={form.notificationPreferences.dailyDigest} onChange={(e) => patchNotif({ dailyDigest: e.target.checked })} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, description }: { icon: typeof Building2; title: string; description: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        <Icon size={18} />
      </span>
      <div>
        <h2 className="font-display text-base font-bold text-[var(--color-ink)]">{title}</h2>
        <p className="text-xs text-[var(--color-ink-soft)]">{description}</p>
      </div>
    </div>
  );
}
