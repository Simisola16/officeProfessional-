import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  destroyAllUserSessions,
  requireApiAuth,
} from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  await destroyAllUserSessions(auth.user.id);
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
