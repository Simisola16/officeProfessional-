import { prisma } from "@/lib/db";
import { canManageRoles, requireAdmin, STAFF_ROLES } from "@/lib/auth";
import { koboToNumber } from "@/lib/money";
import { AdminCustomersClient } from "@/components/admin/admin-customers-client";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const user = await requireAdmin(STAFF_ROLES, "/admin/customers");
  const rows = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      companyName: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: {
        select: { orders: true, subscriptions: true, enquiries: true },
      },
      orders: {
        where: { paymentStatus: "PAID" },
        select: { totalKobo: true },
      },
    },
  });

  const customers = rows.map((u) => ({
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone,
    companyName: u.companyName,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
    orderCount: u._count.orders,
    subscriptionCount: u._count.subscriptions,
    enquiryCount: u._count.enquiries,
    verifiedSpendKobo:
      koboToNumber(u.orders.reduce((acc, o) => acc + o.totalKobo, 0n)) ?? 0,
  }));

  return (
    <AdminCustomersClient
      initialCustomers={customers}
      currentUserId={user.id}
      canManageRoles={canManageRoles(user.role)}
    />
  );
}
