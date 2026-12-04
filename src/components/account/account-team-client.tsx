"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  KeyRound,
  Mail,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from "lucide-react";
import type {
  OrganizationMemberDTO,
  OrganizationSummaryDTO,
} from "@/lib/organizations";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AccountTeamClientProps {
  currentUserId: string;
  initialOrganization: OrganizationSummaryDTO;
  initialMyRole: "OWNER" | "MEMBER";
  initialMembers: OrganizationMemberDTO[];
}

interface TeamApiPayload {
  organization: OrganizationSummaryDTO;
  myRole: "OWNER" | "MEMBER";
  members: OrganizationMemberDTO[];
  error?: string;
}

export function AccountTeamClient({
  currentUserId,
  initialOrganization,
  initialMyRole,
  initialMembers,
}: AccountTeamClientProps) {
  const [organization, setOrganization] =
    React.useState<OrganizationSummaryDTO>(initialOrganization);
  const [myRole, setMyRole] = React.useState<"OWNER" | "MEMBER">(initialMyRole);
  const [members, setMembers] =
    React.useState<OrganizationMemberDTO[]>(initialMembers);

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<"OWNER" | "MEMBER">("MEMBER");
  const [password, setPassword] = React.useState("");
  const [adding, setAdding] = React.useState(false);

  const [busyMemberId, setBusyMemberId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const [resetTarget, setResetTarget] =
    React.useState<OrganizationMemberDTO | null>(null);
  const [resetMode, setResetMode] = React.useState<
    "set_password" | "send_reset_link"
  >("set_password");
  const [newPassword, setNewPassword] = React.useState("");
  const [resetting, setResetting] = React.useState(false);
  const [resetLinkResult, setResetLinkResult] = React.useState<string | null>(
    null
  );
  const [copiedLink, setCopiedLink] = React.useState(false);

  const isOwner = myRole === "OWNER";
  const ownerCount = members.filter((m) => m.role === "OWNER" && m.isActive).length;
  const memberCount = members.filter((m) => m.role === "MEMBER").length;

  function applyPayload(data: TeamApiPayload) {
    setOrganization(data.organization);
    setMyRole(data.myRole);
    setMembers(data.members);
  }

  async function handleAddUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setAdding(true);

    try {
      const payload: Record<string, string> = {
        fullName: fullName.trim(),
        email: email.trim(),
        role,
      };
      if (password.trim()) {
        payload.password = password;
      }

      const res = await fetch("/api/account/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as TeamApiPayload;
      if (!res.ok) {
        setFeedback({
          tone: "error",
          text: data.error || "Unable to add user to organization.",
        });
        return;
      }

      applyPayload(data);
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("MEMBER");
      setFeedback({
        tone: "success",
        text: `${payload.email} has been added as ${
          payload.role === "OWNER" ? "an Owner" : "a Member"
        }.`,
      });
    } catch {
      setFeedback({
        tone: "error",
        text: "Network error while adding user.",
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleUpdateMember(
    member: OrganizationMemberDTO,
    patch: { role?: "OWNER" | "MEMBER"; isActive?: boolean }
  ) {
    setFeedback(null);
    setBusyMemberId(member.id);

    try {
      const res = await fetch(`/api/account/team/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as TeamApiPayload;
      if (!res.ok) {
        setFeedback({
          tone: "error",
          text: data.error || "Unable to update team member.",
        });
        return;
      }

      applyPayload(data);
      setFeedback({
        tone: "success",
        text: `Updated ${member.fullName}.`,
      });
    } catch {
      setFeedback({
        tone: "error",
        text: "Network error while updating team member.",
      });
    } finally {
      setBusyMemberId(null);
    }
  }

  async function handleRemoveMember(member: OrganizationMemberDTO) {
    setFeedback(null);
    setBusyMemberId(member.id);

    try {
      const res = await fetch(`/api/account/team/${member.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as TeamApiPayload;
      if (!res.ok) {
        setFeedback({
          tone: "error",
          text: data.error || "Unable to remove team member.",
        });
        return;
      }

      applyPayload(data);
      setFeedback({
        tone: "success",
        text: `${member.fullName} was removed from ${organization.name}.`,
      });
    } catch {
      setFeedback({
        tone: "error",
        text: "Network error while removing team member.",
      });
    } finally {
      setBusyMemberId(null);
    }
  }

  function openResetModal(member: OrganizationMemberDTO) {
    setResetTarget(member);
    setResetMode("set_password");
    setNewPassword("");
    setResetLinkResult(null);
    setCopiedLink(false);
  }

  async function handleResetSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resetTarget) return;

    setResetting(true);
    setFeedback(null);
    setResetLinkResult(null);

    try {
      const res = await fetch(
        `/api/account/team/${resetTarget.id}/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            resetMode === "set_password"
              ? { mode: "set_password", newPassword }
              : { mode: "send_reset_link" }
          ),
        }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        resetUrl?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setFeedback({
          tone: "error",
          text: data.error || "Unable to reset password.",
        });
        return;
      }

      if (data.resetUrl) {
        setResetLinkResult(data.resetUrl);
        setFeedback({
          tone: "success",
          text:
            data.message ||
            "Password reset link generated. Share it directly or check email delivery.",
        });
      } else {
        setFeedback({
          tone: "success",
          text: data.message || `Password updated for ${resetTarget.email}.`,
        });
        setResetTarget(null);
      }
    } catch {
      setFeedback({
        tone: "error",
        text: "Network error while resetting password.",
      });
    } finally {
      setResetting(false);
    }
  }

  async function copyResetUrl() {
    if (!resetLinkResult) return;
    try {
      await navigator.clipboard.writeText(resetLinkResult);
      setCopiedLink(true);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
              Team & Users
            </h1>
            <Badge variant="info">{organization.name}</Badge>
            <Badge variant={isOwner ? "success" : "neutral"}>
              Your Role: {myRole === "OWNER" ? "Owner" : "Member"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[#516275]">
            Manage multiple Owners and Members with access to{" "}
            {organization.name}
            {organization.tenantDomain ? ` (${organization.tenantDomain})` : ""}
            .
          </p>
        </div>

        <Button variant="outline" size="sm" asChild>
          <Link href="/account/settings">My Password & Profile</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#516275]">
            <span>Organization Owners</span>
            <Shield className="h-4 w-4 text-[#0078D4]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0B1F3A]">
            {ownerCount}
          </p>
          <p className="mt-0.5 text-xs text-[#516275]">
            Full access to add owners, members, and reset passwords
          </p>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#516275]">
            <span>Team Members</span>
            <Users className="h-4 w-4 text-[#107C10]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0B1F3A]">
            {memberCount}
          </p>
          <p className="mt-0.5 text-xs text-[#516275]">
            Shared visibility of products, subscriptions, and workspace
          </p>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#516275]">
            <span>Total Users</span>
            <UserCheck className="h-4 w-4 text-[#0078D4]" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#0B1F3A]">
            {members.length}
          </p>
          <p className="mt-0.5 text-xs text-[#516275]">
            Supports multiple Owners and Members
          </p>
        </div>
      </div>

      {feedback ? (
        <div
          className={`rounded-lg border px-4 py-3 text-xs font-medium ${
            feedback.tone === "success"
              ? "border-[#107C10]/25 bg-[#EFFAF0] text-[#107C10]"
              : "border-[#D13438]/25 bg-[#FDF3F4] text-[#A4262C]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {isOwner ? (
        <div className="enterprise-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E9EEF5] pb-3">
            <UserPlus className="h-4 w-4 text-[#0078D4]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Add Member or Co-Owner
              </h2>
              <p className="text-xs text-[#516275]">
                Create a new portal user or attach an existing registered email
                as an Owner or Member.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddUser}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div className="space-y-1.5">
              <Label htmlFor="team-full-name">Full Name</Label>
              <Input
                id="team-full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Amir Khan"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="team-email">Work Email</Label>
              <Input
                id="team-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@halalfoodauthority.com"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="team-role">Organization Role</Label>
              <select
                id="team-role"
                value={role}
                onChange={(e) =>
                  setRole(e.target.value === "OWNER" ? "OWNER" : "MEMBER")
                }
                className="flex h-10 w-full rounded-md border border-[#DCE4EE] bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#0078D4] focus:outline-none"
              >
                <option value="MEMBER">Member (Standard User)</option>
                <option value="OWNER">Owner (Full Team Admin)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="team-password">
                Initial Password{" "}
                <span className="font-normal text-[#516275]">(min 6 chars)</span>
              </Label>
              <Input
                id="team-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Set password for new user"
              />
            </div>

            <div className="flex items-end">
              <Button type="submit" disabled={adding} className="w-full">
                {adding ? "Adding..." : "Add User"}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="rounded-lg border border-[#C7E0F4] bg-[#EFF6FC] p-4 text-xs text-[#1E3A5F]">
          You are signed in as an Organization Member. Organization Owners can
          add additional Owners or Members, change roles, and reset team
          passwords. You can update your own password anytime under{" "}
          <Link href="/account/settings" className="font-semibold underline">
            Profile & Security
          </Link>
          .
        </div>
      )}

      <div className="enterprise-card overflow-hidden">
        <div className="border-b border-[#E9EEF5] px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#0B1F3A]">
            Directory ({members.length})
          </h2>
          <p className="text-xs text-[#516275]">
            Active owners and members linked to {organization.name}.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E9EEF5] bg-[#F7F9FC] text-[11px] font-semibold uppercase tracking-wider text-[#516275]">
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Added</th>
                {isOwner ? (
                  <th className="px-6 py-3 text-right">Actions</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EEF5]">
              {members.map((member) => {
                const isSelf = member.userId === currentUserId;
                const isLastActiveOwner =
                  member.role === "OWNER" && member.isActive && ownerCount <= 1;
                const isBusy = busyMemberId === member.id;

                return (
                  <tr key={member.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#0B1F3A]">
                          {member.fullName}
                        </span>
                        {isSelf ? (
                          <Badge variant="info">You</Badge>
                        ) : null}
                      </div>
                      <p className="text-xs text-[#516275]">{member.email}</p>
                    </td>

                    <td className="px-6 py-4">
                      {isOwner ? (
                        <select
                          aria-label={`Role for ${member.fullName}`}
                          value={member.role}
                          disabled={isBusy || isLastActiveOwner}
                          onChange={(e) =>
                            handleUpdateMember(member, {
                              role:
                                e.target.value === "OWNER" ? "OWNER" : "MEMBER",
                            })
                          }
                          title={
                            isLastActiveOwner
                              ? "Assign another active Owner before changing this user's role."
                              : "Change organization role"
                          }
                          className="h-8 rounded-md border border-[#DCE4EE] bg-white px-2.5 text-xs font-medium text-[#0B1F3A] disabled:cursor-not-allowed disabled:bg-[#F7F9FC]"
                        >
                          <option value="OWNER">Owner</option>
                          <option value="MEMBER">Member</option>
                        </select>
                      ) : (
                        <Badge
                          variant={
                            member.role === "OWNER" ? "navy" : "neutral"
                          }
                        >
                          {member.role === "OWNER" ? "Owner" : "Member"}
                        </Badge>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <Badge variant={member.isActive ? "success" : "danger"}>
                        {member.isActive ? "Active" : "Suspended"}
                      </Badge>
                    </td>

                    <td className="px-6 py-4 text-xs text-[#516275]">
                      {formatDate(member.createdAt)}
                    </td>

                    {isOwner ? (
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openResetModal(member)}
                          >
                            <KeyRound className="mr-1 h-3.5 w-3.5" />
                            Reset Password
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={
                              isBusy || (member.isActive && isLastActiveOwner)
                            }
                            onClick={() =>
                              handleUpdateMember(member, {
                                isActive: !member.isActive,
                              })
                            }
                            title={
                              member.isActive
                                ? "Suspend account"
                                : "Reactivate account"
                            }
                          >
                            {member.isActive ? (
                              <UserX className="h-3.5 w-3.5 text-[#516275]" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5 text-[#107C10]" />
                            )}
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isBusy || isSelf || isLastActiveOwner}
                            onClick={() => handleRemoveMember(member)}
                            title={
                              isSelf
                                ? "You cannot remove your own active session."
                                : isLastActiveOwner
                                ? "Cannot remove the only active Owner."
                                : "Remove from organization"
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5 text-[#D13438]" />
                          </Button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {resetTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#DCE4EE] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Reset Password
                </h3>
                <p className="text-xs text-[#516275]">
                  {resetTarget.fullName} ({resetTarget.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-md p-1 text-[#516275] hover:bg-[#F4F7FB]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#F4F7FB] p-1">
              <button
                type="button"
                onClick={() => {
                  setResetMode("set_password");
                  setResetLinkResult(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  resetMode === "set_password"
                    ? "bg-white text-[#0B1F3A] shadow-xs"
                    : "text-[#516275]"
                }`}
              >
                Set New Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetMode("send_reset_link");
                  setResetLinkResult(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  resetMode === "send_reset_link"
                    ? "bg-white text-[#0B1F3A] shadow-xs"
                    : "text-[#516275]"
                }`}
              >
                Generate Reset Link
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="space-y-4">
              {resetMode === "set_password" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="modal-new-password">New Password</Label>
                  <Input
                    id="modal-new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter at least 6 characters"
                    minLength={6}
                    required
                  />
                  <p className="text-[11px] text-[#516275]">
                    Existing sessions for this user will be signed out once
                    saved.
                  </p>
                </div>
              ) : (
                <div className="rounded-md border border-[#DCE4EE] bg-[#F7F9FC] p-3 text-xs text-[#516275] space-y-2">
                  <div className="flex items-center gap-2 font-medium text-[#0B1F3A]">
                    <Mail className="h-3.5 w-3.5 text-[#0078D4]" />
                    Single-use 30-minute reset link
                  </div>
                  <p>
                    Sends a reset email when SMTP is configured, or gives you a
                    direct copyable reset link to share.
                  </p>
                </div>
              )}

              {resetLinkResult ? (
                <div className="rounded-md border border-[#107C10]/30 bg-[#EFFAF0] p-3 space-y-2">
                  <p className="text-xs font-semibold text-[#107C10]">
                    Reset link ready:
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={resetLinkResult}
                      className="h-8 flex-1 rounded border border-[#DCE4EE] bg-white px-2 font-mono text-[11px] text-[#0B1F3A]"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={copyResetUrl}
                    >
                      {copiedLink ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setResetTarget(null)}
                >
                  Close
                </Button>
                <Button type="submit" size="sm" disabled={resetting}>
                  {resetting
                    ? "Processing..."
                    : resetMode === "set_password"
                    ? "Update Password"
                    : "Create Reset Link"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
