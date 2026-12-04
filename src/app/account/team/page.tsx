import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth";
import { getUserOrganizationContext } from "@/lib/organizations";
import { AccountTeamClient } from "@/components/account/account-team-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team & Users",
};

export default async function AccountTeamPage() {
  const user = await requireAuth("/account/team");
  const context = await getUserOrganizationContext(user.id);

  return (
    <AccountTeamClient
      currentUserId={user.id}
      initialOrganization={context.organization}
      initialMyRole={context.myRole}
      initialMembers={context.members}
    />
  );
}
