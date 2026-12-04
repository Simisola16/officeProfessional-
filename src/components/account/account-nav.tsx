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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="enterprise-card p-4 space-y-4">
      <div className="border-b border-[#E9EEF5] pb-3.5 px-1">
        <p className="truncate font-display text-sm font-bold text-[#0B1F3A]">
          {user.fullName}
        </p>
        <p className="truncate text-xs text-[#516275]">{user.email}</p>
        {user.companyName ? (
          <p className="mt-0.5 truncate text-[11px] font-medium text-[#005A9E]">
            {user.companyName}
          </p>
        ) : null}
      </div>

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
                "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[#EFF6FC] text-[#0078D4] font-semibold"
                  : "text-[#263445] hover:bg-[#F3F6FA] hover:text-[#0B1F3A]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}

        {isStaff ? (
          <Link
            href="/admin"
            className="flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-semibold text-[#0B1F3A] bg-[#F1F5FA] hover:bg-[#E2EAF4] lg:mt-2"
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-[#0078D4]" />
            Admin Dashboard
          </Link>
        ) : null}
      </nav>

      <div className="hidden border-t border-[#E9EEF5] pt-3 lg:block">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
