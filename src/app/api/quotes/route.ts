import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { quoteCreateSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { generateReference } from "@/lib/utils";
import { serializeQuote } from "@/lib/serializers";
import { sendQuoteConfirmationEmail } from "@/lib/email";
import { getSiteBundle } from "@/lib/content";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `quotes:create:${ip}`,
    limit: 10,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = quoteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please complete required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();
  const data = parsed.data;
  const reference = generateReference("QT");

  const quote = await prisma.quoteRequest.create({
    data: {
      reference,
      userId: user?.id ?? null,
      companyName: data.companyName,
      contactName: data.contactName,
      email: data.email,
      phone: data.phone,
      organizationSize: data.organizationSize,
      services: data.services,
      interestedPlans: data.interestedPlans,
      estimatedSeats: data.estimatedSeats ?? null,
      billingPreference: data.billingPreference || null,
      currentDomain: data.currentDomain || null,
      timeline: data.timeline || null,
      requirements: data.requirements || null,
    },
  });

  const bundle = await getSiteBundle();
  await sendQuoteConfirmationEmail({
    to: quote.email,
    contactName: quote.contactName,
    companyName: quote.companyName,
    reference: quote.reference,
    brandName: bundle.brand.companyName,
  }).catch(() => {});

  return NextResponse.json(
    {
      quote: serializeQuote(quote),
      message: `Quote request submitted successfully (Ref: ${quote.reference}). We will prepare your tailored proposal and follow up by email.`,
    },
    { status: 201 }
  );
}
