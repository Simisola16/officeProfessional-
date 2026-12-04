import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireAdmin } from "@/lib/auth";
import { serializeCategory } from "@/lib/serializers";
import { AdminCategoriesClient } from "@/components/admin/admin-categories-client";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireAdmin(ADMIN_ROLES, "/admin/categories");
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <AdminCategoriesClient
      initialCategories={categories.map(serializeCategory)}
    />
  );
}
