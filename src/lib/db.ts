import { PrismaClient } from "@prisma/client";

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export const REPLICA_SET_HELP_MESSAGE =
  "Prisma requires MongoDB to run as a replica set (or MongoDB Atlas) for write operations and transactions. " +
  "Use MongoDB Atlas (mongodb+srv://...), Docker Compose (`docker compose up -d`), or enable `replication.replSetName: rs0` on your local MongoDB instance and run `rs.initiate()`.";

/**
 * Sanitizes MongoDB connection strings for Prisma 6's MongoDB Rust driver:
 * removes duplicate query keys and strips `appName` which can trigger P1013
 * ("repeated options are not allowed") on MongoDB Atlas SRV strings.
 */
export function sanitizeMongoConnectionUrl(
  rawUrl: string | undefined
): string | undefined {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return undefined;
  const qIndex = trimmed.indexOf("?");
  if (qIndex === -1) return trimmed;

  const base = trimmed.slice(0, qIndex);
  const query = trimmed.slice(qIndex + 1);
  const seen = new Set<string>();
  const kept: string[] = [];

  for (const part of query.split("&")) {
    if (!part) continue;
    const eqIndex = part.indexOf("=");
    const key = (eqIndex === -1 ? part : part.slice(0, eqIndex)).trim();
    const lower = key.toLowerCase();
    if (!key || lower === "appname" || seen.has(lower)) {
      continue;
    }
    seen.add(lower);
    kept.push(part);
  }

  return kept.length > 0 ? `${base}?${kept.join("&")}` : base;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const sanitizedDbUrl = sanitizeMongoConnectionUrl(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(sanitizedDbUrl ? { datasources: { db: { url: sanitizedDbUrl } } } : {}),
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
