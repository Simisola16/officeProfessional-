import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { loginResendSchema } from "@/lib/validators";
import { getClientIp, hashToken, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { issueLoginVerificationChallenge } from "@/lib/login-otp";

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

  const parsed = loginResendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid verification session." },
      { status: 400 }
    );
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `auth:login-resend:${ip}`,
    limit: 5,
    windowMs: 10 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  const challengeHash = hashToken(parsed.data.challengeToken);
  const record = await prisma.loginVerificationCode.findUnique({
    where: { challengeHash },
    include: { user: true },
  });

  if (
    !record ||
    record.usedAt ||
    record.expiresAt < new Date() ||
    !record.user.isActive
  ) {
    return NextResponse.json(
      { error: "Verification session expired. Please sign in again." },
      { status: 401 }
    );
  }

  const issued = await issueLoginVerificationChallenge({
    userId: record.user.id,
    email: record.user.email,
    fullName: record.user.fullName,
  });

  if (!issued.ok) {
    return NextResponse.json({ error: issued.error }, { status: 502 });
  }

  return NextResponse.json({
    sent: true,
    challengeToken: issued.challengeToken,
    maskedEmail: issued.maskedEmail,
    expiresInSeconds: issued.expiresInSeconds,
  });
}
