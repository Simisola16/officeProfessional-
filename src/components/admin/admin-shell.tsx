"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  FolderTree,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Settings,
  Settings2,
  ShoppingBag,
  Tag,
  Users,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/status-labels";
import { MICROSOFT_ADMIN_CENTER_URL } from "@/config/brand";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  adminOnly?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "Operations",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/admin/orders", label: "Orders & Fulfilment", icon: ShoppingBag },
      { href: "/admin/quotes", label: "Quote Requests", icon: FileSpreadsheet },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products & Pricing", icon: Package },
      {
        href: "/admin/categories",
        label: "Categories",
        icon: FolderTree,
        adminOnly: true,
      },
      {
        href: "/admin/promotions",
        label: "Promotions",
        icon: Tag,
        adminOnly: true,
      },
    ],
  },
  {
    title: "Customers & CMS",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
      {
        href: "/admin/enquiries",
        label: "Enquiries & Support",
        icon: MessageSquare,
      },
      {
        href: "/admin/faqs",
        label: "Website FAQs",
        icon: HelpCircle,
        adminOnly: true,
      },
      {
        href: "/admin/content",
        label: "Site & Brand Content",
        icon: Settings2,
        adminOnly: true,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        href: "/account/settings",
        label: "Profile & Security",
        icon: Settings,
      },
    ],
  },
];

function getActivePageTitle(pathname: string): string {
  const flat = ADMIN_NAV_GROUPS.flatMap((g) => g.items);
  const exactMatch = flat.find((i) => i.href === pathname);
  if (exactMatch) return exactMatch.label;
  if (pathname.startsWith("/admin/products/new")) return "Add Product";
  const prefixMatch = flat
    .filter((i) => !i.exact && pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return prefixMatch ? prefixMatch.label : "Overview";
}

export function AdminShell({
  companyName,
  user,
  children,
}: {
  companyName: string;
  user: SafeUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";
  const groups = ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((i) => !i.adminOnly || isAdmin),
  })).filter((g) => g.items.length > 0);

  const activeTitle = getActivePageTitle(pathname);
  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth/login");
    router.refresh();
  };

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin navigation" className="space-y-5">
      {groups.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">
            {group.title}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] transition-all",
                  active
                    ? "border border-[#DCE4EE] bg-white font-semibold text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.05)]"
                    : "border border-transparent font-medium text-[#475569] hover:bg-[#EDF2F7]/80 hover:text-[#0F172A]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#0F172A]" : "text-[#64748B]"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F6F9]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-[#E2E8F0] bg-gradient-to-b from-[#FFFFFF] via-[#F9FAFB] to-[#F3F5F8] text-[#0F172A] lg:flex">
        <div className="flex h-16 items-center border-b border-[#E2E8F0] bg-white px-4">
          <Link href="/admin" className="min-w-0">
            <BrandLogo
              companyName={companyName}
              compact
              showMicrosoftPartner
            />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">{renderLinks()}</div>

        <div className="border-t border-[#E2E8F0] bg-white/70 p-4 space-y-2.5">
          <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE4EE] bg-[#F1F5F9] font-display text-xs font-bold text-[#0F172A]">
              {initials || "A"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0F172A]">
                {user.fullName}
              </p>
              <p className="truncate text-[11px] text-[#64748B]">{user.email}</p>
              <span className="mt-1 inline-flex rounded border border-[#DCE4EE] bg-[#F8FAFC] px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-[#475569]">
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#DCE4EE] bg-white px-2.5 py-2 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-2 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open admin menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE4EE] bg-white text-[#0F172A] lg:hidden cursor-pointer"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 border-r-[#E2E8F0] bg-[#F8FAFC] p-0 text-[#0F172A]"
              >
                <SheetHeader className="border-b border-[#E2E8F0] bg-white">
                  <SheetTitle>
                    <BrandLogo
                      companyName={companyName}
                      compact
                      showMicrosoftPartner
                    />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-3 py-4">
                  {renderLinks(() => setMobileOpen(false))}
                </div>
                <div className="border-t border-[#E2E8F0] bg-white p-4 space-y-2">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg border border-[#DCE4EE] bg-white px-3 py-2 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Return to Storefront
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2 min-w-0">
              <span className="hidden text-xs font-medium text-[#516275] sm:inline">
                Admin Console
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-[#94A3B8] sm:inline" />
              <p className="truncate font-display text-sm font-bold text-[#0B1F3A] sm:text-base">
                {activeTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant="default" className="hidden md:inline-flex">
              {ROLE_LABELS[user.role] || user.role}
            </Badge>
            {isAdmin ? (
              <Link
                href="/admin/products/new"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#0078D4] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#005A9E]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Product
              </Link>
            ) : null}
            <a
              href={MICROSOFT_ADMIN_CENTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] px-3 py-1.5 text-xs font-semibold text-[#005A9E] transition-colors hover:border-[#0078D4] hover:bg-[#E1EFFB]"
            >
              Go to Microsoft Admin Center
              <ExternalLink className="h-3 w-3" />
            </a>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] transition-colors hover:border-[#0078D4]/40 hover:bg-[#EFF6FC] hover:text-[#0078D4]"
            >
              View Site
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
