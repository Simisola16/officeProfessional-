import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireAdmin } from "@/lib/auth";
import { serializeFaq } from "@/lib/serializers";
import { AdminFaqsClient } from "@/components/admin/admin-faqs-client";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  await requireAdmin(ADMIN_ROLES, "/admin/faqs");
  const rows = await prisma.faq.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return <AdminFaqsClient initialFaqs={rows.map(serializeFaq)} />;
}
