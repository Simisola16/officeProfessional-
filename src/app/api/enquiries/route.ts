import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, requireApiAuth } from "@/lib/auth";
import { enquiryCreateSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { generateReference } from "@/lib/utils";
import { serializeEnquiry } from "@/lib/serializers";
import { getSiteBundle } from "@/lib/content";
import { sendEnquiryConfirmationEmail } from "@/lib/email";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const enquiries = await prisma.enquiry.findMany({
    where: {
      OR: [
        { userId: auth.user.id },
        { email: { equals: auth.user.email, mode: "insensitive" } },
      ],
    },
    include: { responses: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    enquiries: enquiries.map(serializeEnquiry),
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `enquiries:create:${ip}`,
    limit: 12,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please check the form fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();
  const data = parsed.data;
  const reference = generateReference(data.type === "SUPPORT" ? "SUP" : "ENQ");

  const enquiry = await prisma.enquiry.create({
    data: {
      reference,
      type: data.type,
      priority: data.priority,
      userId: user?.id ?? null,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      companyName: data.companyName || null,
      orderNumber: data.orderNumber ? data.orderNumber.toUpperCase() : null,
      subject: data.subject,
      message: data.message,
    },
    include: { responses: { orderBy: { createdAt: "asc" } } },
  });

  const bundle = await getSiteBundle();
  const emailResult = await sendEnquiryConfirmationEmail({
    to: enquiry.email,
    name: enquiry.name,
    reference: enquiry.reference,
    type: enquiry.type,
    priority: enquiry.priority,
    subject: enquiry.subject,
    message: enquiry.message,
    orderNumber: enquiry.orderNumber,
    companyName: enquiry.companyName,
    supportEmail: bundle.brand.supportEmail,
    brandName: bundle.brand.companyName,
  }).catch(() => ({ sent: false }));

  return NextResponse.json(
    {
      enquiry: serializeEnquiry(enquiry),
      emailSent: emailResult.sent,
      message: `Your ${
        data.type === "SUPPORT" ? "support request" : "message"
      } has been received (Ref: ${enquiry.reference}). Our team will follow up shortly.`,
    },
    { status: 201 }
  );
}
