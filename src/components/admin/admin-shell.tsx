"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileSpreadsheet,
  FolderTree,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings2,
  ShoppingBag,
  Tag,
  Users,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/status-labels";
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

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders & Fulfilment", icon: ShoppingBag },
  { href: "/admin/products", label: "Products & Pricing", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, adminOnly: true },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/enquiries", label: "Enquiries & Support", icon: MessageSquare },
  { href: "/admin/quotes", label: "Quote Requests", icon: FileSpreadsheet },
  { href: "/admin/promotions", label: "Promotions", icon: Tag, adminOnly: true },
  { href: "/admin/faqs", label: "Website FAQs", icon: HelpCircle, adminOnly: true },
  { href: "/admin/content", label: "Site & Brand Content", icon: Settings2, adminOnly: true },
];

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
  const items = ADMIN_NAV.filter((i) => !i.adminOnly || isAdmin);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth/login");
    router.refresh();
  };

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin navigation" className="space-y-1">
      {items.map((item) => {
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
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors",
              active
                ? "bg-[#0078D4] text-white font-semibold"
                : "text-slate-300 hover:bg-white/8 hover:text-white"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F6FA]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#0B1F3A] text-white lg:flex border-r border-[#1A3558]">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Link href="/admin">
            <BrandLogo companyName={companyName} inverted compact />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderLinks()}</div>

        <div className="border-t border-white/10 p-4 space-y-2.5">
          <div className="rounded-lg bg-white/6 px-3 py-2.5">
            <p className="truncate text-xs font-semibold text-white">
              {user.fullName}
            </p>
            <p className="truncate text-[11px] text-slate-300">{user.email}</p>
            <span className="mt-1.5 inline-flex rounded bg-[#0078D4]/30 border border-[#60B4F7]/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#BAE6FD]">
              {ROLE_LABELS[user.role] || user.role}
            </span>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DCE4EE] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open admin menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCE4EE] bg-white text-[#0B1F3A] lg:hidden cursor-pointer"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 border-r-[#1A3558] bg-[#0B1F3A] p-0 text-white"
              >
                <SheetHeader className="border-b-white/10">
                  <SheetTitle>
                    <BrandLogo companyName={companyName} inverted compact />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-3 py-4">
                  {renderLinks(() => setMobileOpen(false))}
                </div>
                <div className="border-t border-white/10 p-4 space-y-2">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Return to Storefront
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </SheetContent>
            </Sheet>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-[#0B1F3A] sm:text-base">
                Admin Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant="default" className="hidden sm:inline-flex">
              {ROLE_LABELS[user.role] || user.role}
            </Badge>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE4EE] bg-[#F7F9FC] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-[#EFF6FC] hover:text-[#0078D4]"
            >
              View Site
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
