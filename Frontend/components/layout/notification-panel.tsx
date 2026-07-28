"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Lightbulb, FolderKanban, Users, Building2 } from "lucide-react";
import { useAppData } from "@/lib/store";
import { timeAgo, cn } from "@/lib/utils";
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

export function NotificationBell() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const unread = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="الإشعارات"
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-ink-soft)] hover:bg-[var(--color-surface-sunken)]"
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute top-1 left-1.5 flex h-2 w-2 rounded-full bg-[var(--color-beacon)] ring-2 ring-white" />
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-11 z-30 w-[340px] max-w-[85vw] rounded-2xl border border-[var(--color-border-soft)] bg-white shadow-[var(--shadow-popover)]">
          <div className="flex items-center justify-between border-b border-[var(--color-border-soft)] px-4 py-3">
            <p className="font-display text-sm font-bold text-[var(--color-ink)]">الإشعارات</p>
            {unread > 0 && (
              <button
                onClick={() => markAllNotificationsRead()}
                className="text-xs font-medium text-[var(--color-primary)] hover:underline"
              >
                تعليم الكل كمقروء
              </button>
            )}
          </div>
          <div className="max-h-[380px] overflow-y-auto">
            {notifications.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-[var(--color-ink-soft)]">لا توجد إشعارات حاليًا</p>
            )}
            {notifications.slice(0, 8).map((n) => {
              const Icon = ENTITY_ICON[n.entityType];
              return (
                <button
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id);
                    setOpen(false);
                    router.push(entityHref(n.entityType, n.entityId));
                  }}
                  className={cn(
                    "flex w-full items-start gap-3 border-b border-[var(--color-border-soft)] px-4 py-3 text-right last:border-0 hover:bg-[var(--color-surface-sunken)]/60",
                    !n.isRead && "bg-[var(--color-beacon-soft)]/25"
                  )}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <Icon size={15} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-[var(--color-ink)]">{n.title}</span>
                    <span className="mt-0.5 block text-xs text-[var(--color-ink-soft)] line-clamp-2">{n.message}</span>
                    <span className="mt-1 block text-[11px] text-[var(--color-ink-soft)]/70">{timeAgo(n.createdAt)}</span>
                  </span>
                  {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--color-beacon)]" />}
                </button>
              );
            })}
          </div>
          <div className="border-t border-[var(--color-border-soft)] p-2">
            <button
              onClick={() => {
                setOpen(false);
                router.push("/org/notifications");
              }}
              className="w-full rounded-lg py-2 text-center text-xs font-medium text-[var(--color-primary)] hover:bg-[var(--color-surface-sunken)]"
            >
              عرض جميع الإشعارات
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
