"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Please enter a valid email address.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#0F766E] text-white">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          Check your email
        </h2>
        <p className="text-sm text-[#516275]">
          If an account exists for <strong>{email}</strong>, a single-use
          password reset link (valid for 1 hour) has been sent.
        </p>
        <Button variant="outline" asChild className="w-full">
          <Link href="/auth/login">Return to Sign In</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]"
        >
          {error}
        </div>
      ) : null}
      <div className="space-y-1.5">
        <Label htmlFor="fp-email">Account Email Address</Label>
        <Input
          id="fp-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
        />
      </div>
      <Button type="submit" size="lg" disabled={loading} className="w-full">
        <Mail className="h-4 w-4" />
        {loading ? "Sending..." : "Send Reset Link"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("token") || "";

  const [token, setToken] = React.useState(tokenFromUrl);
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#0F766E] text-white">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          Password updated
        </h2>
        <p className="text-sm text-[#516275]">
          All previous sessions were signed out for your security. Sign in with
          your new password.
        </p>
        <Button asChild className="w-full">
          <Link href="/auth/login">Sign In</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]"
        >
          {error}
        </div>
      ) : null}
      {!tokenFromUrl ? (
        <div className="space-y-1.5">
          <Label htmlFor="rp-token">Reset Token</Label>
          <Input
            id="rp-token"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste reset token"
            className="font-mono text-xs"
          />
        </div>
      ) : null}
      <div className="space-y-1.5">
        <Label htmlFor="rp-pw">New Password</Label>
        <Input
          id="rp-pw"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 chars, upper, lower & number"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="rp-confirm">Confirm New Password</Label>
        <Input
          id="rp-confirm"
          type="password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Re-enter new password"
        />
      </div>
      <Button type="submit" size="lg" disabled={loading} className="w-full">
        <KeyRound className="h-4 w-4" />
        {loading ? "Updating..." : "Update Password"}
      </Button>
    </form>
  );
}
