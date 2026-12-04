import { PrismaClient } from "@prisma/client";

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export const REPLICA_SET_HELP_MESSAGE =
  "Prisma requires MongoDB to run as a replica set (or MongoDB Atlas) for write operations and transactions. " +
  "Use MongoDB Atlas (mongodb+srv://...), Docker Compose (`docker compose up -d`), or enable `replication.replSetName: rs0` on your local MongoDB instance and run `rs.initiate()`.";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Validate that a route/body identifier is a 24-character hex MongoDB ObjectId
 * before querying Prisma `@db.ObjectId` fields (avoids P2023 500 errors).
 */
export function isValidObjectId(value: string | null | undefined): value is string {
  return typeof value === "string" && OBJECT_ID_REGEX.test(value);
}

export function getPrismaErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== "object") return undefined;
  const code = (err as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}

export function isReplicaSetRequiredError(err: unknown): boolean {
  return getPrismaErrorCode(err) === "P2031";
}
