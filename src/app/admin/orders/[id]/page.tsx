import { notFound } from "next/navigation";
import { isValidObjectId, prisma } from "@/lib/db";
import { canManageCatalogue, requireAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeOrder } from "@/lib/serializers";
import { AdminOrderDetailClient } from "@/components/admin/admin-order-detail-client";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdmin(STAFF_ROLES, "/admin/orders");
  const { id } = await params;

  if (!isValidObjectId(id)) notFound();

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      transactions: { orderBy: { createdAt: "desc" } },
      events: {
        orderBy: { createdAt: "asc" },
        include: { actor: { select: { fullName: true } } },
      },
      subscriptions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) notFound();

  return (
    <AdminOrderDetailClient
      initialOrder={serializeOrder(order, true)}
      canEdit={canManageCatalogue(user.role)}
    />
  );
}
