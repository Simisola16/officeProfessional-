import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import {
  destroyAllUserSessions,
  hashPassword,
  requireApiAuth,
} from "@/lib/auth";
import { orgMemberResetPasswordSchema } from "@/lib/validators";
import {
  generateOpaqueToken,
  hashToken,
  verifySameOrigin,
} from "@/lib/security";
import { ensureUserOrganization } from "@/lib/organizations";
import { getAppUrl } from "@/lib/env";
import { sendPasswordResetEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";

export async function POST(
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
      { error: "Only organization owners can reset member passwords." },
      { status: 403 }
    );
  }

  const target = await prisma.organizationMember.findFirst({
    where: {
      id: memberId,
      organizationId: actorMembership.organizationId,
    },
    include: {
      user: {
        select: { id: true, email: true, fullName: true, isActive: true },
      },
    },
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

  const parsed = orgMemberResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid password reset input." },
      { status: 400 }
    );
  }

  if (parsed.data.mode === "send_reset_link") {
    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.updateMany({
      where: {
        userId: target.userId,
        OR: [{ usedAt: null }, { usedAt: { isSet: false } }],
      },
      data: { usedAt: new Date() },
    });

    await prisma.passwordResetToken.create({
      data: {
        tokenHash,
        userId: target.userId,
        expiresAt,
        usedAt: null,
      },
    });

    const resetUrl = `${getAppUrl()}/auth/reset-password?token=${encodeURIComponent(
      rawToken
    )}`;
    const bundle = await getSiteBundle();
    const sent = await sendPasswordResetEmail({
      to: target.user.email,
      fullName: target.user.fullName,
      resetUrl,
      brandName: bundle.brand.companyName,
    });

    return NextResponse.json({
      ok: true,
      mode: "send_reset_link",
      emailSent: sent.sent,
      ...(sent.skipped ? { resetUrl } : {}),
      message: sent.sent
        ? `Password reset email sent to ${target.user.email}.`
        : `Reset link generated for ${target.user.email} (email service is not configured).`,
    });
  }

  const newPw = parsed.data.newPassword?.trim();
  if (!newPw || newPw.length < 6) {
    return NextResponse.json(
      { error: "New password must be at least 6 characters." },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(newPw);
  await prisma.user.update({
    where: { id: target.userId },
    data: { passwordHash },
  });

  if (target.userId !== auth.user.id) {
    await destroyAllUserSessions(target.userId);
  }

  return NextResponse.json({
    ok: true,
    mode: "set_password",
    message: `Password updated for ${target.user.email}.`,
  });
}
