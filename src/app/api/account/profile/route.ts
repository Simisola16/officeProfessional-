import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validators";
import { verifySameOrigin } from "@/lib/security";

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

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: auth.user.id },
    data: {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone || null,
      companyName: parsed.data.companyName || null,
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

  return NextResponse.json({
    user: { ...updated, createdAt: updated.createdAt.toISOString() },
  });
}
