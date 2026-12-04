import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/security";
import { sendLoginVerificationCodeEmail } from "@/lib/email";

export const LOGIN_OTP_TTL_MINUTES = 10;
export const LOGIN_OTP_TTL_SECONDS = LOGIN_OTP_TTL_MINUTES * 60;
export const LOGIN_OTP_MAX_ATTEMPTS = 5;

export function generateSixDigitCode(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashVerificationCode(challengeHash: string, code: string): string {
  return hashToken(`${challengeHash}:${code}`);
}

export function timingSafeHashEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function maskEmailAddress(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }
  return `${local[0]}${"*".repeat(Math.min(4, local.length - 2))}${local.slice(-1)}@${domain}`;
}

export async function issueLoginVerificationChallenge(params: {
  userId: string;
  email: string;
  fullName: string;
}) {
  await prisma.loginVerificationCode.updateMany({
    where: {
      userId: params.userId,
      OR: [{ usedAt: null }, { usedAt: { isSet: false } }],
    },
    data: { usedAt: new Date() },
  });

  const challengeToken = generateOpaqueToken(32);
  const challengeHash = hashToken(challengeToken);
  const code = generateSixDigitCode();
  const codeHash = hashVerificationCode(challengeHash, code);
  const expiresAt = new Date(Date.now() + LOGIN_OTP_TTL_SECONDS * 1000);

  const record = await prisma.loginVerificationCode.create({
    data: {
      challengeHash,
      codeHash,
      userId: params.userId,
      expiresAt,
      usedAt: null,
    },
  });

  const emailResult = await sendLoginVerificationCodeEmail({
    to: params.email,
    fullName: params.fullName,
    code,
    expiresMinutes: LOGIN_OTP_TTL_MINUTES,
  });

  if (!emailResult.sent) {
    await prisma.loginVerificationCode.delete({ where: { id: record.id } }).catch(() => {});
    return {
      ok: false as const,
      error: emailResult.skipped
        ? "Email delivery is not configured yet. Set RESEND_API_KEY and EMAIL_FROM to send sign-in verification codes."
        : emailResult.error || "Unable to send verification code email.",
    };
  }

  return {
    ok: true as const,
    challengeToken,
    maskedEmail: maskEmailAddress(params.email),
    expiresInSeconds: LOGIN_OTP_TTL_SECONDS,
  };
}
