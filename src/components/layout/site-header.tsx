"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  User,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/microsoft-365", label: "Microsoft 365" },
  { href: "/business-solutions", label: "Business Solutions" },
  { href: "/support", label: "Support" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  companyName,
  user,
}: {
  companyName: string;
  user: SafeUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isStaff =
    user && ["SUPPORT_AGENT", "ADMIN", "SUPER_ADMIN"].includes(user.role);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const initials = user
    ? user.fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? "")
        .join("")
    : "";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#DCE4EE] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/88">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={`${companyName} homepage`}
          className="shrink-0 focus-visible:rounded-md"
        >
          <BrandLogo companyName={companyName} />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-[#EFF6FC] text-[#005A9E] font-semibold"
                    : "text-[#263445] hover:bg-[#F3F6FA] hover:text-[#0B1F3A]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right desktop actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open shopping cart (${cart.itemCount} ${
              cart.itemCount === 1 ? "item" : "items"
            })`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCE4EE] bg-white text-[#0B1F3A] transition-colors hover:bg-[#F3F6FA] hover:border-[#B7CDE4] cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            {cart.itemCount > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#0078D4] px-1 text-[10px] font-bold text-white tabular-nums">
                {cart.itemCount}
              </span>
            ) : null}
          </button>

          {user ? (
            <div className="hidden sm:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-2 rounded-md border border-[#DCE4EE] bg-white px-2.5 text-sm font-medium text-[#0B1F3A] hover:bg-[#F3F6FA] cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#0B1F3A] text-[11px] font-semibold text-white">
                      {initials || "U"}
                    </span>
                    <span className="hidden max-w-[100px] truncate xl:inline">
                      {user.fullName.split(" ")[0]}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#516275]" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    <p className="truncate font-semibold text-[#0B1F3A]">
                      {user.fullName}
                    </p>
                    <p className="truncate text-[11px] font-normal text-[#516275]">
                      {user.email}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {isStaff ? (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/admin">
                          <LayoutDashboard className="h-4 w-4 text-[#0078D4]" />
                          Admin Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  ) : null}
                  <DropdownMenuItem asChild>
                    <Link href="/account">
                      <User className="h-4 w-4 text-[#516275]" />
                      Account Portal
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/orders">
                      <Package className="h-4 w-4 text-[#516275]" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="hidden sm:inline-flex h-9 px-3 text-[13px]"
            >
              <Link href="/auth/login">Sign In</Link>
            </Button>
          )}

          <Button
            size="sm"
            asChild
            className="hidden sm:inline-flex h-9 px-3.5 text-[13px]"
          >
            <Link href="/business-solutions#quote-form">Get a Quote</Link>
          </Button>

          {/* Mobile slide-over navigation */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DCE4EE] bg-white text-[#0B1F3A] hover:bg-[#F3F6FA] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm p-0">
              <SheetHeader>
                <SheetTitle>
                  <BrandLogo companyName={companyName} compact />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4">
                <nav aria-label="Mobile navigation" className="space-y-1">
                  {NAV_LINKS.map((link) => {
                    const active = isActive(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex min-h-[44px] items-center rounded-md px-3.5 py-2.5 text-[15px] font-medium transition-colors",
                          active
                            ? "bg-[#EFF6FC] text-[#0078D4] font-semibold"
                            : "text-[#0B1F3A] hover:bg-[#F3F6FA]"
                        )}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/compare"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center rounded-md px-3.5 py-2.5 text-[15px] font-medium transition-colors",
                      isActive("/compare")
                        ? "bg-[#EFF6FC] text-[#0078D4] font-semibold"
                        : "text-[#0B1F3A] hover:bg-[#F3F6FA]"
                    )}
                  >
                    Compare Plans
                  </Link>
                  <Link
                    href="/orders/track"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center rounded-md px-3.5 py-2.5 text-[15px] font-medium transition-colors",
                      isActive("/orders/track")
                        ? "bg-[#EFF6FC] text-[#0078D4] font-semibold"
                        : "text-[#0B1F3A] hover:bg-[#F3F6FA]"
                    )}
                  >
                    Track an Order
                  </Link>
                </nav>

                <div className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-4">
                  <Button
                    asChild
                    className="w-full h-11"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href="/business-solutions#quote-form">
                      Get a Quote
                    </Link>
                  </Button>

                  {user ? (
                    <>
                      {isStaff ? (
                        <Button
                          variant="navy"
                          asChild
                          className="w-full h-10"
                          onClick={() => setMobileOpen(false)}
                        >
                          <Link href="/admin">Admin Dashboard</Link>
                        </Button>
                      ) : null}
                      <Button
                        variant="outline"
                        asChild
                        className="w-full h-10"
                        onClick={() => setMobileOpen(false)}
                      >
                        <Link href="/account">Account Portal ({user.fullName.split(" ")[0]})</Link>
                      </Button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] text-sm font-semibold text-[#B91C1C] cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        asChild
                        className="h-10"
                        onClick={() => setMobileOpen(false)}
                      >
                        <Link href="/auth/login">Sign In</Link>
                      </Button>
                      <Button
                        variant="secondary"
                        asChild
                        className="h-10"
                        onClick={() => setMobileOpen(false)}
                      >
                        <Link href="/auth/register">Register</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
