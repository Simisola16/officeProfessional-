import { NextResponse } from "next/server";
import { getPrismaErrorCode, prisma, REPLICA_SET_HELP_MESSAGE } from "@/lib/db";
import {
  getCloudinaryConfig,
  getConfiguredPaymentProviders,
  getResendConfig,
} from "@/lib/env";

export async function GET() {
  try {
    await prisma.$runCommandRaw({ ping: 1 });

    let topology: "replica_set" | "sharded" | "standalone" | "unknown" = "unknown";
    let mongoVersion: string | null = null;

    try {
      const hello = (await prisma.$runCommandRaw({ hello: 1 })) as {
        setName?: string;
        msg?: string;
      };
      if (hello?.msg === "isdbgrid") {
        topology = "sharded";
      } else if (typeof hello?.setName === "string" && hello.setName.length > 0) {
        topology = "replica_set";
      } else {
        topology = "standalone";
      }
    } catch {
      // Some restricted MongoDB users may not allow hello; keep unknown
    }

    try {
      const buildInfo = (await prisma.$runCommandRaw({ buildInfo: 1 })) as {
        version?: string;
      };
      if (typeof buildInfo?.version === "string") {
        mongoVersion = buildInfo.version;
      }
    } catch {
      // buildInfo may require elevated privileges on hosted clusters
    }

    const transactionsSupported =
      topology === "replica_set" || topology === "sharded";

    return NextResponse.json({
      status: "ok",
      database: "connected",
      provider: "mongodb",
      ...(mongoVersion ? { mongoVersion } : {}),
      topology,
      transactionsSupported,
      ...(topology === "standalone"
        ? { warning: REPLICA_SET_HELP_MESSAGE }
        : {}),
      integrations: {
        payments: getConfiguredPaymentProviders(),
        email: getResendConfig().enabled,
        cloudinary: getCloudinaryConfig().enabled,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const code = getPrismaErrorCode(err);
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        provider: "mongodb",
        ...(code ? { code } : {}),
      },
      { status: 503 }
    );
  }
}
