import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth";
import { getSiteBundle } from "@/lib/content";
import { AccountShell } from "@/components/account/account-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Customer Portal",
    template: "%s | Customer Portal",
  },
  robots: { index: false, follow: false },
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, bundle] = await Promise.all([
    requireAuth("/account"),
    getSiteBundle(),
  ]);

  return (
    <AccountShell companyName={bundle.brand.companyName} user={user}>
      {children}
    </AccountShell>
  );
}
