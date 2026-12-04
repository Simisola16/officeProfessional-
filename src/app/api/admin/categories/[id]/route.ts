import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin } from "@/lib/auth";
import { categoryUpsertSchema } from "@/lib/validators";
import { serializeCategory } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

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
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = categoryUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category update." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.slug !== undefined ? { slug: parsed.data.slug } : {}),
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description || null }
          : {}),
        ...(parsed.data.sortOrder !== undefined
          ? { sortOrder: parsed.data.sortOrder }
          : {}),
        ...(parsed.data.isActive !== undefined
          ? { isActive: parsed.data.isActive }
          : {}),
      },
      include: { _count: { select: { products: true } } },
    });

    await recordAuditLog({
      actorUserId: auth.user.id,
      action: "CATEGORY_UPDATED",
      entityType: "Category",
      entityId: updated.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ category: serializeCategory(updated) });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "P2025") {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }
    if (code === "P2002") {
      return NextResponse.json(
        { error: "Another category already uses this slug." },
        { status: 409 }
      );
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
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete category while ${count} product(s) are assigned to it. Reassign or remove those products first.`,
      },
      { status: 409 }
    );
  }

  await prisma.category.delete({ where: { id } }).catch(() => null);
  await recordAuditLog({
    actorUserId: auth.user.id,
    action: "CATEGORY_DELETED",
    entityType: "Category",
    entityId: id,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
