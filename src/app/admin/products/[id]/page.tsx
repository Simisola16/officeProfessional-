import { notFound } from "next/navigation";
import { isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireAdmin } from "@/lib/auth";
import { getCloudinaryConfig } from "@/lib/env";
import { serializeCategory, serializeProduct } from "@/lib/serializers";
import { ProductEditorForm } from "@/components/admin/product-editor-form";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin(ADMIN_ROLES, "/admin/products");
  const { id } = await params;

  if (!isValidObjectId(id)) notFound();

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { category: true } }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
  ]);

  if (!product) notFound();

  return (
    <ProductEditorForm
      product={serializeProduct(product)}
      categories={categories.map(serializeCategory)}
      cloudinaryEnabled={getCloudinaryConfig().enabled}
    />
  );
}
