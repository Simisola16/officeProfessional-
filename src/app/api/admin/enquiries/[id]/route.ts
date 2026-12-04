import { NextResponse } from "next/server";
import { getPrismaErrorCode, isValidObjectId, prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { enquiryUpdateSchema } from "@/lib/validators";
import { serializeEnquiry } from "@/lib/serializers";
import { verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        ...(parsed.data.priority !== undefined
          ? { priority: parsed.data.priority }
          : {}),
      },
      include: { responses: { orderBy: { createdAt: "asc" } } },
    });

    return NextResponse.json({ enquiry: serializeEnquiry(updated) });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2025") {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    throw err;
  }
}
