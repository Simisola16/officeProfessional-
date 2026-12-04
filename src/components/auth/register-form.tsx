"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOptionalCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";

export function RegisterForm() {
  const router = useRouter();
  const cartCtx = useOptionalCart();

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [companyName, setCompanyName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const rules = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Lowercase letter", ok: /[a-z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone.trim() || null,
          companyName: companyName.trim() || null,
          password,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }
      await cartCtx?.refreshCart();
      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error while registering. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="reg-name">Full Name *</Label>
        <Input
          id="reg-name"
          autoComplete="name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your full name"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-email">Email Address *</Label>
        <Input
          id="reg-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reg-phone">Phone (Optional)</Label>
          <Input
            id="reg-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Your phone number"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="reg-company">Company (Optional)</Label>
          <Input
            id="reg-company"
            autoComplete="organization"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Organization"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-password">Password *</Label>
        <Input
          id="reg-password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a strong password"
        />
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          {rules.map((r) => (
            <span
              key={r.label}
              className={cn(
                "inline-flex items-center gap-1 text-[11px]",
                r.ok ? "text-[#0F766E] font-medium" : "text-[#6B7C90]"
              )}
            >
              <Check className="h-3 w-3" />
              {r.label}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-confirm">Confirm Password *</Label>
        <Input
          id="reg-confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter password"
        />
      </div>

      <Button type="submit" size="lg" disabled={loading} className="w-full">
        <UserPlus className="h-4 w-4" />
        {loading ? "Creating account..." : "Create Account"}
      </Button>
    </form>
  );
}
