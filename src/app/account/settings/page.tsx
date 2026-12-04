import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ProfileSettingsForm } from "@/components/account/profile-settings-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profile & Security",
};

export default async function AccountSettingsPage() {
  const user = await requireAuth("/account/settings");

  const activeSessionsCount = await prisma.session.count({
    where: {
      userId: user.id,
      expiresAt: { gt: new Date() },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Profile &amp; Security
        </h1>
        <p className="mt-1 text-sm text-[#516275]">
          Keep your contact details, password, and active sessions secure.
        </p>
      </div>
      <ProfileSettingsForm
        user={user}
        activeSessionsCount={activeSessionsCount}
      />
    </div>
  );
}
