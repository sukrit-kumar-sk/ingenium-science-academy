"use client";

import { useState, useTransition, type ComponentType } from "react";
import {
  Atom,
  Award,
  BookOpenCheck,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Dna,
  Download,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  HeartPulse,
  KeyRound,
  Leaf,
  Lock,
  Magnet,
  Mountain,
  Rocket,
  Save,
  ShieldCheck,
  Sparkles,
  Telescope,
  UserCog,
} from "lucide-react";
import {
  Button,
  Checkbox,
  Field,
  GlassCard,
  Input,
  ProgressBar,
  StatusBadge,
  SubjectBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  XpLevelBadge,
  toast,
} from "@/components/ui";
import {
  parentResetChildPasswordAction,
  parentUpdateChildInfoAction,
  type ParentChildHomeworkItem,
  type ParentChildOverview,
} from "@/lib/parent";
import {
  parentResetChildPasswordSchema,
  parentUpdateChildInfoSchema,
} from "@/lib/validation";

export interface ChildDetailTabsProps {
  child: ParentChildOverview;
  certificateMinAttendance: number;
  onChildUpdated: (updated: ParentChildOverview) => void;
}

const SUBJECT_ICON_MAP: Record<
  string,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  Dna,
  FlaskConical,
  Magnet,
  Mountain,
  Telescope,
  HeartPulse,
  Atom,
  Bot,
  Leaf,
  Rocket,
};

function getHomeworkStatusMeta(status: ParentChildHomeworkItem["status"]) {
  switch (status) {
    case "reviewed":
      return { variant: "approved" as const, label: "Reviewed" };
    case "submitted":
      return { variant: "info" as const, label: "Submitted" };
    case "draft":
      return { variant: "pending" as const, label: "In Progress" };
    default:
      return { variant: "neutral" as const, label: "Not Started" };
  }
}

