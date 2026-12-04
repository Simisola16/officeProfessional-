import { NextResponse } from "next/server";
import { getPrismaErrorCode, isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin } from "@/lib/auth";
import { faqUpsertSchema } from "@/lib/validators";
import { serializeFaq } from "@/lib/serializers";
import { verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = faqUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid FAQ update." },
      { status: 400 }
    );
  }

  try {
    const faq = await prisma.faq.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ faq: serializeFaq(faq) });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2025") {
      return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
    }
    throw err;
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
  }
  await prisma.faq.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
