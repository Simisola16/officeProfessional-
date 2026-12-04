import { NextResponse, type NextRequest } from "next/server";
import type { EnquiryStatus, EnquiryType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireApiAdmin, STAFF_ROLES } from "@/lib/auth";
import { serializeEnquiry } from "@/lib/serializers";

export async function GET(req: NextRequest) {
  const auth = await requireApiAdmin(STAFF_ROLES);
  if (auth.error) return auth.error;

  const sp = req.nextUrl.searchParams;
  const status = sp.get("status")?.trim() || "";
  const type = sp.get("type")?.trim() || "";

  const where: Prisma.EnquiryWhereInput = {};
  if (status && status !== "ALL") where.status = status as EnquiryStatus;
  if (type && type !== "ALL") where.type = type as EnquiryType;

  const enquiries = await prisma.enquiry.findMany({
    where,
    include: { responses: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return NextResponse.json({
    enquiries: enquiries.map(serializeEnquiry),
  });
}
