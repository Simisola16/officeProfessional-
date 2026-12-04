import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireAdmin } from "@/lib/auth";
import { getCloudinaryConfig } from "@/lib/env";
import { serializeCategory } from "@/lib/serializers";
import { ProductEditorForm } from "@/components/admin/product-editor-form";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  await requireAdmin(ADMIN_ROLES, "/admin/products/new");
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <ProductEditorForm
      categories={categories.map(serializeCategory)}
      cloudinaryEnabled={getCloudinaryConfig().enabled}
    />
  );
}
