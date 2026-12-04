import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  const raw = (process.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  let safeUrl = "";
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        safeUrl = parsed.toString().replace(/\/+$/, "");
      }
    } catch {
      safeUrl = "";
    }
  }

  return new NextResponse(
    `window.__MS_PORTAL_VITE_API_URL__ = ${JSON.stringify(safeUrl)};\n`,
    {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}
