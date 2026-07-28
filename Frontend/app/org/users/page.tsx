"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { UserPlus, MoreVertical, Ban, CheckCircle2, Pencil } from "lucide-react";
import { useAppData } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { PageHeader, Card, Avatar, Pagination } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { SearchInput, FormField, Input, Select } from "@/components/ui/form";
import { FilterBar, FilterDropdown } from "@/components/ui/filter-bar";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Modal, ConfirmDialog } from "@/components/ui/modal";
import type { User, UserRole } from "@/lib/types";
import { ACCOUNT_STATUS_LABELS, ACCOUNT_STATUS_TONE, ROLE_LABELS, formatDate, timeAgo } from "@/lib/utils";

const ASSIGNABLE_ROLES: UserRole[] = ["ORG_ADMIN", "INNOVATION_SPECIALIST", "INTERNAL_INNOVATOR"];
const PAGE_SIZE = 8;

export default function UsersPage() {
  const { users, addUser, setUserStatus } = useAppData();
  const { show } = useToast();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [addOpen, setAddOpen] = useState(false);
  const [menuUserId, setMenuUserId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<User | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (search && !`${u.fullName} ${u.email}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (roleFilter && u.role !== roleFilter) return false;
      if (statusFilter && u.status !== statusFilter) return false;
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: Column<User>[] = [
    {
      key: "name",
      header: "الاسم",
      render: (u) => (
        <Link href={`/org/users/${u.id}`} className="flex items-center gap-3">
          <Avatar name={u.fullName} size={34} />
          <span>
            <span className="block text-sm font-medium text-[var(--color-ink)] hover:underline">{u.fullName}</span>
            <span className="block text-xs text-[var(--color-ink-soft)]">{u.jobTitle}</span>
          </span>
        </Link>
      ),
    },
    { key: "email", header: "البريد الإلكتروني", render: (u) => <span className="text-xs text-[var(--color-ink-soft)] font-mono-num">{u.email}</span>, hideOnMobile: true },
    { key: "role", header: "الدور", render: (u) => <Badge tone="primary">{ROLE_LABELS[u.role]}</Badge> },
    { key: "status", header: "حالة الحساب", render: (u) => <StatusBadge label={ACCOUNT_STATUS_LABELS[u.status]} tone={ACCOUNT_STATUS_TONE[u.status]} /> },
    { key: "added", header: "تاريخ الإضافة", render: (u) => <span className="text-xs text-[var(--color-ink-soft)]">{formatDate(u.createdAt)}</span>, hideOnMobile: true },
    {
      key: "activity",
      header: "آخر نشاط",
      render: (u) => <span className="text-xs text-[var(--color-ink-soft)]">{u.lastActivityAt ? timeAgo(u.lastActivityAt) : "—"}</span>,
      hideOnMobile: true,
    },
    {
      key: "actions",
      header: "إجراءات",
      className: "text-left",
      render: (u) => (
        <div className="relative flex justify-end">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuUserId(menuUserId === u.id ? null : u.id);
            }}
            className="rounded-lg p-1.5 text-[var(--color-ink-soft)] hover:bg-[var(--color-surface-sunken)]"
          >
            <MoreVertical size={16} />
          </button>
          {menuUserId === u.id && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 top-9 z-20 w-48 overflow-hidden rounded-xl border border-[var(--color-border-soft)] bg-white shadow-[var(--shadow-popover)]"
            >
              <Link href={`/org/users/${u.id}`} className="flex items-center gap-2 px-3.5 py-2.5 text-sm hover:bg-[var(--color-surface-sunken)]">
                <Pencil size={14} /> عرض / تعديل
              </Link>
              {u.status !== "DISABLED" ? (
                <button
                  onClick={() => {
                    setMenuUserId(null);
                    setConfirmTarget(u);
                  }}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-sm text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]"
                >
                  <Ban size={14} /> تعطيل الحساب
                </button>
              ) : (
                <button
                  onClick={() => {
                    setMenuUserId(null);
                    setUserStatus(u.id, "ACTIVE", "User Enabled");
                    show("تم تفعيل الحساب بنجاح");
                  }}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-sm text-[var(--color-success)] hover:bg-[var(--color-success-soft)]"
                >
                  <CheckCircle2 size={14} /> إعادة تفعيل الحساب
                </button>
              )}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div onClick={() => setMenuUserId(null)}>
      <PageHeader
        title="إدارة المستخدمين"
        description="إضافة مستخدمي الجهة وتحديث حساباتهم وتعيين أدوارهم وصلاحياتهم."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "المستخدمون" }]}
        actions={
          <Button icon={<UserPlus size={16} />} onClick={() => setAddOpen(true)}>
            إضافة مستخدم
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:w-72">
          <SearchInput value={search} onChange={setSearch} placeholder="ابحث بالاسم أو البريد الإلكتروني..." />
        </div>
        <FilterBar>
          <FilterDropdown
            label="الدور"
            value={roleFilter}
            onChange={setRoleFilter}
            options={ASSIGNABLE_ROLES.map((r) => ({ label: ROLE_LABELS[r], value: r }))}
          />
          <FilterDropdown
            label="الحالة"
            value={statusFilter}
            onChange={setStatusFilter}
            options={Object.entries(ACCOUNT_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </FilterBar>
      </div>

      <Card padded={false} className="p-2">
        <DataTable
          columns={columns}
          rows={paged}
          emptyTitle="لا يوجد مستخدمون مطابقون"
          emptyDescription="جرّب تعديل معايير البحث أو التصفية."
        />
        <div className="px-4 pb-2">
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </Card>

      <AddUserModal open={addOpen} onClose={() => setAddOpen(false)} onSubmit={(data) => { addUser(data); setAddOpen(false); show("تم إرسال دعوة الانضمام للمستخدم الجديد"); }} />

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (confirmTarget) {
            setUserStatus(confirmTarget.id, "DISABLED", "User Disabled");
            show("تم تعطيل الحساب", "danger");
          }
          setConfirmTarget(null);
        }}
        title={`تعطيل حساب ${confirmTarget?.fullName ?? ""}`}
        description="لن يتمكن هذا المستخدم من الدخول إلى المنصة حتى تتم إعادة تفعيل حسابه. يمكنك التراجع عن هذا الإجراء لاحقًا."
        confirmLabel="تعطيل الحساب"
      />
    </div>
  );
}

function AddUserModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { fullName: string; email: string; role: UserRole; jobTitle: string; department: string }) => void;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("INTERNAL_INNOVATOR");
  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const reset = () => {
    setFullName("");
    setEmail("");
    setRole("INTERNAL_INNOVATOR");
    setJobTitle("");
    setDepartment("");
    setErrors({});
  };

  const submit = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = "الاسم الكامل مطلوب.";
    if (!email.includes("@")) errs.email = "الرجاء إدخال بريد إلكتروني صحيح.";
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    onSubmit({ fullName, email, role, jobTitle, department });
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={() => { onClose(); reset(); }}
      title="إضافة مستخدم جديد"
      description="سيتم إرسال دعوة إلى البريد الإلكتروني لتفعيل الحساب."
      footer={
        <>
          <Button variant="outline" onClick={() => { onClose(); reset(); }}>إلغاء</Button>
          <Button onClick={submit}>إرسال الدعوة</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField label="الاسم الكامل" required error={errors.fullName}>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="مثال: عبدالله محمد السالم" />
        </FormField>
        <FormField label="البريد الإلكتروني الوظيفي" required error={errors.email}>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@organization.gov.sa" />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="المسمى الوظيفي">
            <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
          </FormField>
          <FormField label="الإدارة">
            <Input value={department} onChange={(e) => setDepartment(e.target.value)} />
          </FormField>
        </div>
        <FormField label="الدور" required hint="تُحدد الصلاحيات تلقائيًا وفق مصفوفة الأدوار.">
          <Select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
            {ASSIGNABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
    </Modal>
  );
}
