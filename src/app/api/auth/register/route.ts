import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { mergeGuestCartIntoUser } from "@/lib/cart";
import { sendWelcomeEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `auth:register:${ip}`,
    limit: 8,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { email, fullName, phone, companyName, password } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email address already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      phone: phone || null,
      companyName: companyName || null,
      role: "CUSTOMER",
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      companyName: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  // Link any historical guest orders/subscriptions placed with the same email
  await prisma.customerSubscription.updateMany({
    where: {
      customerEmail: email,
      OR: [{ userId: null }, { userId: { isSet: false } }],
    },
    data: { userId: user.id },
  });

  await createSession({
    userId: user.id,
    role: user.role,
    ipAddress: ip,
    userAgent: req.headers.get("user-agent"),
  });

  await mergeGuestCartIntoUser(user.id).catch(() => {});

  const bundle = await getSiteBundle();
  await sendWelcomeEmail({
    to: user.email,
    fullName: user.fullName,
    phone: user.phone,
    companyName: user.companyName,
    supportEmail: bundle.brand.supportEmail,
    brandName: bundle.brand.companyName,
  }).catch((err) => {
    console.error("Registration notification email failed:", err);
  });

  return NextResponse.json(
    {
      user: {
        ...user,
        createdAt: user.createdAt.toISOString(),
      },
    },
    { status: 201 }
  );
}
