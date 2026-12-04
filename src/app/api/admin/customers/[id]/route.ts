import { NextResponse } from "next/server";
import { getPrismaErrorCode, isValidObjectId, prisma } from "@/lib/db";
import {
  destroyAllUserSessions,
  requireApiAdmin,
  STAFF_ROLES,
  SUPER_ADMIN_ROLES,
} from "@/lib/auth";
import { customerAdminPatchSchema } from "@/lib/validators";
import {
  serializeEnquiry,
  serializeOrder,
  serializeSubscription,
} from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      companyName: true,
      role: true,
      isActive: true,
      createdAt: true,
      orders: { orderBy: { createdAt: "desc" }, take: 20, include: { items: true } },
      subscriptions: { orderBy: { createdAt: "desc" } },
      enquiries: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  return NextResponse.json({
    customer: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      companyName: user.companyName,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      orders: user.orders.map((o) => serializeOrder(o, true)),
      subscriptions: user.subscriptions.map(serializeSubscription),
      enquiries: user.enquiries.map(serializeEnquiry),
    },
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(SUPER_ADMIN_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }
  if (id === auth.user.id) {
    return NextResponse.json(
      { error: "You cannot modify your own role or deactivate your own account." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = customerAdminPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update." },
      { status: 400 }
    );
  }

  let updated;
  try {
    updated = await prisma.user.update({
      where: { id },
      data: {
        ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
        ...(parsed.data.isActive !== undefined
          ? { isActive: parsed.data.isActive }
          : {}),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
      },
    });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2025") {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }
    throw err;
  }

  if (parsed.data.isActive === false) {
    await destroyAllUserSessions(id);
  }

  await recordAuditLog({
    actorUserId: auth.user.id,
    action: "USER_ROLE_OR_STATUS_UPDATED",
    entityType: "User",
    entityId: id,
    details: { role: updated.role, isActive: updated.isActive },
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ user: updated });
}
