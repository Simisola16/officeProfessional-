import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { loginVerifySchema } from "@/lib/validators";
import { getClientIp, hashToken, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { mergeGuestCartIntoUser } from "@/lib/cart";
import {
  hashVerificationCode,
  LOGIN_OTP_MAX_ATTEMPTS,
  timingSafeHashEquals,
} from "@/lib/login-otp";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid verification code." },
      { status: 400 }
    );
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `auth:login-verify:${ip}`,
    limit: 15,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  const challengeHash = hashToken(parsed.data.challengeToken);
  const record = await prisma.loginVerificationCode.findUnique({
    where: { challengeHash },
    include: { user: true },
  });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return NextResponse.json(
      { error: "Verification code expired. Please sign in again." },
      { status: 401 }
    );
  }

  if (!record.user.isActive) {
    return NextResponse.json(
      { error: "Account is inactive. Please contact support." },
      { status: 403 }
    );
  }

  if (record.attempts >= LOGIN_OTP_MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: "Too many incorrect codes. Please sign in again to request a new code." },
      { status: 429 }
    );
  }

  const candidateHash = hashVerificationCode(
    record.challengeHash,
    parsed.data.code
  );
  const isValidCode = timingSafeHashEquals(candidateHash, record.codeHash);

  if (!isValidCode) {
    const updated = await prisma.loginVerificationCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
      select: { attempts: true },
    });
    const remaining = Math.max(0, LOGIN_OTP_MAX_ATTEMPTS - updated.attempts);
    return NextResponse.json(
      {
        error:
          remaining > 0
            ? `Incorrect verification code. ${remaining} attempt${
                remaining === 1 ? "" : "s"
              } remaining.`
            : "Too many incorrect codes. Please sign in again.",
      },
      { status: 401 }
    );
  }

  const consumed = await prisma.loginVerificationCode.updateMany({
    where: {
      id: record.id,
      OR: [{ usedAt: null }, { usedAt: { isSet: false } }],
    },
    data: { usedAt: new Date() },
  });
  if (consumed.count !== 1) {
    return NextResponse.json(
      { error: "Verification code has already been used. Please sign in again." },
      { status: 409 }
    );
  }

  await createSession({
    userId: record.user.id,
    role: record.user.role,
    ipAddress: ip,
    userAgent: req.headers.get("user-agent"),
  });

  await mergeGuestCartIntoUser(record.user.id).catch(() => {});

  return NextResponse.json({
    user: {
      id: record.user.id,
      email: record.user.email,
      fullName: record.user.fullName,
      phone: record.user.phone,
      companyName: record.user.companyName,
      role: record.user.role,
      isActive: record.user.isActive,
      createdAt: record.user.createdAt.toISOString(),
    },
  });
}
