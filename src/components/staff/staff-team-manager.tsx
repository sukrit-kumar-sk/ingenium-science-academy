"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { formatInTimeZone } from "date-fns-tz";
import {
  Check,
  Clock,
  Copy,
  MailPlus,
  Shield,
  ShieldAlert,
  UserMinus,
  Users,
} from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  StatusBadge,
  toast,
} from "@/components/ui";
import { staffCreateInviteAction } from "@/lib/auth/actions";
import {
  removeStaffMemberAction,
  type StaffMemberRecord,
  type StaffPendingInviteRecord,
} from "@/lib/staff";
import { CAMP_TIMEZONE } from "@/lib/time";
import { staffCreateInviteSchema } from "@/lib/validation";

export interface StaffTeamManagerProps {
  initialStaffMembers: StaffMemberRecord[];
  initialPendingInvites: StaffPendingInviteRecord[];
  currentUserId: string | null;
  isPreview: boolean;
}

interface GeneratedInviteState {
  email: string;
  inviteUrl: string;
  expiresAt: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

let cachedInviteClockNow = 0;

function subscribeToInviteClock(onStoreChange: () => void): () => void {
  cachedInviteClockNow = Date.now();
  const id = window.setInterval(() => {
    cachedInviteClockNow = Date.now();
    onStoreChange();
  }, 60_000);
  return () => window.clearInterval(id);
}

function getClientInviteNowMs(): number {
  if (cachedInviteClockNow === 0) {
    cachedInviteClockNow = Date.now();
  }
  return cachedInviteClockNow;
}

function getServerInviteNowMs(): null {
  return null;
}

function formatEtDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return formatInTimeZone(d, CAMP_TIMEZONE, "MMM d, yyyy");
}

