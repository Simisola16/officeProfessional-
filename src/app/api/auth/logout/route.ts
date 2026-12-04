import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
