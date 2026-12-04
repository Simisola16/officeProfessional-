import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  getCloudinaryConfig,
  getConfiguredPaymentProviders,
  getResendConfig,
} from "@/lib/env";

export async function GET() {
  try {
    await prisma.$runCommandRaw({ ping: 1 });
    return NextResponse.json({
      status: "ok",
      database: "connected",
      provider: "mongodb",
      integrations: {
        payments: getConfiguredPaymentProviders(),
        email: getResendConfig().enabled,
        cloudinary: getCloudinaryConfig().enabled,
      },
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { status: "error", database: "disconnected" },
      { status: 503 }
    );
  }
}
