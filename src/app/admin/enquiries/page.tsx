import { prisma } from "@/lib/db";
import { requireAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeEnquiry } from "@/lib/serializers";
import { AdminEnquiriesClient } from "@/components/admin/admin-enquiries-client";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const user = await requireAdmin(STAFF_ROLES, "/admin/enquiries");
  const rows = await prisma.enquiry.findMany({
    include: { responses: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <AdminEnquiriesClient
      initialEnquiries={rows.map(serializeEnquiry)}
      defaultAuthorName={user.fullName}
    />
  );
}
