import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/security";

export const SESSION_COOKIE_NAME = "mc_session";
const CUSTOMER_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const STAFF_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const BCRYPT_ROUNDS = 12;

export const STAFF_ROLES: Role[] = ["SUPPORT_AGENT", "ADMIN", "SUPER_ADMIN"];
export const ADMIN_ROLES: Role[] = ["ADMIN", "SUPER_ADMIN"];
export const SUPER_ADMIN_ROLES: Role[] = ["SUPER_ADMIN"];

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  companyName: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export function isStaffRole(role: Role): boolean {
  return STAFF_ROLES.includes(role);
}

export function canManageCatalogue(role: Role): boolean {
  return ADMIN_ROLES.includes(role);
}

export function canManageRoles(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

function getCookieSecureFlag(): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  // Allow HTTP cookies when explicitly testing production build on localhost
  if (appUrl.startsWith("http://localhost") || appUrl.startsWith("http://127.0.0.1")) {
    return false;
  }
  return true;
}

export async function createSession(params: {
  userId: string;
  role: Role;
  ipAddress?: string;
  userAgent?: string | null;
}): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const ttl = isStaffRole(params.role) ? STAFF_TTL_MS : CUSTOMER_TTL_MS;
  const expiresAt = new Date(Date.now() + ttl);

  await prisma.session.create({
    data: {
      tokenHash,
      userId: params.userId,
      expiresAt,
      ipAddress: params.ipAddress?.slice(0, 64) || null,
      userAgent: params.userAgent?.slice(0, 255) || null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: getCookieSecureFlag(),
    path: "/",
    expires: expiresAt,
  });

  return { rawToken, expiresAt };
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: getCookieSecureFlag(),
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          companyName: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt < new Date() || !session.user.isActive) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return session;
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await getCurrentSession();
  if (!session) return null;
  return {
    id: session.user.id,
    email: session.user.email,
    fullName: session.user.fullName,
    phone: session.user.phone,
    companyName: session.user.companyName,
    role: session.user.role,
    isActive: session.user.isActive,
    createdAt: session.user.createdAt.toISOString(),
  };
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.session.deleteMany({ where: { tokenHash } }).catch(() => {});
  }
  await clearSessionCookie();
}

export async function destroyAllUserSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}

export async function requireAuth(nextPath = "/account"): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export async function requireAdmin(
  allowedRoles: Role[] = STAFF_ROLES,
  nextPath = "/admin"
): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  }
  if (!allowedRoles.includes(user.role)) {
    redirect("/account?error=forbidden");
  }
  return user;
}

export async function requireApiAuth(): Promise<
  { user: SafeUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }
  return { user, error: null };
}

export async function requireApiAdmin(
  allowedRoles: Role[] = STAFF_ROLES
): Promise<
  { user: SafeUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }
  if (!allowedRoles.includes(user.role)) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Forbidden. Insufficient permissions for this operation." },
        { status: 403 }
      ),
    };
  }
  return { user, error: null };
}
