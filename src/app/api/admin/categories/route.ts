import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { categoryUpsertSchema } from "@/lib/validators";
import { serializeCategory } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return NextResponse.json({
    categories: categories.map(serializeCategory),
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = categoryUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category data." },
      { status: 400 }
    );
  }

  try {
    const category = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
      include: { _count: { select: { products: true } } },
    });

    await recordAuditLog({
      actorUserId: auth.user.id,
      action: "CATEGORY_CREATED",
      entityType: "Category",
      entityId: category.id,
      details: { name: category.name },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json(
      { category: serializeCategory(category) },
      { status: 201 }
    );
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json(
        { error: "A category with this slug already exists." },
        { status: 409 }
      );
    }
    throw err;
  }
}
