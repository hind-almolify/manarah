"use client";

import React, { useState } from "react";
import { Save, ShieldCheck } from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, Avatar } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS, formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const { currentUser, updateUser } = useAppData();
  const { show } = useToast();

  const [fullName, setFullName] = useState(currentUser.fullName);
  const [phone, setPhone] = useState(currentUser.phone ?? "");
  const [jobTitle, setJobTitle] = useState(currentUser.jobTitle ?? "");
  const [department, setDepartment] = useState(currentUser.department ?? "");

  const save = () => {
    updateUser(currentUser.id, { fullName, phone, jobTitle, department });
    show("تم حفظ التعديلات على ملفك الشخصي");
  };

  return (
    <div>
      <PageHeader
        title="الملف الشخصي"
        description="عرض وتحديث بياناتك الشخصية داخل منصة منارة."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "الملف الشخصي" }]}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="flex flex-col items-center gap-3 text-center">
          <Avatar name={currentUser.fullName} size={80} />
          <div>
            <p className="font-display text-lg font-bold text-[var(--color-ink)]">{currentUser.fullName}</p>
            <p className="text-sm text-[var(--color-ink-soft)]">{currentUser.jobTitle}</p>
          </div>
          <Badge tone="primary" className="gap-1.5">
            <ShieldCheck size={12} /> {ROLE_LABELS[currentUser.role]}
          </Badge>
          <p className="border-t border-[var(--color-border-soft)] pt-3 text-xs text-[var(--color-ink-soft)]">
            عضو منذ {formatDate(currentUser.createdAt)}
          </p>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-display text-base font-bold text-[var(--color-ink)]">البيانات الشخصية</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="الاسم الكامل">
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </FormField>
            <FormField label="البريد الإلكتروني" hint="لا يمكن تغيير البريد الإلكتروني الوظيفي بشكل مباشر.">
              <Input value={currentUser.email} disabled className="opacity-70" />
            </FormField>
            <FormField label="رقم الجوال">
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </FormField>
            <FormField label="المسمى الوظيفي">
              <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
            </FormField>
            <FormField label="الإدارة" className="sm:col-span-2">
              <Input value={department} onChange={(e) => setDepartment(e.target.value)} />
            </FormField>
          </div>
          <div className="mt-5">
            <Button icon={<Save size={16} />} onClick={save}>
              حفظ التعديلات
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
