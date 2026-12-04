import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { serializeEnquiry } from "@/lib/serializers";
import { AccountSupportClient } from "@/components/account/account-support-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Support Tickets",
};

export default async function AccountSupportPage() {
  const user = await requireAuth("/account/support");

  const rows = await prisma.enquiry.findMany({
    where: {
      OR: [
        { userId: user.id },
        { email: { equals: user.email, mode: "insensitive" } },
      ],
    },
    include: { responses: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AccountSupportClient
      user={user}
      initialEnquiries={rows.map(serializeEnquiry)}
    />
  );
}
