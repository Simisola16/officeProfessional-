"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Save,
  ShieldCheck,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

export function ProfileSettingsForm({
  user,
  activeSessionsCount = 1,
}: {
  user: SafeUser;
  activeSessionsCount?: number;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [fullName, setFullName] = React.useState(user.fullName);
  const [phone, setPhone] = React.useState(user.phone || "");
  const [companyName, setCompanyName] = React.useState(user.companyName || "");
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [profileError, setProfileError] = React.useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showCurrentPw, setShowCurrentPw] = React.useState(false);
  const [showNewPw, setShowNewPw] = React.useState(false);
  const [currentPwUnlocked, setCurrentPwUnlocked] = React.useState(false);
  const [savingPw, setSavingPw] = React.useState(false);
  const [pwError, setPwError] = React.useState<string | null>(null);

  const [sessionsCount, setSessionsCount] = React.useState(activeSessionsCount);
  const [loggingOutAll, setLoggingOutAll] = React.useState(false);

  const passwordRules = [
    { label: "8+ characters", ok: newPassword.length >= 8 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(newPassword) },
    { label: "Lowercase letter", ok: /[a-z]/.test(newPassword) },
    { label: "Number", ok: /[0-9]/.test(newPassword) },
  ];
  const allPasswordRulesMet = passwordRules.every((r) => r.ok);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setProfileError("Full name must be at least 2 characters.");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: trimmedName,
          phone: phone.trim() || null,
          companyName: companyName.trim() || null,
        }),
      });
      const data = (await res.json()) as {
        user?: { fullName: string; phone: string | null; companyName: string | null };
        error?: string;
      };
      if (!res.ok) {
        const msg = data.error || "Unable to update profile.";
        setProfileError(msg);
        toast({ title: "Update failed", description: msg, tone: "error" });
        return;
      }
      if (data.user) {
        setFullName(data.user.fullName);
        setPhone(data.user.phone || "");
        setCompanyName(data.user.companyName || "");
      }
      toast({ title: "Profile updated", tone: "success" });
      router.refresh();
    } catch {
      const msg = "Network error while saving profile. Please try again.";
      setProfileError(msg);
      toast({ title: "Update failed", description: msg, tone: "error" });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (!currentPassword) {
      setPwError("Enter your current password.");
      return;
    }
    if (!allPasswordRulesMet) {
      setPwError(
        "New password must be at least 8 characters and include uppercase, lowercase, and a number."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }

    setSavingPw(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPwError(data.error || "Unable to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSessionsCount(1);
      toast({
        title: "Password updated",
        description: "Other active sessions were signed out.",
        tone: "success",
      });
      router.refresh();
    } catch {
      setPwError("Network error while updating password. Please try again.");
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogoutAll = async () => {
    setLoggingOutAll(true);
    try {
      const res = await fetch("/api/auth/logout-all", { method: "POST" });
      if (!res.ok) {
        toast({
          title: "Could not sign out devices",
          description: "Please try again.",
          tone: "error",
        });
        return;
      }
      router.push("/auth/login");
      router.refresh();
    } catch {
      toast({
        title: "Network error",
        description: "Unable to complete sign out right now.",
        tone: "error",
      });
    } finally {
      setLoggingOutAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="enterprise-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Profile Information
          </h2>
          <Badge variant="success" className="gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            Email Sign-In Verification Active
          </Badge>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4" noValidate>
          {profileError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]"
            >
              {profileError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prof-name">Full Name</Label>
              <Input
                id="prof-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-email">Email Address</Label>
              <Input id="prof-email" value={user.email} disabled />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-phone">Phone</Label>
              <Input
                id="prof-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Your phone number"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-company">Company / Organization</Label>
              <Input
                id="prof-company"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" disabled={savingProfile}>
            <Save className="h-4 w-4" />
            {savingProfile ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </div>

      <div className="enterprise-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Change Password
            </h2>
            <p className="mt-0.5 text-xs text-[#516275]">
              Updating password for <strong>{user.email}</strong> automatically
              signs out other active sessions.
            </p>
          </div>
          <Link
            href="/auth/forgot-password"
            className="text-xs font-semibold text-[#0078D4] hover:underline"
          >
            Forgot current password?
          </Link>
        </div>
        <form
          onSubmit={handleChangePassword}
          className="space-y-4 max-w-md"
          autoComplete="off"
          noValidate
        >
          {pwError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C]"
            >
              {pwError}
            </div>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor="cur-pw">Current Password</Label>
            <div className="relative">
              <Input
                id="cur-pw"
                name="verify_current_pw"
                type={showCurrentPw ? "text" : "password"}
                autoComplete="off"
                readOnly={!currentPwUnlocked}
                onFocus={() => setCurrentPwUnlocked(true)}
                onClick={() => setCurrentPwUnlocked(true)}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((v) => !v)}
                aria-label={showCurrentPw ? "Hide current password" : "Show current password"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#64748B] hover:text-[#0B1F3A]"
              >
                {showCurrentPw ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-pw">New Password</Label>
            <div className="relative">
              <Input
                id="new-pw"
                type={showNewPw ? "text" : "password"}
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower & number"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNewPw((v) => !v)}
                aria-label={showNewPw ? "Hide new password" : "Show new password"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#64748B] hover:text-[#0B1F3A]"
              >
                {showNewPw ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {newPassword.length > 0 ? (
              <div className="grid grid-cols-2 gap-1.5 pt-1.5">
                {passwordRules.map((rule) => (
                  <span
                    key={rule.label}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium",
                      rule.ok ? "text-[#107C10]" : "text-[#64748B]"
                    )}
                  >
                    <Check
                      className={cn(
                        "h-3.5 w-3.5",
                        rule.ok ? "opacity-100" : "opacity-30"
                      )}
                    />
                    {rule.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="conf-pw">Confirm New Password</Label>
            <Input
              id="conf-pw"
              type={showNewPw ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={savingPw}>
            <KeyRound className="h-4 w-4" />
            {savingPw ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>

      <div className="enterprise-card p-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Active Sessions
            </h2>
            <Badge variant="neutral">
              {sessionsCount} {sessionsCount === 1 ? "session" : "sessions"}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-[#516275]">
            Sign out from all browsers and devices currently signed in to your
            account.
          </p>
        </div>
        <Button
          variant="outline"
          disabled={loggingOutAll}
          onClick={handleLogoutAll}
        >
          <LogOut className="h-4 w-4" />
          {loggingOutAll ? "Signing out..." : "Sign Out All Devices"}
        </Button>
      </div>
    </div>
  );
}
