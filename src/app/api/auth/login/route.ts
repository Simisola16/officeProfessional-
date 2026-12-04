import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `auth:login:${ip}:${email}`,
    limit: 12,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return NextResponse.json(
      { error: "Invalid email address or password." },
      { status: 401 }
    );
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "Invalid email address or password." },
      { status: 401 }
    );
  }

  const issued = await issueLoginVerificationChallenge({
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
  });

  if (!issued.ok) {
    return NextResponse.json({ error: issued.error }, { status: 502 });
  }

  return NextResponse.json({
    requiresVerification: true,
    challengeToken: issued.challengeToken,
    maskedEmail: issued.maskedEmail,
    expiresInSeconds: issued.expiresInSeconds,
  });
}
