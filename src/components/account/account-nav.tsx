"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Package,
  Settings,
  User,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/account", label: "Overview", icon: User, exact: true },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/subscriptions", label: "Subscriptions", icon: KeyRound },
  { href: "/account/support", label: "Support Tickets", icon: LifeBuoy },
  { href: "/account/settings", label: "Profile & Security", icon: Settings },
];

export function AccountNav({ user }: { user: SafeUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const isStaff = ["SUPPORT_AGENT", "ADMIN", "SUPER_ADMIN"].includes(user.role);

  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="enterprise-card overflow-hidden">
      <div
        style={{
          background:
            "linear-gradient(145deg, #061022 0%, #0b1c39 65%, #07142b 100%)",
        }}
        className="flex items-center gap-3 p-4 text-white"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0078D4]/30 font-display text-sm font-bold text-[#BAE6FD] ring-1 ring-[#38BDF8]/35">
          {initials || "U"}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-white">
            {user.fullName}
          </p>
          <p className="truncate text-xs text-slate-300">{user.email}</p>
          {user.companyName ? (
            <p className="mt-0.5 truncate text-[11px] font-medium text-[#7DD3FC]">
              {user.companyName}
            </p>
          ) : null}
        </div>
      </div>

      <div className="p-3 space-y-3">
        <nav
          aria-label="Account navigation"
          className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {LINKS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#EFF6FC] text-[#0078D4] font-semibold ring-1 ring-[#C7E0F4]"
                    : "text-[#263445] hover:bg-[#F3F6FA] hover:text-[#0B1F3A]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#0078D4]" : "text-[#64748B]"
                  )}
                />
                {item.label}
              </Link>
            );
          })}

          {isStaff ? (
            <Link
              href="/admin"
              className="flex shrink-0 items-center gap-2.5 rounded-lg border border-[#DCE4EE] bg-[#F7F9FC] px-3 py-2 text-sm font-semibold text-[#0B1F3A] transition-colors hover:border-[#0078D4]/40 hover:bg-[#EFF6FC] hover:text-[#0078D4] lg:mt-2"
            >
              <LayoutDashboard className="h-4 w-4 shrink-0 text-[#0078D4]" />
              Admin Dashboard
            </Link>
          ) : null}
        </nav>

        <div className="hidden border-t border-[#E9EEF5] pt-2.5 lg:block">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
