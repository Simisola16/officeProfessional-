import type { Metadata } from "next";
import { requireAdmin, STAFF_ROLES } from "@/lib/auth";
import { getSiteBundle } from "@/lib/content";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Admin Console",
    template: "%s | Admin Console",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, bundle] = await Promise.all([
    requireAdmin(STAFF_ROLES, "/admin"),
    getSiteBundle(),
  ]);

  return (
    <AdminShell companyName={bundle.brand.companyName} user={user}>
      {children}
    </AdminShell>
  );
}
