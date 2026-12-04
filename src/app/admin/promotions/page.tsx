import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireAdmin } from "@/lib/auth";
import { serializePromotion } from "@/lib/serializers";
import { AdminPromotionsClient } from "@/components/admin/admin-promotions-client";

export const dynamic = "force-dynamic";

export default async function AdminPromotionsPage() {
  await requireAdmin(ADMIN_ROLES, "/admin/promotions");
  const rows = await prisma.promotion.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminPromotionsClient initialPromotions={rows.map(serializePromotion)} />
  );
}
