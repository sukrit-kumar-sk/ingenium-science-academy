"use client";

import { useState, useTransition } from "react";
import {
  Award,
  CalendarCheck,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Save,
  ShieldCheck,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from "@/components/ui";
import {
  parentResetChildPasswordAction,
  parentUpdateChildInfoAction,
  type ParentChildOverview,
} from "@/lib/parent";
import { formatDayShort } from "@/lib/time";
import {
  parentResetChildPasswordSchema,
  parentUpdateChildInfoSchema,
} from "@/lib/validation";
import { cn } from "@/lib/utils";

export interface ChildDetailTabsProps {
  child: ParentChildOverview;
  certificateMinAttendance: number;
  isPreview?: boolean;
  onChildUpdated: (updated: ParentChildOverview) => void;
}

export function ChildDetailTabs({
  child,
  certificateMinAttendance,
  isPreview = false,
  onChildUpdated,
}: ChildDetailTabsProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [copiedCode, setCopiedCode] = useState(false);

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

  const attendanceProgressTarget = Math.max(1, certificateMinAttendance);
  const remainingForCertificate = Math.max(
    certificateMinAttendance - child.attendanceCount,
    0
  );
  const certificateHref = isPreview
    ? "/api/certificate/preview?preview=1"
    : `/api/certificate/${child.id}`;

  const handleCopyCode = async () => {
    if (!child.classroomCode) return;
    try {
      await navigator.clipboard.writeText(child.classroomCode);
      setCopiedCode(true);
      toast.success(`Copied Classroom code ${child.classroomCode}`);
      window.setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      toast.error("Couldn't copy automatically — select the code to copy.");
    }
  };

  const handleClassroomLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!child.classroomLink || child.classroomLink.startsWith("#preview-")) {
      e.preventDefault();
      toast.info(
        "Preview Mode: Real Google Classroom links appear here once configured by camp staff."
      );
    }
  };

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

        <StatusBadge variant={child.certificateUnlocked ? "approved" : "gold"}>
          <CalendarCheck className="size-3.5" aria-hidden="true" />
          {child.attendanceCount} / {child.totalSessions} sessions attended
        </StatusBadge>
      </div>

      {/* 4 Per-Child Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList
          aria-label={`${child.firstName}'s details`}
          className="w-full sm:w-auto"
        >
          <TabsTrigger value="overview">
            <CalendarCheck className="size-4" aria-hidden="true" />
            <span>Attendance &amp; Classroom</span>
          </TabsTrigger>
          <TabsTrigger value="certificate">
            <Award className="size-4" aria-hidden="true" />
            <span>Certificate</span>
          </TabsTrigger>
          <TabsTrigger value="info">
            <UserCog className="size-4" aria-hidden="true" />
            <span>Info &amp; Contacts</span>
          </TabsTrigger>
          <TabsTrigger value="password">
            <KeyRound className="size-4" aria-hidden="true" />
            <span>Password</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Attendance & Google Classroom */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          {/* Google Classroom Hub Card */}
          <div className="rounded-2xl border border-cyan-400/25 bg-cyan-400/8 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-cyan-400">
                  <GraduationCap className="size-5" aria-hidden="true" />
                  <h3 className="font-heading text-base font-bold text-ink-50">
                    Homework, Quizzes &amp; Recordings Are on Google Classroom
                  </h3>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-ink-300">
                  All daily assignments, quizzes, class materials, teacher
                  feedback, and session recordings live inside{" "}
                  {child.divisionName}&apos;s Google Classroom.
                </p>
              </div>

              {child.status === "approved" && child.classroomLink && (
                <Button
                  variant="primary"
                  size="sm"
                  leadingIcon={
                    <GraduationCap className="size-4" aria-hidden="true" />
                  }
                  trailingIcon={
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  }
                  className="shrink-0"
                  asChild
                >
                  <a
                    href={child.classroomLink}
                    target={
                      !child.classroomLink.startsWith("#")
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      !child.classroomLink.startsWith("#")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    onClick={handleClassroomLinkClick}
                  >
                    Open Google Classroom
                  </a>
                </Button>
              )}
            </div>

            {child.status === "approved" ? (
              child.classroomCode ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-500/30 bg-space-900/75 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-ink-300 uppercase">
                      Division Classroom Join Code
                    </p>
                    <p className="font-mono text-base font-bold tracking-wider text-gold-400">
                      {child.classroomCode}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleCopyCode}
                    leadingIcon={
                      copiedCode ? (
                        <Check className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="size-3.5" aria-hidden="true" />
                      )
                    }
                  >
                    {copiedCode ? "Copied" : "Copy Code"}
                  </Button>
                </div>
              ) : (
                <p className="mt-3 text-xs text-ink-300">
                  Camp staff will post your division&apos;s Google Classroom
                  link and join code before Day 1.
                </p>
              )
            ) : (
              <p className="mt-3 rounded-xl border border-white/10 bg-space-900/60 px-3.5 py-2.5 text-xs text-ink-300">
                Google Classroom access unlocks automatically once camp staff
                approve {child.firstName}&apos;s registration.
              </p>
            )}
          </div>

          {/* Attendance Progress Bar */}
          <div className="rounded-2xl border border-white/8 bg-space-900/60 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-50">
                <CalendarCheck
                  className="size-4 text-cyan-400"
                  aria-hidden="true"
                />
                <span>Live Session Attendance</span>
              </div>
              <span className="text-xs text-ink-300">
                Goal: {certificateMinAttendance} of {child.totalSessions} for
                Certificate
              </span>
            </div>
            <ProgressBar
              value={child.attendanceCount}
              max={Math.max(1, child.totalSessions)}
              tone={child.certificateUnlocked ? "success" : "cyan"}
              label="Sessions attended"
              valueLabel={`${child.attendanceCount} / ${child.totalSessions}`}
            />
          </div>

          {/* 10-Day Attendance Breakdown */}
          <div className="space-y-3">
            <h3 className="font-heading text-base font-semibold text-ink-50">
              10-Day Attendance Log
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {child.attendanceDays.map((day) => (
                <div
                  key={day.dayNumber}
                  className={cn(
                    "flex flex-col gap-1.5 rounded-xl border p-3",
                    day.attended
                      ? "border-success/35 bg-success/10"
                      : "border-white/8 bg-space-900/55"
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-cyan-400">
                      Day {day.dayNumber}
                    </span>
                    {day.attended ? (
                      <CheckCircle2
                        className="size-4 text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="size-4 text-space-600"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="truncate text-xs font-semibold text-ink-50">
                    {day.subjectTitle}
                  </p>
                  <p className="text-[11px] text-ink-300">
                    {day.attended ? "Attended" : formatDayShort(day.date)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Certificate */}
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
                    {child.certificateUnlocked
                      ? "Ready to Download"
                      : "In Progress"}
                  </StatusBadge>
                  <h3 className="font-heading text-xl font-bold text-ink-50">
                    Certificate of Completion
                  </h3>
                  <p className="max-w-lg text-sm leading-relaxed text-ink-300">
                    {child.certificateUnlocked
                      ? `${child.firstName} has met the attendance goal (${child.attendanceCount}/${certificateMinAttendance} sessions)! Download the personalized PDF certificate below.`
                      : `${child.attendanceCount} of ${certificateMinAttendance} sessions attended — ${remainingForCertificate} more ${
                          remainingForCertificate === 1 ? "session" : "sessions"
                        } to unlock ${child.firstName}'s personalized PDF certificate.`}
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
              <span className="text-xs text-ink-300">
                Earned solely through live session attendance (
                {certificateMinAttendance}+ of {child.totalSessions} days).
              </span>
              {child.certificateUnlocked || isPreview ? (
                <Button
                  variant="primary"
                  size="md"
                  leadingIcon={
                    <Download className="size-4" aria-hidden="true" />
                  }
                  asChild
                >
                  <a
                    href={certificateHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {child.certificateUnlocked
                      ? "Download Certificate (PDF)"
                      : "Preview Sample PDF"}
                  </a>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled
                  leadingIcon={<Lock className="size-4" aria-hidden="true" />}
                >
                  Unlocks at {certificateMinAttendance} Sessions
                </Button>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Info & Contacts */}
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
                description="Allow my child to appear on camera in recorded sessions shared privately on Google Classroom. Leaving this off is completely fine—students may participate with cameras off."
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

        {/* Tab 4: Password Reset */}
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
      </Tabs>
    </GlassCard>
  );
}
