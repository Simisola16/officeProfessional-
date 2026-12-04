import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, requireApiAuth } from "@/lib/auth";
import { orgMemberAddSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import {
  ensureUserOrganization,
  getUserOrganizationContext,
} from "@/lib/organizations";
import { sendWelcomeEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const ctx = await getUserOrganizationContext(auth.user.id);
  return NextResponse.json(ctx);
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `account:team:add:${auth.user.id}:${ip}`,
    limit: 25,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  const actorMembership = await ensureUserOrganization(auth.user.id);
  if (actorMembership.role !== "OWNER") {
    return NextResponse.json(
      { error: "Only organization owners can add members or owners." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = orgMemberAddSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid user details." },
      { status: 400 }
    );
  }

  const { fullName, email, role, password } = parsed.data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true, role: true },
  });

  if (existingUser) {
    const alreadyMember = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: actorMembership.organizationId,
          userId: existingUser.id,
        },
      },
    });
    if (alreadyMember) {
      return NextResponse.json(
        { error: "This user is already part of your organization." },
        { status: 409 }
      );
    }

    await prisma.organizationMember.create({
      data: {
        organizationId: actorMembership.organizationId,
        userId: existingUser.id,
        role,
      },
    });
  } else {
    if (!password || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "Provide an initial password (at least 6 characters) for the new user.",
        },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const createdUser = await prisma.user.create({
      data: {
        email,
        fullName,
        passwordHash,
        companyName: actorMembership.organization.name,
        role: "CUSTOMER",
        isActive: true,
        emailVerifiedAt: new Date(),
      },
      select: { id: true, email: true, fullName: true },
    });

    await prisma.organizationMember.create({
      data: {
        organizationId: actorMembership.organizationId,
        userId: createdUser.id,
        role,
      },
    });

    const bundle = await getSiteBundle();
    await sendWelcomeEmail({
      to: createdUser.email,
      fullName: createdUser.fullName,
      brandName: bundle.brand.companyName,
    }).catch(() => {});
  }

  const ctx = await getUserOrganizationContext(auth.user.id);
  return NextResponse.json(ctx, { status: 201 });
}
