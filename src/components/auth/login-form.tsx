"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, LogIn, Mail, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOptionalCart } from "@/components/providers/cart-provider";

function getClientSafeNext(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return null;
  }
  return raw;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cartCtx = useOptionalCart();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [challengeToken, setChallengeToken] = React.useState<string | null>(
    null
  );
  const [maskedEmail, setMaskedEmail] = React.useState<string>("");
  const [code, setCode] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  async function completeSignedInNavigation(role: string) {
    await cartCtx?.refreshCart();
    const requested = getClientSafeNext(searchParams.get("next"));
    const isStaff = ["SUPPORT_AGENT", "ADMIN", "SUPER_ADMIN"].includes(role);
    router.push(requested || (isStaff ? "/admin" : "/account"));
    router.refresh();
  }

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        requiresVerification?: boolean;
        challengeToken?: string;
        maskedEmail?: string;
        user?: { role: string };
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Invalid email address or password.");
        return;
      }

      if (data.requiresVerification && data.challengeToken) {
        setChallengeToken(data.challengeToken);
        setMaskedEmail(data.maskedEmail || email);
        setCode("");
        setNotice(
          `We sent a 6-digit verification code to ${data.maskedEmail || email}.`
        );
        return;
      }

      if (data.user) {
        await completeSignedInNavigation(data.user.role);
        return;
      }

      setError("Unexpected response while signing in. Please try again.");
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;

    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeToken,
          code: code.replace(/\s+/g, ""),
        }),
      });
      const data = (await res.json()) as {
        user?: { role: string };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error || "Invalid or expired verification code.");
        return;
      }

      await completeSignedInNavigation(data.user.role);
    } catch {
      setError("Network error while verifying code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!challengeToken || resending) return;

    setError(null);
    setNotice(null);
    setResending(true);

    try {
      const res = await fetch("/api/auth/login/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeToken }),
      });
      const data = (await res.json()) as {
        sent?: boolean;
        challengeToken?: string;
        maskedEmail?: string;
        error?: string;
      };

      if (!res.ok || !data.challengeToken) {
        setError(data.error || "Unable to resend verification code.");
        return;
      }

      setChallengeToken(data.challengeToken);
      if (data.maskedEmail) setMaskedEmail(data.maskedEmail);
      setCode("");
      setNotice(
        `A new 6-digit verification code was sent to ${
          data.maskedEmail || maskedEmail
        }.`
      );
    } catch {
      setError("Network error while resending code.");
    } finally {
      setResending(false);
    }
  };

  const handleBackToLogin = () => {
    setChallengeToken(null);
    setCode("");
    setError(null);
    setNotice(null);
  };

  if (challengeToken) {
    return (
      <form onSubmit={handleVerifySubmit} className="space-y-4" noValidate>
        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
          >
            {error}
          </div>
        ) : null}

        {notice ? (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] px-3.5 py-2.5 text-xs font-medium text-[#0F4C81]">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0078D4]" />
            <span>{notice}</span>
          </div>
        ) : null}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-otp">Verification Code</Label>
            <span className="text-[11px] font-medium text-[#516275]">
              Expires in 10 mins
            </span>
          </div>
          <Input
            id="login-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            autoFocus
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            className="text-center font-mono text-lg font-semibold tracking-[0.4em]"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading || code.length !== 6}
          className="w-full"
        >
          <ShieldCheck className="h-4 w-4" />
          {loading ? "Verifying..." : "Verify & Sign In"}
        </Button>

        <div className="flex items-center justify-between pt-1 text-xs">
          <button
            type="button"
            onClick={handleBackToLogin}
            className="inline-flex items-center gap-1 font-medium text-[#516275] hover:text-[#0B1F3A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Use a different email
          </button>

          <button
            type="button"
            onClick={handleResendCode}
            disabled={resending}
            className="inline-flex items-center gap-1 font-semibold text-[#0078D4] hover:underline disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
            />
            {resending ? "Sending..." : "Resend code"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleCredentialsSubmit} className="space-y-4" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="login-email">Email Address</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="login-password">Password</Label>
          <Link
            href="/auth/forgot-password"
            className="text-xs font-medium text-[#0078D4] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />
      </div>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        <LogIn className="h-4 w-4" />
        {loading ? "Checking credentials..." : "Sign In"}
      </Button>
    </form>
  );
}
