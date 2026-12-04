import type { OrgMemberRole } from "@prisma/client";
import { prisma } from "@/lib/db";

export interface OrganizationMemberDTO {
  id: string;
  userId: string;
  role: OrgMemberRole;
  fullName: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export interface OrganizationSummaryDTO {
  id: string;
  name: string;
  slug: string;
  tenantDomain: string | null;
}

function slugifyOrgName(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "workspace";
}

export async function ensureUserOrganization(userId: string) {
  const existingMembership = await prisma.organizationMember.findFirst({
    where: { userId },
    include: { organization: true },
    orderBy: { createdAt: "asc" },
  });

  if (existingMembership) {
    return existingMembership;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      companyName: true,
    },
  });

  if (!user) {
    throw new Error("User not found.");
  }

  const orgName = user.companyName?.trim() || `${user.fullName}'s Workspace`;
  const emailDomain = user.email.split("@")[1]?.toLowerCase() || null;
  const uniqueSuffix = user.id.slice(-6);
  const slug = `${slugifyOrgName(orgName)}-${uniqueSuffix}`;

  const org = await prisma.organization.create({
    data: {
      name: orgName,
      slug,
      tenantDomain: emailDomain,
    },
  });

  const membership = await prisma.organizationMember.create({
    data: {
      organizationId: org.id,
      userId: user.id,
      role: "OWNER",
    },
    include: { organization: true },
  });

  await prisma.customerSubscription.updateMany({
    where: {
      OR: [
        { userId: user.id },
        { customerEmail: { equals: user.email, mode: "insensitive" } },
      ],
      AND: [{ OR: [{ organizationId: null }, { organizationId: { isSet: false } }] }],
    },
    data: { organizationId: org.id },
  });

  return membership;
}

export async function getUserOrganizationContext(userId: string) {
  const membership = await ensureUserOrganization(userId);
  const membersRaw = await prisma.organizationMember.findMany({
    where: { organizationId: membership.organizationId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          isActive: true,
        },
      },
    },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  const members: OrganizationMemberDTO[] = membersRaw.map((m) => ({
    id: m.id,
    userId: m.userId,
    role: m.role,
    fullName: m.user.fullName,
    email: m.user.email,
    isActive: m.user.isActive,
    createdAt: m.createdAt.toISOString(),
  }));

  return {
    organization: {
      id: membership.organization.id,
      name: membership.organization.name,
      slug: membership.organization.slug,
      tenantDomain: membership.organization.tenantDomain,
    } satisfies OrganizationSummaryDTO,
    myRole: membership.role,
    members,
  };
}

export async function getOrganizationSubscriptionsForUser(
  userId: string,
  userEmail: string
) {
  const membership = await prisma.organizationMember.findFirst({
    where: { userId },
    select: { organizationId: true },
    orderBy: { createdAt: "asc" },
  });

  return prisma.customerSubscription.findMany({
    where: {
      OR: [
        ...(membership ? [{ organizationId: membership.organizationId }] : []),
        { userId },
        { customerEmail: { equals: userEmail, mode: "insensitive" } },
      ],
    },
    orderBy: [{ createdAt: "desc" }],
  });
}
