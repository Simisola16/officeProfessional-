import { NextResponse } from "next/server";
import { getPrismaErrorCode, isValidObjectId, prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { quoteUpdateSchema } from "@/lib/validators";
import { ngnToKobo } from "@/lib/money";
import { serializeQuote } from "@/lib/serializers";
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
    return NextResponse.json({ error: "Quote request not found." }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = quoteUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  let quotedAmountKobo: bigint | null | undefined = undefined;
  if (parsed.data.quotedAmountNgn !== undefined) {
    try {
      quotedAmountKobo = ngnToKobo(parsed.data.quotedAmountNgn);
    } catch {
      return NextResponse.json({ error: "Invalid quoted amount." }, { status: 400 });
    }
  }

  try {
    const updated = await prisma.quoteRequest.update({
      where: { id },
      data: {
        ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        ...(quotedAmountKobo !== undefined ? { quotedAmountKobo } : {}),
        ...(parsed.data.adminNotes !== undefined
          ? { adminNotes: parsed.data.adminNotes || null }
          : {}),
      },
    });

    return NextResponse.json({ quote: serializeQuote(updated) });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2025") {
      return NextResponse.json({ error: "Quote request not found." }, { status: 404 });
    }
    throw err;
  }
}
