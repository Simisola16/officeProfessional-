import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { hashToken, timingSafeStringEqual } from "@/lib/security";
import { serializeOrder } from "@/lib/serializers";
import { OrderStatusView } from "@/components/commerce/order-status-view";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Details",
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { orderNumber } = await params;
  const { token = "" } = await searchParams;
  const user = await getCurrentUser();

  const orderRaw = await prisma.order.findUnique({
    where: { orderNumber: orderNumber.toUpperCase() },
    include: {
      items: true,
      transactions: { orderBy: { createdAt: "desc" } },
      events: { orderBy: { createdAt: "asc" } },
      subscriptions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!orderRaw) notFound();

  const isStaff = user ? isStaffRole(user.role) : false;
  const isOwner =
    user &&
    (orderRaw.userId === user.id ||
      orderRaw.customerEmail.toLowerCase() === user.email.toLowerCase());
  const hasValidToken =
    token.length >= 16 &&
    timingSafeStringEqual(hashToken(token), orderRaw.accessTokenHash);

  if (!isStaff && !isOwner && !hasValidToken) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="enterprise-card p-8 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FC] text-[#0078D4]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
            Verification required
          </h1>
          <p className="text-sm text-[#516275]">
            Sign in with the account that placed this order, or look it up using
            your order number and email address on the tracking page.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild>
              <Link href="/orders/track">Go to Order Tracking</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link
                href={`/auth/login?next=${encodeURIComponent(
                  `/orders/${orderRaw.orderNumber}`
                )}`}
              >
                Sign In
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const order = serializeOrder(orderRaw, false);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href={user ? "/account/orders" : "/microsoft-365"}>
            <ArrowLeft className="h-4 w-4" />
            {user ? "Back to My Orders" : "Back to Catalogue"}
          </Link>
        </Button>
        {isStaff ? (
          <Button variant="secondary" size="sm" asChild>
            <Link href={`/admin/orders/${order.id}`}>Open in Admin Console</Link>
          </Button>
        ) : null}
      </div>

      <OrderStatusView order={order} />
    </div>
  );
}
