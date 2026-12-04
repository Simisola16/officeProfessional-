import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import { destroyAllUserSessions, requireApiAuth } from "@/lib/auth";
import { orgMemberUpdateSchema } from "@/lib/validators";
import { verifySameOrigin } from "@/lib/security";
import {
  ensureUserOrganization,
  getUserOrganizationContext,
} from "@/lib/organizations";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { memberId } = await context.params;
  if (!isValidObjectId(memberId)) {
    return NextResponse.json({ error: "Team user not found." }, { status: 404 });
  }

  const actorMembership = await ensureUserOrganization(auth.user.id);
  if (actorMembership.role !== "OWNER") {
    return NextResponse.json(
      { error: "Only organization owners can update team roles or status." },
      { status: 403 }
    );
  }

  const target = await prisma.organizationMember.findFirst({
    where: {
      id: memberId,
      organizationId: actorMembership.organizationId,
    },
    include: { user: { select: { id: true, isActive: true } } },
  });

  if (!target) {
    return NextResponse.json({ error: "Team user not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = orgMemberUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const { role, isActive } = parsed.data;

  const demotingLastOwner =
    target.role === "OWNER" &&
    ((role !== undefined && role !== "OWNER") || isActive === false);

  if (demotingLastOwner) {
    const activeOwnerCount = await prisma.organizationMember.count({
      where: {
        organizationId: actorMembership.organizationId,
        role: "OWNER",
        user: { isActive: true },
      },
    });
    if (activeOwnerCount <= 1) {
      return NextResponse.json(
        {
          error:
            "At least one active owner is required. Add or promote another owner first.",
        },
        { status: 400 }
      );
    }
  }

  if (role !== undefined && role !== target.role) {
    await prisma.organizationMember.update({
      where: { id: target.id },
      data: { role },
    });
  }

  if (isActive !== undefined && target.userId !== auth.user.id) {
    await prisma.user.update({
      where: { id: target.userId },
      data: { isActive },
    });
    if (!isActive) {
      await destroyAllUserSessions(target.userId);
    }
  } else if (isActive === false && target.userId === auth.user.id) {
    return NextResponse.json(
      { error: "You cannot deactivate your own signed-in account here." },
      { status: 400 }
    );
  }

  const ctx = await getUserOrganizationContext(auth.user.id);
  return NextResponse.json(ctx);
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ memberId: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const { memberId } = await context.params;
  if (!isValidObjectId(memberId)) {
    return NextResponse.json({ error: "Team user not found." }, { status: 404 });
  }

  const actorMembership = await ensureUserOrganization(auth.user.id);
  if (actorMembership.role !== "OWNER") {
    return NextResponse.json(
      { error: "Only organization owners can remove team users." },
      { status: 403 }
    );
  }

  const target = await prisma.organizationMember.findFirst({
    where: {
      id: memberId,
      organizationId: actorMembership.organizationId,
    },
  });

  if (!target) {
    return NextResponse.json({ error: "Team user not found." }, { status: 404 });
  }

  if (target.userId === auth.user.id) {
    return NextResponse.json(
      { error: "You cannot remove yourself from the organization." },
      { status: 400 }
    );
  }

  if (target.role === "OWNER") {
    const ownerCount = await prisma.organizationMember.count({
      where: {
        organizationId: actorMembership.organizationId,
        role: "OWNER",
      },
    });
    if (ownerCount <= 1) {
      return NextResponse.json(
        { error: "Cannot remove the last remaining owner." },
        { status: 400 }
      );
    }
  }

  await prisma.organizationMember.delete({ where: { id: target.id } });
  const ctx = await getUserOrganizationContext(auth.user.id);
  return NextResponse.json(ctx);
}