export function StaffTeamManager({
  initialStaffMembers,
  initialPendingInvites,
  currentUserId,
  isPreview,
}: StaffTeamManagerProps) {
  const [members, setMembers] =
    useState<StaffMemberRecord[]>(initialStaffMembers);
  const [pendingInvites, setPendingInvites] = useState<
    StaffPendingInviteRecord[]
  >(initialPendingInvites);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteError, setInviteError] = useState<string | undefined>();
  const [generatedInvite, setGeneratedInvite] =
    useState<GeneratedInviteState | null>(null);
  const [copied, setCopied] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<StaffMemberRecord | null>(
    null
  );
  const nowMs = useSyncExternalStore(
    subscribeToInviteClock,
    getClientInviteNowMs,
    getServerInviteNowMs
  );
  const [isInviting, startInviteTransition] = useTransition();
  const [isRemoving, startRemoveTransition] = useTransition();

  const handleInviteSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInviteError(undefined);

    const parsed = staffCreateInviteSchema.safeParse({ email: inviteEmail });
    if (!parsed.success) {
      const msg =
        parsed.error.flatten().fieldErrors.email?.[0] ??
        "Please enter a valid email address.";
      setInviteError(msg);
      return;
    }

    const emailNormalized = parsed.data.email;

    if (isPreview) {
      const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ).toISOString();
      const previewUrl = `${window.location.origin}/auth/invite?token=preview-token-demo`;
      setGeneratedInvite({
        email: emailNormalized,
        inviteUrl: previewUrl,
        expiresAt,
      });
      setPendingInvites((prev) => [
        {
          id: crypto.randomUUID(),
          email: emailNormalized,
          expires_at: expiresAt,
          accepted_at: null,
          created_at: new Date().toISOString(),
        },
        ...prev.filter((inv) => inv.email !== emailNormalized),
      ]);
      setInviteEmail("");
      toast.success("Generated preview invite link.");
      return;
    }

    startInviteTransition(async () => {
      const res = await staffCreateInviteAction({ email: emailNormalized });
      if (!res.ok) {
        setInviteError(res.fieldErrors?.email ?? res.error);
        toast.error(res.error);
        return;
      }

      if (res.data) {
        setGeneratedInvite({
          email: emailNormalized,
          inviteUrl: res.data.inviteUrl,
          expiresAt: res.data.expiresAt,
        });
        setPendingInvites((prev) => [
          {
            id: crypto.randomUUID(),
            email: emailNormalized,
            expires_at: res.data!.expiresAt,
            accepted_at: null,
            created_at: new Date().toISOString(),
          },
          ...prev.filter((inv) => inv.email !== emailNormalized),
        ]);
      }

      setInviteEmail("");
      toast.success(res.message ?? "Staff invite link created.");
    });
  };

  const handleCopyInviteUrl = async () => {
    if (!generatedInvite) return;
    try {
      await navigator.clipboard.writeText(generatedInvite.inviteUrl);
      setCopied(true);
      toast.success("Invite link copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Couldn't copy automatically — select and copy the URL.");
    }
  };

  const handleConfirmRemove = () => {
    if (!removeTarget) return;
    const target = removeTarget;
    if (target.id === currentUserId) {
      toast.error("You cannot remove your own staff access.");
      setRemoveTarget(null);
      return;
    }

    const previous = members;
    setMembers((prev) => prev.filter((m) => m.id !== target.id));
    setRemoveTarget(null);

    startRemoveTransition(async () => {
      const res = await removeStaffMemberAction({ profileId: target.id });
      if (!res.ok) {
        setMembers(previous);
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
    });
  };

  return (
    <div className="space-y-6">
      {/* Invite Staff Panel */}
      <section className="rounded-2xl border border-white/10 bg-space-800/75 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <MailPlus className="size-5 text-gold-400" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-ink-50">
                Invite a Staff Member
              </h2>
            </div>
            <p className="max-w-2xl text-sm text-ink-300">
              Staff accounts are invite-only (all 4 instructors share equal
              admin power). Generate a single-use 7-day onboarding link and send
              it privately to your teammate.
            </p>
          </div>
          <StatusBadge variant="gold">
            <Shield className="size-3.5" aria-hidden="true" />
            Invite-Only Access
          </StatusBadge>
        </div>

        <form
          onSubmit={handleInviteSubmit}
          noValidate
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <Field
            id="staff-invite-email"
            label="Teammate Email Address"
            required
            error={inviteError}
            className="flex-1"
          >
            <Input
              id="staff-invite-email"
              type="email"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                if (inviteError) setInviteError(undefined);
              }}
              placeholder="instructor@example.com"
              error={Boolean(inviteError)}
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isInviting}
            leadingIcon={<MailPlus className="size-4" aria-hidden="true" />}
          >
            Generate Invite Link
          </Button>
        </form>

        {/* Generated Copyable Invite Link */}
        {generatedInvite && (
          <div className="mt-5 rounded-2xl border border-gold-500/35 bg-gold-500/10 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wider text-gold-400 uppercase">
                  Single-Use Invite Link Ready for {generatedInvite.email}
                </p>
                <p className="text-xs text-ink-300">
                  Copy and share this link now—for security, only a SHA-256 hash
                  is stored in the database. Expires{" "}
                  {formatEtDate(generatedInvite.expiresAt)}.
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                leadingIcon={
                  copied ? (
                    <Check className="size-4" aria-hidden="true" />
                  ) : (
                    <Copy className="size-4" aria-hidden="true" />
                  )
                }
                onClick={handleCopyInviteUrl}
              >
                {copied ? "Copied!" : "Copy Invite Link"}
              </Button>
            </div>

            <div className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-space-950/80 px-3.5 py-2.5 font-mono text-xs text-cyan-400">
              {generatedInvite.inviteUrl}
            </div>
          </div>
        )}
      </section>

      {/* Active Staff Team Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="size-5 text-cyan-400" aria-hidden="true" />
            <h2 className="font-heading text-lg font-bold text-ink-50">
              Active Staff Team ({members.length})
            </h2>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/75">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-space-900/80 text-xs font-semibold tracking-wider text-ink-300 uppercase">
                  <th className="px-4 py-3">Staff Member</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {members.map((member) => {
                  const isSelf =
                    currentUserId !== null && member.id === currentUserId;
                  return (
                    <tr
                      key={member.id}
                      className="transition-colors hover:bg-space-700/40"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm" goldRing={isSelf}>
                            <AvatarFallback>
                              {getInitials(member.full_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ink-50">
                              {member.full_name}
                            </span>
                            {isSelf && (
                              <StatusBadge variant="gold">You</StatusBadge>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-300">{member.email}</td>
                      <td className="px-4 py-3 text-xs text-ink-300">
                        {formatEtDate(member.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={isSelf || isRemoving}
                          title={
                            isSelf
                              ? "You cannot remove your own staff access"
                              : `Remove staff access for ${member.full_name}`
                          }
                          leadingIcon={
                            <UserMinus className="size-4" aria-hidden="true" />
                          }
                          onClick={() => setRemoveTarget(member)}
                        >
                          {isSelf ? "Current Account" : "Remove"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pending Invitations */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="size-5 text-gold-400" aria-hidden="true" />
          <h2 className="font-heading text-lg font-bold text-ink-50">
            Pending Invitations ({pendingInvites.length})
          </h2>
        </div>

        {pendingInvites.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-space-800/60 p-6 text-sm text-ink-300">
            No pending staff invitations right now.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/75">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-space-900/80 text-xs font-semibold tracking-wider text-ink-300 uppercase">
                    <th className="px-4 py-3">Invited Email</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Sent</th>
                    <th className="px-4 py-3">Expires</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {pendingInvites.map((invite) => {
                    const expired =
                      nowMs !== null && Date.parse(invite.expires_at) < nowMs;
                    return (
                      <tr key={invite.id}>
                        <td className="px-4 py-3 font-medium text-ink-50">
                          {invite.email}
                        </td>
                        <td className="px-4 py-3">
                          {expired ? (
                            <StatusBadge variant="rejected">
                              Expired
                            </StatusBadge>
                          ) : (
                            <StatusBadge variant="pending" dot>
                              Pending
                            </StatusBadge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-300">
                          {formatEtDate(invite.created_at)}
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-300">
                          {formatEtDate(invite.expires_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Remove Staff Confirmation Dialog */}
      <Dialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="size-5 text-danger" aria-hidden="true" />
              Remove Staff Access?
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to revoke staff admin permissions for{" "}
              <strong className="text-ink-50">{removeTarget?.full_name}</strong>{" "}
              ({removeTarget?.email})? They will no longer be able to access the
              Staff Console unless re-invited.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRemoveTarget(null)}
              disabled={isRemoving}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={isRemoving}
              onClick={handleConfirmRemove}
            >
              Revoke Staff Access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
