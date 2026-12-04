import { prisma } from "@/lib/db";
import { requireAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeOrder } from "@/lib/serializers";
import { AdminOrdersClient } from "@/components/admin/admin-orders-client";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  await requireAdmin(STAFF_ROLES, "/admin/orders");
  const rows = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <AdminOrdersClient
      initialOrders={rows.map((o) => serializeOrder(o, true))}
    />
  );
}
