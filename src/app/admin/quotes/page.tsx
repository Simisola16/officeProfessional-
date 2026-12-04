import { prisma } from "@/lib/db";
import { requireAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeQuote } from "@/lib/serializers";
import { AdminQuotesClient } from "@/components/admin/admin-quotes-client";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  await requireAdmin(STAFF_ROLES, "/admin/quotes");
  const rows = await prisma.quoteRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return <AdminQuotesClient initialQuotes={rows.map(serializeQuote)} />;
}
