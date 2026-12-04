import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { buildCartDTO, clearCartByUserOrSession } from "@/lib/cart";
import { verifySameOrigin } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  const { dto } = await buildCartDTO(user?.id ?? null);
  return NextResponse.json({ cart: dto });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getCurrentUser();
  await clearCartByUserOrSession(user?.id ?? null);
  const { dto } = await buildCartDTO(user?.id ?? null);
  return NextResponse.json({ cart: dto });
}
