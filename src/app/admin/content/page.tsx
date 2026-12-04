import { ADMIN_ROLES, requireAdmin } from "@/lib/auth";
import { getSiteBundle } from "@/lib/content";
import { AdminContentClient } from "@/components/admin/admin-content-client";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireAdmin(ADMIN_ROLES, "/admin/content");
  const bundle = await getSiteBundle();

  return <AdminContentClient initialBundle={bundle} />;
}
