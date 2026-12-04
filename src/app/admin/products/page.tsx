import { prisma } from "@/lib/db";
import { canManageCatalogue, requireAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeCategory, serializeProduct } from "@/lib/serializers";
import { AdminProductsClient } from "@/components/admin/admin-products-client";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [user, productsRaw, categoriesRaw] = await Promise.all([
    requireAdmin(STAFF_ROLES, "/admin/products"),
    prisma.product.findMany({
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <AdminProductsClient
      initialProducts={productsRaw.map(serializeProduct)}
      categories={categoriesRaw.map(serializeCategory)}
      canEdit={canManageCatalogue(user.role)}
    />
  );
}
