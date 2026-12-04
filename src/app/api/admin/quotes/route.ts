import { NextResponse, type NextRequest } from "next/server";
import type { Prisma, QuoteStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeQuote } from "@/lib/serializers";

export async function GET(req: NextRequest) {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const status = req.nextUrl.searchParams.get("status")?.trim() || "";
  const where: Prisma.QuoteRequestWhereInput = {};
  if (status && status !== "ALL") {
    where.status = status as QuoteStatus;
  }

  const quotes = await prisma.quoteRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return NextResponse.json({ quotes: quotes.map(serializeQuote) });
}
