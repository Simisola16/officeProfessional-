import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth";
import { ProfileSettingsForm } from "@/components/account/profile-settings-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profile & Security",
};

export default async function AccountSettingsPage() {
  const user = await requireAuth("/account/settings");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Profile &amp; Security
        </h1>
        <p className="mt-1 text-sm text-[#516275]">
          Keep your contact details and account credentials up to date.
        </p>
      </div>
      <ProfileSettingsForm user={user} />
    </div>
  );
}
