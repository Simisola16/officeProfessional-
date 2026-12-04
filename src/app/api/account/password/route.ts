import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  createSession,
  destroyAllUserSessions,
  hashPassword,
  requireApiAuth,
  verifyPassword,
} from "@/lib/auth";
import { passwordChangeSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = passwordChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400 }
    );
  }

  const record = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: { id: true, passwordHash: true, role: true },
  });
  if (!record) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const matches = await verifyPassword(
    parsed.data.currentPassword,
    record.passwordHash
  );
  if (!matches) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 400 }
    );
  }

  const newHash = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({
    where: { id: record.id },
    data: { passwordHash: newHash },
  });

  // Rotate sessions cleanly so any stolen token is invalidated
  await destroyAllUserSessions(record.id);
  await createSession({
    userId: record.id,
    role: record.role,
    ipAddress: getClientIp(req),
    userAgent: req.headers.get("user-agent"),
  });

  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
