import { prisma } from "@/lib/db";

export async function recordAuditLog(params: {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        details: params.details ? (params.details as object) : undefined,
        ipAddress: params.ipAddress?.slice(0, 64) ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}
