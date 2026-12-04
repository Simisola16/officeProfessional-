import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Boxes, ExternalLink, ShieldCheck, Users } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import {
  getOrganizationSubscriptionsForUser,
  getUserOrganizationContext,
} from "@/lib/organizations";
import { serializeSubscription } from "@/lib/serializers";
import { SUBSCRIPTION_STATUS_META } from "@/lib/status-labels";
import { MICROSOFT_ADMIN_CENTER_URL } from "@/config/brand";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Organization Products",
};

function getProductIconPath(planName: string): string | null {
  const normalized = planName.toLowerCase();
  if (normalized.includes("onedrive")) {
    return "/assets/icons/onedrive.svg";
  }
  if (normalized.includes("sharepoint")) {
    return "/assets/icons/sharepoint.svg";
  }
  if (normalized.includes("teams")) {
    return "/assets/icons/teams.svg";
  }
  if (normalized.includes("exchange")) {
    return "/assets/icons/exchange.svg";
  }
  if (normalized.includes("copilot")) {
    return "/assets/icons/copilot.svg";
  }
  if (normalized.includes("defender")) {
    return "/assets/icons/defender.svg";
  }
  if (normalized.includes("intune")) {
    return "/assets/icons/intune.svg";
  }
  if (normalized.includes("microsoft 365") || normalized.includes("office")) {
    return "/assets/icons/office-apps.svg";
  }
  return null;
}

export default async function AccountProductsPage() {
  const user = await requireAuth("/account/products");

  const [orgContext, rows] = await Promise.all([
    getUserOrganizationContext(user.id),
    getOrganizationSubscriptionsForUser(user.id, user.email),
  ]);

  const products = rows.map(serializeSubscription);
  const activeCount = products.filter(
    (item) => item.status === "ACTIVE" || item.status === "PENDING_ACTIVATION"
  ).length;
  const totalSeats = products.reduce((sum, item) => sum + item.seatCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
              Products
            </h1>
            <Badge variant="info">{orgContext.organization.name}</Badge>
          </div>
          <p className="mt-1 text-sm text-[#516275]">
            Microsoft cloud products and services provisioned for your
            organization
            {orgContext.organization.tenantDomain
              ? ` (${orgContext.organization.tenantDomain})`
              : ""}
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <a
              href={MICROSOFT_ADMIN_CENTER_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Go to Microsoft Admin Center
              <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
            </a>
          </Button>
          <Button size="sm" asChild>
            <Link href="/microsoft-365">Browse More Plans</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#516275]">
            <span>Assigned Products</span>
            <Boxes className="h-4 w-4 text-[#0078D4]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0B1F3A]">
            {products.length}
          </p>
          <p className="mt-0.5 text-xs text-[#516275]">
            {activeCount} active in workspace
          </p>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#516275]">
            <span>Licensed Seats</span>
            <ShieldCheck className="h-4 w-4 text-[#107C10]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0B1F3A]">
            {totalSeats}
          </p>
          <p className="mt-0.5 text-xs text-[#516275]">
            Across organization workloads
          </p>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#516275]">
            <span>Organization Members</span>
            <Users className="h-4 w-4 text-[#0078D4]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0B1F3A]">
            {orgContext.members.length}
          </p>
          <Link
            href="/account/team"
            className="mt-0.5 inline-block text-xs font-semibold text-[#0078D4] hover:underline"
          >
            Manage owners & members →
          </Link>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="enterprise-card p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#DCE4EE] bg-[#F7F9FC] text-[#516275]">
            <Boxes className="h-5 w-5" />
          </div>
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            No products provisioned yet
          </h2>
          <p className="mx-auto max-w-md text-xs text-[#516275]">
            Once our Microsoft licensing specialists provision products for{" "}
            {orgContext.organization.name}, they will appear here with tenant
            and renewal details.
          </p>
          <div className="pt-2">
            <Button size="sm" asChild>
              <Link href="/microsoft-365">Explore Microsoft Plans</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const meta = SUBSCRIPTION_STATUS_META[product.status] ?? {
              label: product.status,
              tone: "neutral" as const,
            };
            const iconPath = getProductIconPath(product.planName);

            const normalizedName = product.planName.toLowerCase();
            const isMicrosoft365 = normalizedName.includes("microsoft 365");
            const isOneDriveOrSharePoint =
              normalizedName.includes("onedrive") ||
              normalizedName.includes("sharepoint");

            return (
              <div
                key={product.id}
                className="enterprise-card flex flex-col justify-between p-6 space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DCE4EE] bg-[#F7F9FC]">
                        {iconPath ? (
                          <Image
                            src={iconPath}
                            alt={product.planName}
                            width={24}
                            height={24}
                            className="h-6 w-6 object-contain"
                          />
                        ) : (
                          <Boxes className="h-5 w-5 text-[#0078D4]" />
                        )}
                      </div>
                      <div>
                        <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                          {product.planName}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#516275]">
                          {product.seatCount}{" "}
                          {product.seatCount === 1 ? "seat" : "seats"} ·{" "}
                          {product.billingCycle === "ANNUAL"
                            ? "Annual plan"
                            : "Monthly plan"}
                        </p>
                      </div>
                    </div>
                    <Badge variant={meta.tone}>{meta.label}</Badge>
                  </div>

                  <dl className="grid grid-cols-2 gap-3 border-t border-[#E9EEF5] pt-3 text-xs">
                    <div>
                      <dt className="text-[#516275]">Tenant Domain</dt>
                      <dd className="mt-0.5 truncate font-mono font-medium text-[#0B1F3A]">
                        {product.tenantDomain ||
                          orgContext.organization.tenantDomain ||
                          "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#516275]">Renewal Date</dt>
                      <dd className="mt-0.5 font-medium text-[#0B1F3A]">
                        {formatDate(product.renewsAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#516275]">Start Date</dt>
                      <dd className="mt-0.5 font-medium text-[#0B1F3A]">
                        {formatDate(product.startsAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#516275]">Access Scope</dt>
                      <dd className="mt-0.5 font-medium text-[#0B1F3A]">
                        Organization
                      </dd>
                    </div>
                  </dl>

                  {product.activationNotes ? (
                    <div className="rounded-md border border-[#C7E0F4] bg-[#EFF6FC] p-3 text-xs text-[#1E3A5F] whitespace-pre-line">
                      {product.activationNotes}
                    </div>
                  ) : null}
                </div>

                {isMicrosoft365 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9EEF5] pt-3 text-xs">
                    <a
                      href={MICROSOFT_ADMIN_CENTER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0078D4] hover:underline"
                    >
                      Login to your Microsoft account
                    </a>
                    <Link
                      href="/auth/login"
                      className="font-medium text-[#516275] hover:text-[#0B1F3A]"
                    >
                      Login from Office Professionals
                    </Link>
                  </div>
                ) : !isOneDriveOrSharePoint ? (
                  <div className="flex items-center justify-between border-t border-[#E9EEF5] pt-3 text-xs">
                    <Link
                      href="/account/support"
                      className="font-semibold text-[#0078D4] hover:underline"
                    >
                      Licensing Support
                    </Link>
                    <Link
                      href="/account/subscriptions"
                      className="font-medium text-[#516275] hover:text-[#0B1F3A]"
                    >
                      Subscription Details →
                    </Link>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