export function ChildDetailTabs({
  child,
  certificateMinAttendance,
  onChildUpdated,
}: ChildDetailTabsProps) {
  const [activeTab, setActiveTab] = useState("overview");

  // Info & Contacts state
  const [school, setSchool] = useState(child.school ?? "");
  const [interests, setInterests] = useState(child.interests ?? "");
  const [googleEmail, setGoogleEmail] = useState(child.googleEmail ?? "");
  const [photoConsent, setPhotoConsent] = useState(child.photoConsent);
  const [emergencyName, setEmergencyName] = useState(
    child.emergencyContactName
  );
  const [emergencyPhone, setEmergencyPhone] = useState(
    child.emergencyContactPhone
  );
  const [infoErrors, setInfoErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [isSavingInfo, startSaveInfoTransition] = useTransition();

  // Password Reset state (never persisted anywhere)
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [isResettingPassword, startResetPasswordTransition] = useTransition();

  const earnedBadgesCount = child.badges.filter((b) => b.earned).length;
  const attendanceProgressTarget = Math.max(1, certificateMinAttendance);
  const remainingForCertificate = Math.max(
    certificateMinAttendance - child.attendanceCount,
    0
  );

  const handleSaveInfo = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInfoErrors({});

    const rawInput = {
      studentId: child.id,
      school,
      interests,
      googleEmail,
      photoConsent,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
    };

    const parsed = parentUpdateChildInfoSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setInfoErrors(nextErrors);
      toast.error("Please check the highlighted fields and try again.");
      return;
    }

    startSaveInfoTransition(async () => {
      const res = await parentUpdateChildInfoAction(rawInput);
      if (!res.ok) {
        if (res.fieldErrors) setInfoErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }

      onChildUpdated({
        ...child,
        school: parsed.data.school || null,
        interests: parsed.data.interests || null,
        googleEmail: parsed.data.googleEmail || null,
        photoConsent: parsed.data.photoConsent,
        emergencyContactName: parsed.data.emergencyContactName,
        emergencyContactPhone: parsed.data.emergencyContactPhone,
      });
      toast.success(res.message);
    });
  };

  const handleResetPassword = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordErrors({});

    const rawInput = {
      studentId: child.id,
      newPassword,
      confirmPassword,
    };

    const parsed = parentResetChildPasswordSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setPasswordErrors(nextErrors);
      toast.error("Please check the password fields and try again.");
      return;
    }

    startResetPasswordTransition(async () => {
      const res = await parentResetChildPasswordAction(rawInput);
      if (!res.ok) {
        if (res.fieldErrors) setPasswordErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      toast.success(res.message);
    });
  };

  return (
    <GlassCard className="p-5 sm:p-6">
      {/* Selected child header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading text-xl font-bold text-ink-50">
              {child.firstName} {child.lastName}
            </h2>
            <StatusBadge
              variant={
                child.status === "approved"
                  ? "approved"
                  : child.status === "waitlist"
                    ? "waitlist"
                    : child.status === "rejected"
                      ? "rejected"
                      : "pending"
              }
            >
              {child.status.charAt(0).toUpperCase() + child.status.slice(1)}
            </StatusBadge>
          </div>
          <p className="text-sm text-ink-300">
            {child.divisionName} ({child.recommendedGrades}) · Grade{" "}
            {child.grade} · Student username:{" "}
            <span className="font-mono text-xs text-cyan-400">
              @{child.username}
            </span>
          </p>
        </div>

        <XpLevelBadge xp={child.totalXp} showXp />
      </div>

      {/* 4 Per-Child Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList
          aria-label={`${child.firstName}'s details`}
          className="w-full sm:w-auto"
        >
          <TabsTrigger value="overview">
            <BookOpenCheck className="size-4" aria-hidden="true" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="info">
            <UserCog className="size-4" aria-hidden="true" />
            <span>Info &amp; Contacts</span>
          </TabsTrigger>
          <TabsTrigger value="password">
            <KeyRound className="size-4" aria-hidden="true" />
            <span>Password</span>
          </TabsTrigger>
          <TabsTrigger value="certificate">
            <Award className="size-4" aria-hidden="true" />
            <span>Certificate</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Overview */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          {/* Progress bars */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/8 bg-space-900/60 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-50">
                <CalendarCheck
                  className="size-4 text-cyan-400"
                  aria-hidden="true"
                />
                <span>Live Session Attendance</span>
              </div>
              <ProgressBar
                value={child.attendanceCount}
                max={Math.max(1, child.totalSessions)}
                tone="cyan"
                label="Sessions attended"
                valueLabel={`${child.attendanceCount} / ${child.totalSessions}`}
              />
            </div>

            <div className="rounded-2xl border border-white/8 bg-space-900/60 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-50">
                <FileText className="size-4 text-gold-400" aria-hidden="true" />
                <span>Mission Homework</span>
              </div>
              <ProgressBar
                value={child.homeworkSubmittedCount}
                max={Math.max(1, child.totalAssignments)}
                tone="gold"
                label="Missions submitted"
                valueLabel={`${child.homeworkSubmittedCount} / ${child.totalAssignments}`}
              />
            </div>
          </div>

          {/* Homework & Feedback List */}
          <div className="space-y-3">
            <h3 className="font-heading text-base font-semibold text-ink-50">
              Homework &amp; Instructor Feedback
            </h3>
            {child.homework.length === 0 ? (
              <div className="rounded-2xl border border-white/8 bg-space-900/50 p-5 text-sm text-ink-300">
                {child.status === "approved"
                  ? "No homework missions have been posted yet. Check back once camp kicks off!"
                  : "Homework missions unlock after staff approve this registration."}
              </div>
            ) : (
              <div className="space-y-2.5">
                {child.homework.map((item) => {
                  const statusMeta = getHomeworkStatusMeta(item.status);
                  return (
                    <div
                      key={item.assignmentId}
                      className="rounded-xl border border-white/8 bg-space-900/60 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <p
                            className="text-[11px] font-semibold tracking-wider uppercase"
                            style={{ color: item.accentColor }}
                          >
                            Day {item.dayNumber} · {item.subjectTitle}
                          </p>
                          <p className="font-heading text-sm font-semibold text-ink-50">
                            {item.title}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.score !== null && (
                            <span className="rounded-full border border-gold-500/30 bg-gold-500/12 px-2.5 py-0.5 text-xs font-semibold text-gold-400">
                              {item.score}/10
                            </span>
                          )}
                          <StatusBadge variant={statusMeta.variant}>
                            {statusMeta.label}
                          </StatusBadge>
                        </div>
                      </div>
                      {item.feedback && (
                        <p className="mt-2.5 rounded-lg border border-cyan-400/15 bg-space-800/75 px-3 py-2 text-xs leading-relaxed text-ink-300">
                          <strong className="text-cyan-400">
                            Instructor feedback:{" "}
                          </strong>
                          {item.feedback}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hexagonal Badges Preview */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                Earned Badges ({earnedBadgesCount} of {child.badges.length})
              </h3>
              <span className="text-xs text-ink-300">
                Awarded automatically for participation &amp; missions
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/8 bg-space-900/50 p-4 sm:grid-cols-5">
              {child.badges.map((badge) => {
                const Icon = SUBJECT_ICON_MAP[badge.iconName] ?? Sparkles;
                return (
                  <SubjectBadge
                    key={badge.badgeKey}
                    label={badge.label}
                    accentColor={badge.accentColor}
                    earned={badge.earned}
                    earnedDate={badge.earnedAt ?? undefined}
                    unlockHint={badge.unlockHint}
                    size="sm"
                    icon={<Icon strokeWidth={1.75} />}
                  />
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Info & Contacts */}
        <TabsContent value="info" className="mt-6">
          <form onSubmit={handleSaveInfo} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="parent-child-school"
                label="School Name"
                hint="Optional"
                error={infoErrors.school}
              >
                <Input
                  id="parent-child-school"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="e.g., Oakridge Elementary"
                  error={Boolean(infoErrors.school)}
                />
              </Field>

              <Field
                id="parent-child-google-email"
                label="Student Google Email (Optional)"
                hint="Leave blank if your child doesn't have one — they can join via Classroom code."
                error={infoErrors.googleEmail}
              >
                <Input
                  id="parent-child-google-email"
                  type="email"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="Optional Google account email"
                  error={Boolean(infoErrors.googleEmail)}
                />
              </Field>
            </div>

            <Field
              id="parent-child-interests"
              label="Science Interests"
              hint="Helps instructors tailor shoutouts and discussion examples."
              error={infoErrors.interests}
            >
              <Textarea
                id="parent-child-interests"
                rows={3}
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="e.g., Planets, robotics, ocean animals, crystals"
                error={Boolean(infoErrors.interests)}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 border-t border-white/8 pt-4 sm:grid-cols-2">
              <Field
                id="parent-emergency-name"
                label="Emergency Contact Name"
                required
                error={infoErrors.emergencyContactName}
              >
                <Input
                  id="parent-emergency-name"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  placeholder="Full name"
                  error={Boolean(infoErrors.emergencyContactName)}
                />
              </Field>

              <Field
                id="parent-emergency-phone"
                label="Emergency Contact Phone"
                required
                error={infoErrors.emergencyContactPhone}
              >
                <Input
                  id="parent-emergency-phone"
                  type="tel"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  placeholder="(555) 123-4567"
                  error={Boolean(infoErrors.emergencyContactPhone)}
                />
              </Field>
            </div>

            <div className="rounded-xl border border-white/10 bg-space-900/60 p-4">
              <Checkbox
                id="parent-photo-consent"
                checked={photoConsent}
                onCheckedChange={(checked) => setPhotoConsent(checked === true)}
                label="Photo & recording consent"
                description="Allow my child to appear on camera in recorded sessions shared privately with approved students. Leaving this off is completely fine—students may participate with cameras off."
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex items-center gap-1.5 text-xs text-ink-300">
                <ShieldCheck
                  className="size-4 text-success"
                  aria-hidden="true"
                />
                To change division or registration status, contact camp staff.
              </p>
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={isSavingInfo}
                leadingIcon={<Save className="size-4" aria-hidden="true" />}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Tab 3: Password Reset */}
        <TabsContent value="password" className="mt-6">
          <form
            onSubmit={handleResetPassword}
            noValidate
            className="max-w-lg space-y-5"
          >
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/8 p-4 text-sm leading-relaxed text-ink-300">
              Reset the login password for{" "}
              <strong className="text-ink-50">{child.firstName}</strong>{" "}
              (username{" "}
              <span className="font-mono text-xs text-cyan-400">
                @{child.username}
              </span>
              ). Pick something easy for your child to remember—no student email
              is needed!
            </div>

            <Field
              id="child-new-password"
              label="New Student Password"
              required
              hint="Minimum 6 characters. Write it down safely for camp week."
              error={passwordErrors.newPassword}
            >
              <div className="relative">
                <Input
                  id="child-new-password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter a new password"
                  className="pr-12"
                  error={Boolean(passwordErrors.newPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                  className="absolute top-1/2 right-3 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-ink-300 hover:bg-white/10 hover:text-ink-50"
                >
                  {showNewPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>

            <Field
              id="child-confirm-password"
              label="Confirm New Password"
              required
              error={passwordErrors.confirmPassword}
            >
              <div className="relative">
                <Input
                  id="child-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter the new password"
                  className="pr-12"
                  error={Boolean(passwordErrors.confirmPassword)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute top-1/2 right-3 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-ink-300 hover:bg-white/10 hover:text-ink-50"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isResettingPassword}
              leadingIcon={<KeyRound className="size-4" aria-hidden="true" />}
            >
              Update Student Password
            </Button>
          </form>
        </TabsContent>

        {/* Tab 4: Certificate */}
        <TabsContent value="certificate" className="mt-6">
          <div className="rounded-2xl border border-white/10 bg-space-900/65 p-6">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-gold-500/35 bg-gold-500/12 text-gold-400">
                  {child.certificateUnlocked ? (
                    <CheckCircle2 className="size-7" aria-hidden="true" />
                  ) : (
                    <Lock className="size-7" aria-hidden="true" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <StatusBadge
                    variant={child.certificateUnlocked ? "approved" : "pending"}
                  >
                    {child.certificateUnlocked ? "Criteria Met" : "In Progress"}
                  </StatusBadge>
                  <h3 className="font-heading text-xl font-bold text-ink-50">
                    Certificate of Completion
                  </h3>
                  <p className="max-w-lg text-sm leading-relaxed text-ink-300">
                    {child.certificateUnlocked
                      ? `${child.firstName} has met the attendance goal (${child.attendanceCount}/${certificateMinAttendance} sessions)!`
                      : `${child.attendanceCount} of ${certificateMinAttendance} sessions attended — ${remainingForCertificate} more ${
                          remainingForCertificate === 1 ? "session" : "sessions"
                        } to unlock ${child.firstName}'s personalized certificate.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <ProgressBar
                value={Math.min(
                  child.attendanceCount,
                  attendanceProgressTarget
                )}
                max={attendanceProgressTarget}
                tone={child.certificateUnlocked ? "success" : "gold"}
                label="Certificate attendance goal"
                valueLabel={`${child.attendanceCount} of ${certificateMinAttendance} sessions`}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-5">
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-300">
                <Clock className="size-4 text-cyan-400" aria-hidden="true" />
                Personalized PDF certificate downloads unlock in Job 12.
              </span>
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled
                leadingIcon={<Download className="size-4" aria-hidden="true" />}
              >
                PDF Download Unlocks in J12
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </GlassCard>
  );
}
