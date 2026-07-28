"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Bell, Lightbulb, FolderKanban, Users, Building2 } from "lucide-react";
import { useAppData } from "@/lib/store";
import { PageHeader, Card, EmptyState } from "@/components/ui/layout-bits";
import { Button } from "@/components/ui/button";
import { cn, timeAgo } from "@/lib/utils";
import type { NotificationEntityType } from "@/lib/types";

const ENTITY_ICON: Record<NotificationEntityType, typeof Lightbulb> = {
  IDEA: Lightbulb,
  DECISION: Lightbulb,
  PROJECT: FolderKanban,
  USER: Users,
  ORGANIZATION: Building2,
};

function entityHref(type: NotificationEntityType, id: string) {
  switch (type) {
    case "IDEA":
      return `/org/ideas/${id}`;
    case "DECISION":
      return `/org/decisions/${id}`;
    case "PROJECT":
      return `/org/projects/${id}`;
    case "USER":
      return `/org/users/${id}`;
    case "ORGANIZATION":
      return `/org/settings`;
  }
}

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const router = useRouter();
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div>
      <PageHeader
        title="الإشعارات"
        description="جميع الإشعارات والتحديثات المتعلقة بالأفكار والمشاريع والمستخدمين."
        breadcrumbs={[{ label: "لوحة التحكم", href: "/org/dashboard" }, { label: "الإشعارات" }]}
        actions={
          unread > 0 && (
            <Button variant="outline" onClick={() => markAllNotificationsRead()}>
              تعليم الكل كمقروء ({unread})
            </Button>
          )
        }
      />

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="لا توجد إشعارات" description="ستظهر هنا التحديثات المتعلقة بنشاطك داخل المنصة." />
      ) : (
        <Card padded={false} className="divide-y divide-[var(--color-border-soft)]">
          {notifications.map((n) => {
            const Icon = ENTITY_ICON[n.entityType];
            return (
              <button
                key={n.id}
                onClick={() => {
                  markNotificationRead(n.id);
                  router.push(entityHref(n.entityType, n.entityId));
                }}
                className={cn(
                  "flex w-full items-start gap-3 px-5 py-4 text-right hover:bg-[var(--color-surface-sunken)]/50",
                  !n.isRead && "bg-[var(--color-beacon-soft)]/20"
                )}
              >
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Icon size={17} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-[var(--color-ink)]">{n.title}</span>
                  <span className="mt-1 block text-sm text-[var(--color-ink-soft)]">{n.message}</span>
                  <span className="mt-1.5 block text-xs text-[var(--color-ink-soft)]/70">{timeAgo(n.createdAt)}</span>
                </span>
                {!n.isRead && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--color-beacon)]" />}
              </button>
            );
          })}
        </Card>
      )}
    </div>
  );
}
