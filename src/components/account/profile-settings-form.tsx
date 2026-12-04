"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut, Save } from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/providers/toast-provider";

export function ProfileSettingsForm({ user }: { user: SafeUser }) {
  const router = useRouter();
  const { toast } = useToast();

  const [fullName, setFullName] = React.useState(user.fullName);
  const [phone, setPhone] = React.useState(user.phone || "");
  const [companyName, setCompanyName] = React.useState(user.companyName || "");
  const [savingProfile, setSavingProfile] = React.useState(false);

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [savingPw, setSavingPw] = React.useState(false);
  const [pwError, setPwError] = React.useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone: phone.trim() || null,
          companyName: companyName.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({ title: "Update failed", description: data.error, tone: "error" });
        return;
      }
      toast({ title: "Profile updated", tone: "success" });
      router.refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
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
      toast({
        title: "Password updated",
        description: "Other active sessions were signed out.",
        tone: "success",
      });
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogoutAll = async () => {
    await fetch("/api/auth/logout-all", { method: "POST" });
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          Profile Information
        </h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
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
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
          Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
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
            <Input
              id="cur-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-pw">New Password</Label>
            <Input
              id="new-pw"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 chars, upper, lower & number"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="conf-pw">Confirm New Password</Label>
            <Input
              id="conf-pw"
              type="password"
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
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            Active Sessions
          </h2>
          <p className="mt-1 text-xs text-[#516275]">
            Sign out from all browsers and devices signed in to your account.
          </p>
        </div>
        <Button variant="outline" onClick={handleLogoutAll}>
          <LogOut className="h-4 w-4" />
          Sign Out All Devices
        </Button>
      </div>
    </div>
  );
}
