import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validators";
import {
  generateOpaqueToken,
  getClientIp,
  hashToken,
  verifySameOrigin,
} from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { getAppUrl } from "@/lib/env";
import { sendPasswordResetEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `auth:forgot:${ip}`,
    limit: 6,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, email: true, fullName: true, isActive: true },
  });

  // Always return non-enumerating success message
  if (user && user.isActive) {
    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        OR: [{ usedAt: null }, { usedAt: { isSet: false } }],
      },
      data: { usedAt: new Date() },
    });

    await prisma.passwordResetToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
        usedAt: null,
      },
    });

    const resetUrl = `${getAppUrl()}/auth/reset-password?token=${encodeURIComponent(
      rawToken
    )}`;
    const bundle = await getSiteBundle();
    const sent = await sendPasswordResetEmail({
      to: user.email,
      fullName: user.fullName,
      resetUrl,
      brandName: bundle.brand.companyName,
    });

    if (sent.skipped && process.env.NODE_ENV !== "production") {
      console.info(
        `[DEV] Email service not configured. Password reset requested for ${user.email}.`
      );
    }
  }

  return NextResponse.json({
    ok: true,
    message:
      "If an account matches that email address, a password reset link has been sent.",
  });
}
