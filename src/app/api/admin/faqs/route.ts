import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ADMIN_ROLES, requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { faqUpsertSchema } from "@/lib/validators";
import { serializeFaq } from "@/lib/serializers";
import { verifySameOrigin } from "@/lib/security";

export async function GET() {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const faqs = await prisma.faq.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ faqs: faqs.map(serializeFaq) });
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

  const parsed = faqUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid FAQ data." },
      { status: 400 }
    );
  }

  const faq = await prisma.faq.create({ data: parsed.data });
  return NextResponse.json({ faq: serializeFaq(faq) }, { status: 201 });
}
