import { NextResponse } from "next/server";
import { isValidObjectId, prisma } from "@/lib/db";
import { requireApiAuth } from "@/lib/auth";
import { customerEnquiryReplySchema } from "@/lib/validators";
import { serializeEnquiry } from "@/lib/serializers";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { getSiteBundle } from "@/lib/content";
import { sendCustomerTicketReplyAlertEmail } from "@/lib/email";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `enquiries:customer-reply:${auth.user.id}:${ip}`,
    limit: 20,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const ownsTicket =
    existing.userId === auth.user.id ||
    existing.email.toLowerCase() === auth.user.email.toLowerCase();
  if (!ownsTicket) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (existing.status === "CLOSED") {
    return NextResponse.json(
      { error: "This ticket is closed. Please open a new support ticket." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = customerEnquiryReplySchema.safeParse(body);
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
        isStaff: false,
        message: parsed.data.message,
      },
    });
    return db.enquiry.update({
      where: { id },
      data: {
        status: existing.status === "RESOLVED" ? "IN_PROGRESS" : existing.status,
      },
      include: { responses: { orderBy: { createdAt: "asc" } } },
    });
  });

  const bundle = await getSiteBundle();
  await sendCustomerTicketReplyAlertEmail({
    reference: updated.reference,
    subject: updated.subject,
    customerName: auth.user.fullName,
    customerEmail: auth.user.email,
    replyMessage: parsed.data.message,
    supportEmail: bundle.brand.supportEmail,
    brandName: bundle.brand.companyName,
  }).catch(() => {});

  return NextResponse.json(
    { enquiry: serializeEnquiry(updated) },
    { status: 201 }
  );
}
