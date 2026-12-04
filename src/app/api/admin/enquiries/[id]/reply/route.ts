import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { enquiryReplySchema } from "@/lib/validators";
import { serializeEnquiry } from "@/lib/serializers";
import { verifySameOrigin } from "@/lib/security";
import { sendEnquiryReplyEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";

export async function POST(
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
  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquiryReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Reply cannot be empty." },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (db) => {
    await db.enquiryResponse.create({
      data: {
        enquiryId: id,
        authorUserId: auth.user.id,
        authorName: auth.user.fullName,
        isStaff: true,
        message: parsed.data.message,
      },
    });
    return db.enquiry.update({
      where: { id },
      data: {
        status:
          parsed.data.status ??
          (existing.status === "NEW" ? "IN_PROGRESS" : existing.status),
      },
      include: { responses: { orderBy: { createdAt: "asc" } } },
    });
  });

  if (parsed.data.sendEmail) {
    const bundle = await getSiteBundle();
    await sendEnquiryReplyEmail({
      to: updated.email,
      name: updated.name,
      reference: updated.reference,
      subject: updated.subject,
      replyMessage: parsed.data.message,
      brandName: bundle.brand.companyName,
    }).catch(() => {});
  }

  return NextResponse.json({ enquiry: serializeEnquiry(updated) }, { status: 201 });
}
