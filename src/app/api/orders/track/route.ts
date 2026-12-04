import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { orderTrackSchema } from "@/lib/validators";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { serializeOrder } from "@/lib/serializers";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `orders:track:${ip}`,
    limit: 15,
    windowMs: 15 * 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSeconds);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = orderTrackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter a valid order number and email." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findFirst({
    where: {
      orderNumber: parsed.data.orderNumber,
      customerEmail: { equals: parsed.data.email, mode: "insensitive" },
    },
    include: {
      items: true,
      events: { orderBy: { createdAt: "asc" } },
      transactions: { orderBy: { createdAt: "desc" }, take: 5 },
      subscriptions: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No order matched that order number and email address." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order: serializeOrder(order, false) });
}
