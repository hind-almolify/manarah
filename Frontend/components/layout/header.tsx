"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ChevronDown, User, LogOut } from "lucide-react";
import { useAppData } from "@/lib/store";
import { ROLE_LABELS } from "@/lib/utils";
import { Avatar } from "../ui/layout-bits";
import { NotificationBell } from "./notification-panel";
import { PAGE_TITLES } from "./nav-config";

export function Header({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser } = useAppData();
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const title =
    PAGE_TITLES[pathname] ??
    PAGE_TITLES[Object.keys(PAGE_TITLES).find((k) => pathname.startsWith(k)) ?? ""] ??
    "منارة";

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--color-border-soft)] bg-white/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-[var(--color-ink-soft)] hover:bg-[var(--color-surface-sunken)] lg:hidden"
          aria-label="فتح القائمة"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-display text-base font-bold text-[var(--color-ink)] sm:text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        <NotificationBell />
        <div className="mx-1 h-6 w-px bg-[var(--color-border-soft)]" />
        <div className="relative" ref={ref}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full py-1 pl-2 pr-1 hover:bg-[var(--color-surface-sunken)]"
          >
            <Avatar name={currentUser.fullName} size={32} />
            <span className="hidden text-right sm:block">
              <span className="block text-xs font-semibold text-[var(--color-ink)]">{currentUser.fullName}</span>
              <span className="block text-[10px] text-[var(--color-ink-soft)]">{ROLE_LABELS[currentUser.role]}</span>
            </span>
            <ChevronDown size={14} className="hidden text-[var(--color-ink-soft)] sm:block" />
          </button>
          {menuOpen && (
            <div className="absolute left-0 top-11 z-30 w-56 overflow-hidden rounded-xl border border-[var(--color-border-soft)] bg-white shadow-[var(--shadow-popover)]">
              <div className="border-b border-[var(--color-border-soft)] px-4 py-3">
                <p className="text-sm font-semibold text-[var(--color-ink)]">{currentUser.fullName}</p>
                <p className="text-xs text-[var(--color-ink-soft)]">{currentUser.email}</p>
              </div>
              <Link
                href="/org/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--color-ink)] hover:bg-[var(--color-surface-sunken)]"
              >
                <User size={16} /> الملف الشخصي
              </Link>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  router.push("/login");
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]"
              >
                <LogOut size={16} /> تسجيل الخروج
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
