"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Info,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { PasswordInput } from "@/components/auth";
import { FlipCountdown } from "@/components/marketing/flip-countdown";
import {
  Button,
  Checkbox,
  FeaturedCard,
  Field,
  FieldError,
  GlassCard,
  Input,
  ProgressBar,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  StatusBadge,
  Textarea,
  toast,
} from "@/components/ui";
import {
  doesGradeMatchDivision,
  formatGradeLabel,
  GRADE_OPTIONS,
  parseRecommendedGradeRange,
} from "@/lib/registration";
import type {
  PublicCampSettings,
  PublicDivisionWithSampleSession,
} from "@/lib/supabase";
import {
  formatCampDateRangeLong,
  getRegistrationWindowState,
  SessionTimeRange,
  type RegistrationWindowState,
} from "@/lib/time";
import {
  registrationChildStepSchema,
  registrationConsentsSchema,
  registrationEmergencyContactSchema,
  registrationParentSchema,
  registrationSubmitSchema,
  studentUsernameSchema,
} from "@/lib/validation";
import { cn } from "@/lib/utils";
import {
  RegistrationSuccess,
  type SubmittedChildResult,
} from "./registration-success";
import { StepIndicator } from "./step-indicator";

const DRAFT_STORAGE_KEY = "ingenium_registration_draft_v1";
const MAX_CHILDREN = 6;

interface ChildDraftState {
  firstName: string;
  lastName: string;
  grade: number;
  birthDate: string;
  school: string;
  interests: string;
  googleEmail: string;
  username: string;
  password: string;
  confirmPassword: string;
  divisionId: number;
  divisionManuallySelected: boolean;
}

interface WizardState {
  parent: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  };
  children: ChildDraftState[];
  emergencyContact: {
    name: string;
    phone: string;
  };
  consents: {
    parentalRegistration: boolean;
    photoRecording: boolean;
    codeOfConduct: boolean;
  };
}

/**
 * Non-sensitive autosave shape. NEVER includes any password or confirmPassword fields!
 */
interface SanitizedStorageDraft {
  step: number;
  highestStep: number;
  parent: {
    fullName: string;
    email: string;
    phone: string;
  };
  children: Array<{
    firstName: string;
    lastName: string;
    grade: number;
    birthDate: string;
    school: string;
    interests: string;
    googleEmail: string;
    username: string;
    divisionId: number;
    divisionManuallySelected?: boolean;
  }>;
  emergencyContact: {
    name: string;
    phone: string;
  };
  consents: {
    parentalRegistration: boolean;
    photoRecording: boolean;
    codeOfConduct: boolean;
  };
}

type UsernameCheckStatus =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "available"; message: string }
  | { state: "preview"; message: string }
  | { state: "taken"; message: string }
  | { state: "invalid"; message: string }
  | { state: "error"; message: string };

interface SubmitApiResponse {
  ok: boolean;
  mode?: "live" | "preview";
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  results?: Array<{
    firstName: string;
    username: string;
    divisionId: number;
    status: "pending" | "waitlist";
  }>;
}

function findRecommendedDivisionId(
  grade: number,
  divisions: readonly PublicDivisionWithSampleSession[]
): number {
  for (const division of divisions) {
    const range = parseRecommendedGradeRange(division.recommended_grades);
    if (range && grade >= range.min && grade <= range.max) {
      return division.id;
    }
  }
  return divisions[0]?.id ?? 1;
}

function clampWizardStep(value: unknown, fallback = 1): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(1, Math.min(6, Math.trunc(value)));
}

function createEmptyChild(
  divisions: readonly PublicDivisionWithSampleSession[],
  defaultGrade = 3
): ChildDraftState {
  return {
    firstName: "",
    lastName: "",
    grade: defaultGrade,
    birthDate: "",
    school: "",
    interests: "",
    googleEmail: "",
    username: "",
    password: "",
    confirmPassword: "",
    divisionId: findRecommendedDivisionId(defaultGrade, divisions),
    divisionManuallySelected: false,
  };
}

function createInitialState(
  divisions: readonly PublicDivisionWithSampleSession[]
): WizardState {
  return {
    parent: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
    children: [createEmptyChild(divisions)],
    emergencyContact: {
      name: "",
      phone: "",
    },
    consents: {
      parentalRegistration: false,
      photoRecording: false,
      codeOfConduct: false,
    },
  };
}

function buildSanitizedDraft(
  step: number,
  highestStep: number,
  state: WizardState
): SanitizedStorageDraft {
  return {
    step,
    highestStep,
    parent: {
      fullName: state.parent.fullName,
      email: state.parent.email,
      phone: state.parent.phone,
    },
    children: state.children.map((child) => ({
      firstName: child.firstName,
      lastName: child.lastName,
      grade: child.grade,
      birthDate: child.birthDate,
      school: child.school,
      interests: child.interests,
      googleEmail: child.googleEmail,
      username: child.username,
      divisionId: child.divisionId,
      divisionManuallySelected: child.divisionManuallySelected,
    })),
    emergencyContact: {
      name: state.emergencyContact.name,
      phone: state.emergencyContact.phone,
    },
    consents: {
      parentalRegistration: state.consents.parentalRegistration,
      photoRecording: state.consents.photoRecording,
      codeOfConduct: state.consents.codeOfConduct,
    },
  };
}

const DIVISION_BADGE_COLORS = ["#34D399", "#38D6F5", "#F5B935"] as const;

const WHAT_HAPPENS_NEXT = [
  {
    icon: ClipboardCheck,
    title: "1. Staff reviews & approves",
    body: "Our student-led organizing team checks division placement and confirms your seat.",
  },
  {
    icon: Mail,
    title: "2. Approval status updates",
    body: "Once approved, your Parent and Student dashboards unlock Google Classroom links, join instructions, and your Attendance tracker.",
  },
  {
    icon: Rocket,
    title: "3. Log in with child's username",
    body: "Students sign in here to check Attendance, open Google Classroom links (for homework, materials & recordings), and earn their Certificate of Completion!",
  },
] as const;

export interface RegistrationWizardProps {
  settings: PublicCampSettings;
  divisions: PublicDivisionWithSampleSession[];
  totalSeatsLeft: number;
}

export function RegistrationWizard({
  settings,
  divisions,
  totalSeatsLeft,
}: RegistrationWizardProps) {
  const searchParams = useSearchParams();
  const isPreviewQuery = searchParams.get("preview") === "1";

  const divisionMap = useMemo(
    () => new Map(divisions.map((div) => [div.id, div])),
    [divisions]
  );

  // Evaluate registration window safely on client mount (avoids SSR new Date() issues)
  const [windowState, setWindowState] = useState<RegistrationWindowState>(() =>
    getRegistrationWindowState(
      settings,
      totalSeatsLeft,
      new Date(settings.registrationOpensAt)
    )
  );
  const [windowEvaluated, setWindowEvaluated] = useState(false);

  const [step, setStep] = useState<number>(1);
  const [highestStep, setHighestStep] = useState<number>(1);
  const [state, setState] = useState<WizardState>(() =>
    createInitialState(divisions)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    results: SubmittedChildResult[];
    mode: "live" | "preview";
  } | null>(null);
  const [usernameChecks, setUsernameChecks] = useState<
    Record<number, UsernameCheckStatus>
  >({});

  const draftLoadedRef = useRef(false);
  const usernameTimersRef = useRef<Record<number, number>>({});
  const usernameReqIdRef = useRef<Record<number, number>>({});

  useEffect(() => {
    const syncWindow = () => {
      setWindowState(
        getRegistrationWindowState(settings, totalSeatsLeft, new Date())
      );
      setWindowEvaluated(true);
    };
    syncWindow();
  }, [settings, totalSeatsLeft]);

  // Restore non-sensitive draft + active wizard step from localStorage once after client hydration
  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SanitizedStorageDraft>;
          if (parsed && typeof parsed === "object") {
            const restoredStep = clampWizardStep(parsed.step, 1);
            const restoredHighest = Math.max(
              restoredStep,
              clampWizardStep(parsed.highestStep, restoredStep)
            );
            setStep(restoredStep);
            setHighestStep(restoredHighest);

            setState((prev) => ({
              parent: {
                fullName:
                  typeof parsed.parent?.fullName === "string"
                    ? parsed.parent.fullName
                    : prev.parent.fullName,
                email:
                  typeof parsed.parent?.email === "string"
                    ? parsed.parent.email
                    : prev.parent.email,
                phone:
                  typeof parsed.parent?.phone === "string"
                    ? parsed.parent.phone
                    : prev.parent.phone,
                password: "",
                confirmPassword: "",
              },
              children:
                Array.isArray(parsed.children) && parsed.children.length > 0
                  ? parsed.children.slice(0, MAX_CHILDREN).map((c) => {
                      const restoredGrade =
                        typeof c.grade === "number" &&
                        c.grade >= 0 &&
                        c.grade <= 8
                          ? c.grade
                          : 3;
                      const manual = c.divisionManuallySelected === true;
                      const recommendedId = findRecommendedDivisionId(
                        restoredGrade,
                        divisions
                      );
                      const hasValidSavedDivision =
                        typeof c.divisionId === "number" &&
                        divisions.some((d) => d.id === c.divisionId);
                      return {
                        firstName:
                          typeof c.firstName === "string" ? c.firstName : "",
                        lastName:
                          typeof c.lastName === "string" ? c.lastName : "",
                        grade: restoredGrade,
                        birthDate:
                          typeof c.birthDate === "string" ? c.birthDate : "",
                        school: typeof c.school === "string" ? c.school : "",
                        interests:
                          typeof c.interests === "string" ? c.interests : "",
                        googleEmail:
                          typeof c.googleEmail === "string"
                            ? c.googleEmail
                            : "",
                        username:
                          typeof c.username === "string" ? c.username : "",
                        password: "",
                        confirmPassword: "",
                        divisionId:
                          manual && hasValidSavedDivision
                            ? c.divisionId
                            : recommendedId,
                        divisionManuallySelected: manual,
                      };
                    })
                  : prev.children,
              emergencyContact: {
                name:
                  typeof parsed.emergencyContact?.name === "string"
                    ? parsed.emergencyContact.name
                    : prev.emergencyContact.name,
                phone:
                  typeof parsed.emergencyContact?.phone === "string"
                    ? parsed.emergencyContact.phone
                    : prev.emergencyContact.phone,
              },
              consents: {
                parentalRegistration: Boolean(
                  parsed.consents?.parentalRegistration
                ),
                photoRecording: Boolean(parsed.consents?.photoRecording),
                codeOfConduct: Boolean(parsed.consents?.codeOfConduct),
              },
            }));
          }
        }
      } catch {
        // Ignore malformed storage gracefully
      } finally {
        draftLoadedRef.current = true;
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [divisions]);

  // Autosave sanitized draft (step + highestStep + non-password fields ONLY)
  useEffect(() => {
    if (!draftLoadedRef.current || submitted) return;
    try {
      const safeDraft = buildSanitizedDraft(step, highestStep, state);
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(safeDraft));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [step, highestStep, state, submitted]);

  // Cleanup debounce timers on unmount
  useEffect(() => {
    const timers = usernameTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const clearFieldError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const runUsernameCheck = async (childIndex: number, rawUsername: string) => {
    const trimmed = rawUsername.trim().toLowerCase();
    if (!trimmed) {
      setUsernameChecks((prev) => ({
        ...prev,
        [childIndex]: { state: "idle" },
      }));
      return;
    }

    const formatCheck = studentUsernameSchema.safeParse(trimmed);
    if (!formatCheck.success) {
      setUsernameChecks((prev) => ({
        ...prev,
        [childIndex]: {
          state: "invalid",
          message:
            formatCheck.error.issues[0]?.message ?? "Invalid username format.",
        },
      }));
      return;
    }

    const reqId = (usernameReqIdRef.current[childIndex] ?? 0) + 1;
    usernameReqIdRef.current[childIndex] = reqId;

    setUsernameChecks((prev) => ({
      ...prev,
      [childIndex]: { state: "checking" },
    }));

    try {
      const res = await fetch(
        `/api/registration/check-username?username=${encodeURIComponent(formatCheck.data)}`
      );

      // Ignore stale responses if the user continued typing
      if (usernameReqIdRef.current[childIndex] !== reqId) return;

      let data: {
        available?: boolean;
        valid?: boolean;
        mode?: string;
        error?: string;
      } = {};
      try {
        data = (await res.json()) as typeof data;
      } catch {
        data = {};
      }

      if (!res.ok) {
        if (isPreviewQuery && res.status >= 500) {
          setUsernameChecks((prev) => ({
            ...prev,
            [childIndex]: {
              state: "preview",
              message:
                "Preview mode: live username lookup is unavailable right now — you can keep previewing the wizard.",
            },
          }));
          return;
        }

        setUsernameChecks((prev) => ({
          ...prev,
          [childIndex]: {
            state: "error",
            message:
              data.error ??
              "We couldn't check username availability right now. Please retry before continuing.",
          },
        }));
        return;
      }

      if (data.available) {
        clearFieldError(`children.${childIndex}.username`);
        setUsernameChecks((prev) => ({
          ...prev,
          [childIndex]:
            data.mode === "preview"
              ? {
                  state: "preview",
                  message: "Username format looks good (preview mode).",
                }
              : {
                  state: "available",
                  message: "Username is available!",
                },
        }));
      } else {
        setUsernameChecks((prev) => ({
          ...prev,
          [childIndex]: {
            state: "taken",
            message: "That username is already taken — try adding numbers!",
          },
        }));
      }
    } catch {
      if (usernameReqIdRef.current[childIndex] !== reqId) return;

      if (isPreviewQuery) {
        setUsernameChecks((prev) => ({
          ...prev,
          [childIndex]: {
            state: "preview",
            message:
              "Preview mode: live username lookup couldn't be reached — you can keep previewing the wizard.",
          },
        }));
        return;
      }

      setUsernameChecks((prev) => ({
        ...prev,
        [childIndex]: {
          state: "error",
          message:
            "Network error while checking username availability. Please check your connection and retry.",
        },
      }));
    }
  };

  const scheduleUsernameCheck = (childIndex: number, rawUsername: string) => {
    const existingTimer = usernameTimersRef.current[childIndex];
    if (existingTimer) window.clearTimeout(existingTimer);

    const trimmed = rawUsername.trim().toLowerCase();
    if (!trimmed) {
      usernameReqIdRef.current[childIndex] =
        (usernameReqIdRef.current[childIndex] ?? 0) + 1;
      setUsernameChecks((prev) => ({
        ...prev,
        [childIndex]: { state: "idle" },
      }));
      return;
    }

    const formatCheck = studentUsernameSchema.safeParse(trimmed);
    if (!formatCheck.success) {
      usernameReqIdRef.current[childIndex] =
        (usernameReqIdRef.current[childIndex] ?? 0) + 1;
      setUsernameChecks((prev) => ({
        ...prev,
        [childIndex]: {
          state: "invalid",
          message:
            formatCheck.error.issues[0]?.message ?? "Invalid username format.",
        },
      }));
      return;
    }

    setUsernameChecks((prev) => ({
      ...prev,
      [childIndex]: { state: "checking" },
    }));

    usernameTimersRef.current[childIndex] = window.setTimeout(() => {
      void runUsernameCheck(childIndex, trimmed);
    }, 350);
  };

  // Auto-run availability check for saved usernames restored onto Step 2
  useEffect(() => {
    if (step !== 2) return;
    state.children.forEach((child, idx) => {
      const trimmed = child.username.trim().toLowerCase();
      if (!trimmed) return;
      const status = usernameChecks[idx]?.state ?? "idle";
      if (
        status === "idle" &&
        studentUsernameSchema.safeParse(trimmed).success
      ) {
        void runUsernameCheck(idx, trimmed);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, state.children.length]);

  const updateChild = <K extends keyof ChildDraftState>(
    index: number,
    field: K,
    value: ChildDraftState[K]
  ) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((child, i) => {
        if (i !== index) return child;
        if (field === "grade" && typeof value === "number") {
          const nextDivisionId = child.divisionManuallySelected
            ? child.divisionId
            : findRecommendedDivisionId(value, divisions);
          return {
            ...child,
            grade: value,
            divisionId: nextDivisionId,
          };
        }
        return { ...child, [field]: value };
      }),
    }));
    clearFieldError(`children.${index}.${String(field)}`);
  };

  const selectChildDivision = (index: number, divisionId: number) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((child, i) => {
        if (i !== index) return child;
        const recommendedId = findRecommendedDivisionId(child.grade, divisions);
        return {
          ...child,
          divisionId,
          divisionManuallySelected: divisionId !== recommendedId,
        };
      }),
    }));
    clearFieldError(`children.${index}.divisionId`);
  };

  const addChild = () => {
    if (state.children.length >= MAX_CHILDREN) return;
    setState((prev) => ({
      ...prev,
      children: [...prev.children, createEmptyChild(divisions)],
    }));
  };

  const removeChild = (index: number) => {
    if (state.children.length <= 1) return;
    const timer = usernameTimersRef.current[index];
    if (timer) window.clearTimeout(timer);
    setState((prev) => ({
      ...prev,
      children: prev.children.filter((_, i) => i !== index),
    }));
    setUsernameChecks((prev) => {
      const next: Record<number, UsernameCheckStatus> = {};
      Object.entries(prev).forEach(([k, v]) => {
        const num = Number(k);
        if (num < index) next[num] = v;
        if (num > index) next[num - 1] = v;
      });
      return next;
    });
  };

  const handleClearDraft = () => {
    Object.values(usernameTimersRef.current).forEach((timerId) =>
      window.clearTimeout(timerId)
    );
    usernameTimersRef.current = {};
    usernameReqIdRef.current = {};
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
    setState(createInitialState(divisions));
    setErrors({});
    setFormBannerError(null);
    setUsernameChecks({});
    setStep(1);
    setHighestStep(1);
    toast.success("Saved draft cleared — starting fresh.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isStep2BlockedByUsername = useMemo(() => {
    if (step !== 2) return false;
    return state.children.some((child, idx) => {
      const trimmed = child.username.trim().toLowerCase();
      if (!trimmed) return false;
      const status = usernameChecks[idx]?.state ?? "idle";
      return (
        status === "checking" ||
        status === "taken" ||
        status === "invalid" ||
        status === "error"
      );
    });
  }, [step, state.children, usernameChecks]);

  const validateCurrentStep = (targetStep: number): boolean => {
    setFormBannerError(null);
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      const res = registrationParentSchema.safeParse({
        ...state.parent,
        isExistingParent: false,
      });
      if (!res.success) {
        for (const issue of res.error.issues) {
          const key = `parent.${issue.path.join(".")}`;
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        }
      }
    } else if (targetStep === 2) {
      const seenUsernames = new Set<string>();
      state.children.forEach((child, idx) => {
        const res = registrationChildStepSchema.safeParse(child);
        if (!res.success) {
          for (const issue of res.error.issues) {
            const key = `children.${idx}.${issue.path.join(".")}`;
            if (!nextErrors[key]) nextErrors[key] = issue.message;
          }
        }
        const normalized = child.username.trim().toLowerCase();
        if (normalized) {
          if (seenUsernames.has(normalized)) {
            nextErrors[`children.${idx}.username`] =
              "Each child needs their own unique username.";
          } else {
            seenUsernames.add(normalized);
          }
        }
        const checkState = usernameChecks[idx]?.state ?? "idle";
        if (checkState === "taken") {
          nextErrors[`children.${idx}.username`] =
            "That username is already taken — please pick another one.";
        } else if (checkState === "checking") {
          nextErrors[`children.${idx}.username`] =
            "Please wait a moment while we check username availability.";
        } else if (checkState === "error") {
          nextErrors[`children.${idx}.username`] =
            usernameChecks[idx]?.state === "error"
              ? usernameChecks[idx].message
              : "Couldn't verify username availability. Please retry the check.";
        } else if (checkState === "invalid" && normalized) {
          nextErrors[`children.${idx}.username`] =
            usernameChecks[idx]?.state === "invalid"
              ? usernameChecks[idx].message
              : "Please enter a valid username.";
        }
      });
    } else if (targetStep === 3) {
      state.children.forEach((child, idx) => {
        if (!child.divisionId || !divisionMap.has(child.divisionId)) {
          nextErrors[`children.${idx}.divisionId`] =
            "Please select a division for your child.";
        }
      });
    } else if (targetStep === 4) {
      const res = registrationEmergencyContactSchema.safeParse(
        state.emergencyContact
      );
      if (!res.success) {
        for (const issue of res.error.issues) {
          const key = `emergencyContact.${issue.path.join(".")}`;
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        }
      }
    } else if (targetStep === 5) {
      const res = registrationConsentsSchema.safeParse(state.consents);
      if (!res.success) {
        for (const issue of res.error.issues) {
          const key = `consents.${issue.path.join(".")}`;
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        }
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormBannerError(
        "Please double-check the highlighted fields before continuing."
      );
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    const next = Math.min(6, step + 1);
    setStep(next);
    setHighestStep((prev) => Math.max(prev, next));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setFormBannerError(null);
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const jumpToStep = (target: number) => {
    setFormBannerError(null);
    setStep(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    setFormBannerError(null);
    const payload = {
      parent: {
        ...state.parent,
        isExistingParent: false,
      },
      children: state.children,
      emergencyContact: state.emergencyContact,
      consents: state.consents,
    };

    const fullValidation = registrationSubmitSchema.safeParse(payload);
    if (!fullValidation.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of fullValidation.error.issues) {
        const key = issue.path.join(".");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      setFormBannerError(
        "Some earlier details need attention (such as passwords after a page reload). Please review the highlighted step."
      );
      const firstKey = Object.keys(nextErrors)[0] ?? "";
      if (firstKey.startsWith("parent.")) setStep(1);
      else if (firstKey.includes("divisionId")) setStep(3);
      else if (firstKey.startsWith("children.")) setStep(2);
      else if (firstKey.startsWith("emergencyContact.")) setStep(4);
      else if (firstKey.startsWith("consents.")) setStep(5);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/registration/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as SubmitApiResponse;

      if (!res.ok || !data.ok) {
        if (isPreviewQuery && res.status >= 500) {
          try {
            window.localStorage.removeItem(DRAFT_STORAGE_KEY);
          } catch {
            // Ignore storage cleanup error
          }
          const previewResults: SubmittedChildResult[] = state.children.map(
            (child) => {
              const div = divisionMap.get(child.divisionId);
              return {
                firstName: child.firstName,
                divisionName: div?.name,
                status: (div?.seats_left ?? 1) > 0 ? "pending" : "waitlist",
              };
            }
          );
          toast.success("Preview completed!");
          setSubmitted({
            results: previewResults,
            mode: "preview",
          });
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setFormBannerError(
          data.error ??
            "We couldn't submit your registration right now. Please review your details and try again."
        );
        return;
      }

      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage cleanup error
      }

      const mappedResults: SubmittedChildResult[] = (data.results ?? []).map(
        (item) => ({
          firstName: item.firstName,
          divisionName: divisionMap.get(item.divisionId)?.name,
          status: item.status,
        })
      );

      toast.success("Mission submitted!");
      setSubmitted({
        results: mappedResults,
        mode: data.mode ?? "live",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormBannerError(
        "We couldn't reach Mission Control right now. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1. Success celebration view
  if (submitted) {
    return (
      <RegistrationSuccess
        results={submitted.results}
        mode={submitted.mode}
        parentEmail={state.parent.email}
      />
    );
  }

  // 2. Closed / Before-Open gate (unless ?preview=1 is active)
  if (
    windowEvaluated &&
    !isPreviewQuery &&
    (windowState.phase === "before_open" || windowState.phase === "closed")
  ) {
    const isBeforeOpen = windowState.phase === "before_open";
    const dateRangeLong = formatCampDateRangeLong(
      settings.campStartDate,
      settings.campEndDate
    );

    return (
      <FeaturedCard className="mx-auto flex w-full max-w-2xl flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
        <StatusBadge variant={isBeforeOpen ? "info" : "pending"} dot>
          {windowState.badgeLabel}
        </StatusBadge>

        <h2 className="type-h1 mt-4 text-ink-50">
          {isBeforeOpen ? (
            <>
              Registration{" "}
              <span className="text-gold-gradient">opens soon!</span>
            </>
          ) : (
            <>
              Registration is{" "}
              <span className="text-gold-gradient">currently closed.</span>
            </>
          )}
        </h2>

        <p className="type-body-lg mt-3 max-w-xl text-ink-300">
          {isBeforeOpen
            ? `Get ready for ${settings.campName} (${dateRangeLong}). Mark your calendar — spots are free for grades K–8 and fill up quickly!`
            : `Registration for the ${settings.campYear} season has closed. Reach out to our team if you have questions or want to hear about next year.`}
        </p>

        {isBeforeOpen && (
          <FlipCountdown
            targetIso={settings.registrationOpensAt}
            label="until registration opens"
            className="mt-8 items-center"
          />
        )}

        {/* Division capacity overview */}
        <div className="mt-8 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3">
          {divisions.map((div) => (
            <div
              key={div.id}
              className="rounded-2xl border border-white/10 bg-space-900/70 p-4"
            >
              <p className="font-heading text-sm font-semibold text-ink-50">
                {div.name}
              </p>
              <p className="mt-0.5 text-xs text-cyan-400">
                {div.recommended_grades}
              </p>
              <p className="mt-2 text-xs text-ink-300">
                {div.capacity} seats planned
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Button
            variant="primary"
            size="lg"
            leadingIcon={<Compass className="size-5" aria-hidden="true" />}
            asChild
          >
            <Link href="/curriculum">Explore Curriculum</Link>
          </Button>

          <Button
            variant="secondary"
            size="lg"
            trailingIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            asChild
          >
            <Link href="/register?preview=1">Preview 6-Step Form</Link>
          </Button>
        </div>
      </FeaturedCard>
    );
  }

  // 3. Active 6-Step Registration Wizard + Sticky "What happens next" Sidebar
  return (
    <div className="grid grid-cols-1 items-start gap-8 pb-24 sm:pb-8 lg:grid-cols-12">
      {/* Main 6-step wizard column (max 720px per DESIGN.md §9.4) */}
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6 lg:col-span-8 lg:mx-0">
        {isPreviewQuery &&
          (windowState.phase === "before_open" ||
            windowState.phase === "closed") && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3.5 text-sm text-ink-50 backdrop-blur-md"
            >
              <Info
                className="mt-0.5 size-4 shrink-0 text-cyan-400"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-ink-300 sm:text-sm">
                <strong className="text-ink-50">Wizard Preview Mode:</strong>{" "}
                {windowState.badgeLabel} — you can walk through every step now
                to preview how enrollment works.
              </p>
            </div>
          )}

        {totalSeatsLeft <= 0 && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-gold-500/35 bg-gold-500/10 px-4 py-3.5 text-sm text-ink-50 backdrop-blur-md"
          >
            <Sparkles
              className="mt-0.5 size-4 shrink-0 text-gold-400"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-ink-300 sm:text-sm">
              <strong className="text-gold-400">
                Camp is full — you can still join the waitlist!
              </strong>{" "}
              Complete the form below and we&apos;ll email you right away if a
              seat opens in your child&apos;s division.
            </p>
          </div>
        )}

        <StepIndicator
          currentStep={step}
          highestStep={highestStep}
          onStepSelect={jumpToStep}
        />

        <FeaturedCard className="p-6 sm:p-8">
          {formBannerError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/12 p-3.5 text-sm text-ink-50"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0 text-danger"
                aria-hidden="true"
              />
              <span>{formBannerError}</span>
            </div>
          )}

          {/* ==============================================================
              STEP 1: PARENT ACCOUNT
             ============================================================== */}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <div>
                <p className="type-eyebrow">Step 1 of 6</p>
                <h2 className="type-h2 mt-1.5 text-ink-50">
                  Start with your parent account
                </h2>
                <p className="type-small mt-1.5 text-ink-300">
                  You&apos;ll use this account to track approvals, update
                  contacts, and reset your child&apos;s password anytime.
                </p>
              </div>

              <Field
                id="reg-parent-name"
                label="Parent / Guardian Full Name"
                required
                error={errors["parent.fullName"]}
              >
                <Input
                  id="reg-parent-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jordan Patel"
                  value={state.parent.fullName}
                  error={Boolean(errors["parent.fullName"])}
                  onChange={(e) => {
                    setState((prev) => ({
                      ...prev,
                      parent: { ...prev.parent, fullName: e.target.value },
                    }));
                    clearFieldError("parent.fullName");
                  }}
                />
              </Field>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field
                  id="reg-parent-email"
                  label="Email Address"
                  required
                  error={errors["parent.email"]}
                >
                  <Input
                    id="reg-parent-email"
                    type="email"
                    autoComplete="email"
                    placeholder="parent@example.com"
                    value={state.parent.email}
                    error={Boolean(errors["parent.email"])}
                    onChange={(e) => {
                      setState((prev) => ({
                        ...prev,
                        parent: { ...prev.parent, email: e.target.value },
                      }));
                      clearFieldError("parent.email");
                    }}
                  />
                </Field>

                <Field
                  id="reg-parent-phone"
                  label="Phone Number"
                  required
                  error={errors["parent.phone"]}
                >
                  <Input
                    id="reg-parent-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="(555) 123-4567"
                    value={state.parent.phone}
                    error={Boolean(errors["parent.phone"])}
                    onChange={(e) => {
                      setState((prev) => ({
                        ...prev,
                        parent: { ...prev.parent, phone: e.target.value },
                      }));
                      clearFieldError("parent.phone");
                    }}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field
                  id="reg-parent-password"
                  label="Parent Account Password"
                  required
                  hint="At least 8 characters with a letter and a number."
                  error={errors["parent.password"]}
                >
                  <PasswordInput
                    id="reg-parent-password"
                    autoComplete="new-password"
                    placeholder="Choose a strong password"
                    value={state.parent.password}
                    error={Boolean(errors["parent.password"])}
                    onChange={(e) => {
                      setState((prev) => ({
                        ...prev,
                        parent: { ...prev.parent, password: e.target.value },
                      }));
                      clearFieldError("parent.password");
                    }}
                  />
                </Field>

                <Field
                  id="reg-parent-confirm"
                  label="Confirm Password"
                  required
                  error={errors["parent.confirmPassword"]}
                >
                  <PasswordInput
                    id="reg-parent-confirm"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={state.parent.confirmPassword}
                    error={Boolean(errors["parent.confirmPassword"])}
                    onChange={(e) => {
                      setState((prev) => ({
                        ...prev,
                        parent: {
                          ...prev.parent,
                          confirmPassword: e.target.value,
                        },
                      }));
                      clearFieldError("parent.confirmPassword");
                    }}
                  />
                </Field>
              </div>
            </div>
          )}

          {/* ==============================================================
              STEP 2: CHILD(REN) DETAILS + KID LOGIN CREDENTIALS
             ============================================================== */}
          {step === 2 && (
            <div className="flex flex-col gap-6">
              <div>
                <p className="type-eyebrow">Step 2 of 6</p>
                <h2 className="type-h2 mt-1.5 text-ink-50">
                  Tell us about your young scientist
                </h2>
                <p className="type-small mt-1.5 text-ink-300">
                  Register one or multiple children together (up to 6). Each
                  child gets a simple username &amp; password — no student email
                  required!
                </p>
              </div>

              {state.children.map((child, idx) => {
                const check = usernameChecks[idx] ?? { state: "idle" };
                return (
                  <div
                    key={`child-form-${idx}`}
                    className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-space-900/65 p-5"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-white/8 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex size-8 items-center justify-center rounded-xl bg-cyan-400/15 font-heading text-sm font-bold text-cyan-400">
                          {idx + 1}
                        </span>
                        <h3 className="font-heading text-lg font-semibold text-ink-50">
                          {child.firstName
                            ? `${child.firstName}'s Profile`
                            : `Child ${idx + 1}`}
                        </h3>
                      </div>

                      {state.children.length > 1 && (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => removeChild(idx)}
                          leadingIcon={
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          }
                        >
                          Remove
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        id={`child-${idx}-first`}
                        label="First Name"
                        required
                        error={errors[`children.${idx}.firstName`]}
                      >
                        <Input
                          id={`child-${idx}-first`}
                          type="text"
                          placeholder="Maya"
                          value={child.firstName}
                          error={Boolean(errors[`children.${idx}.firstName`])}
                          onChange={(e) =>
                            updateChild(idx, "firstName", e.target.value)
                          }
                        />
                      </Field>

                      <Field
                        id={`child-${idx}-last`}
                        label="Last Name"
                        required
                        error={errors[`children.${idx}.lastName`]}
                      >
                        <Input
                          id={`child-${idx}-last`}
                          type="text"
                          placeholder="Patel"
                          value={child.lastName}
                          error={Boolean(errors[`children.${idx}.lastName`])}
                          onChange={(e) =>
                            updateChild(idx, "lastName", e.target.value)
                          }
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        id={`child-${idx}-grade`}
                        label="Grade (Entering Fall 2027)"
                        required
                        error={errors[`children.${idx}.grade`]}
                      >
                        <Select
                          value={String(child.grade)}
                          onValueChange={(val) =>
                            updateChild(idx, "grade", Number(val))
                          }
                        >
                          <SelectTrigger
                            id={`child-${idx}-grade`}
                            error={Boolean(errors[`children.${idx}.grade`])}
                          >
                            <SelectValue placeholder="Select grade" />
                          </SelectTrigger>
                          <SelectContent>
                            {GRADE_OPTIONS.map((opt) => (
                              <SelectItem
                                key={opt.value}
                                value={String(opt.value)}
                              >
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>

                      <Field
                        id={`child-${idx}-birth`}
                        label="Birth Date"
                        required
                        error={errors[`children.${idx}.birthDate`]}
                      >
                        <Input
                          id={`child-${idx}-birth`}
                          type="date"
                          value={child.birthDate}
                          error={Boolean(errors[`children.${idx}.birthDate`])}
                          onChange={(e) =>
                            updateChild(idx, "birthDate", e.target.value)
                          }
                        />
                      </Field>
                    </div>

                    <Field
                      id={`child-${idx}-school`}
                      label="School (Optional)"
                      error={errors[`children.${idx}.school`]}
                    >
                      <Input
                        id={`child-${idx}-school`}
                        type="text"
                        placeholder="e.g. Oakridge Elementary or Homeschool"
                        value={child.school}
                        error={Boolean(errors[`children.${idx}.school`])}
                        onChange={(e) =>
                          updateChild(idx, "school", e.target.value)
                        }
                      />
                    </Field>

                    <Field
                      id={`child-${idx}-interests`}
                      label="Favorite Science Topics or Interests (Optional)"
                      error={errors[`children.${idx}.interests`]}
                    >
                      <Textarea
                        id={`child-${idx}-interests`}
                        rows={2}
                        placeholder="Space, robots, dinosaurs, volcanoes, ocean life…"
                        value={child.interests}
                        error={Boolean(errors[`children.${idx}.interests`])}
                        onChange={(e) =>
                          updateChild(idx, "interests", e.target.value)
                        }
                      />
                    </Field>

                    <Field
                      id={`child-${idx}-google`}
                      label="Student Google Email (Optional)"
                      hint="All homework, assignments, quizzes, materials, and session recordings happen on Google Classroom. Add a Google email for a direct invite — kids without one can join using a parent's Google account!"
                      error={errors[`children.${idx}.googleEmail`]}
                    >
                      <Input
                        id={`child-${idx}-google`}
                        type="email"
                        placeholder="Leave blank if your child doesn't have one"
                        value={child.googleEmail}
                        error={Boolean(errors[`children.${idx}.googleEmail`])}
                        onChange={(e) =>
                          updateChild(idx, "googleEmail", e.target.value)
                        }
                      />
                    </Field>

                    {/* Kid-friendly student login credentials */}
                    <div className="rounded-xl border border-cyan-400/20 bg-space-800/55 p-4">
                      <p className="font-heading text-sm font-semibold text-cyan-400">
                        Student Website Login
                      </p>
                      <p className="mt-0.5 text-xs text-ink-300">
                        Pick a fun username and easy-to-remember password your
                        child will use to view attendance, open Google Classroom
                        links, and download their Certificate of Completion.
                      </p>

                      <div className="mt-4 flex flex-col gap-4">
                        <Field
                          id={`child-${idx}-username`}
                          label="Child's Username"
                          required
                          error={errors[`children.${idx}.username`]}
                        >
                          <Input
                            id={`child-${idx}-username`}
                            type="text"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            placeholder="e.g. astro_maya"
                            value={child.username}
                            error={
                              Boolean(errors[`children.${idx}.username`]) ||
                              check.state === "taken" ||
                              check.state === "error"
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              updateChild(idx, "username", val);
                              scheduleUsernameCheck(idx, val);
                            }}
                          />
                          {check.state !== "idle" && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-medium">
                              {check.state === "checking" && (
                                <span className="inline-flex items-center gap-1.5 text-ink-300">
                                  <Loader2
                                    className="size-3.5 animate-spin text-cyan-400"
                                    aria-hidden="true"
                                  />
                                  <span>Checking availability…</span>
                                </span>
                              )}
                              {check.state === "available" &&
                                !errors[`children.${idx}.username`] && (
                                  <span className="inline-flex items-center gap-1.5 text-success">
                                    <CheckCircle2
                                      className="size-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>{check.message}</span>
                                  </span>
                                )}
                              {check.state === "preview" &&
                                !errors[`children.${idx}.username`] && (
                                  <>
                                    <span className="inline-flex items-center gap-1.5 text-cyan-400">
                                      <Info
                                        className="size-3.5 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>{check.message}</span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void runUsernameCheck(
                                          idx,
                                          child.username
                                        )
                                      }
                                      className="inline-flex items-center gap-1 font-semibold text-gold-400 underline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                                    >
                                      <RotateCcw
                                        className="size-3"
                                        aria-hidden="true"
                                      />
                                      <span>Retry check</span>
                                    </button>
                                  </>
                                )}
                              {(check.state === "taken" ||
                                check.state === "invalid") &&
                                !errors[`children.${idx}.username`] && (
                                  <span className="inline-flex items-center gap-1.5 text-danger">
                                    <AlertCircle
                                      className="size-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{check.message}</span>
                                  </span>
                                )}
                              {check.state === "error" && (
                                <>
                                  {!errors[`children.${idx}.username`] && (
                                    <span className="inline-flex items-center gap-1.5 text-danger">
                                      <AlertCircle
                                        className="size-3.5 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>{check.message}</span>
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void runUsernameCheck(idx, child.username)
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-2.5 py-1 text-xs font-semibold text-cyan-400 transition-colors hover:bg-cyan-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                                  >
                                    <RotateCcw
                                      className="size-3"
                                      aria-hidden="true"
                                    />
                                    <span>Retry check</span>
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </Field>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <Field
                            id={`child-${idx}-password`}
                            label="Child's Password"
                            required
                            hint="At least 6 characters."
                            error={errors[`children.${idx}.password`]}
                          >
                            <PasswordInput
                              id={`child-${idx}-password`}
                              autoComplete="new-password"
                              placeholder="Create child password"
                              value={child.password}
                              error={Boolean(
                                errors[`children.${idx}.password`]
                              )}
                              onChange={(e) =>
                                updateChild(idx, "password", e.target.value)
                              }
                            />
                          </Field>

                          <Field
                            id={`child-${idx}-confirm`}
                            label="Confirm Child's Password"
                            required
                            error={errors[`children.${idx}.confirmPassword`]}
                          >
                            <PasswordInput
                              id={`child-${idx}-confirm`}
                              autoComplete="new-password"
                              placeholder="Re-enter password"
                              value={child.confirmPassword}
                              error={Boolean(
                                errors[`children.${idx}.confirmPassword`]
                              )}
                              onChange={(e) =>
                                updateChild(
                                  idx,
                                  "confirmPassword",
                                  e.target.value
                                )
                              }
                            />
                          </Field>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {state.children.length < MAX_CHILDREN && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={addChild}
                  leadingIcon={<Plus className="size-4" aria-hidden="true" />}
                  className="w-full sm:w-auto sm:self-start"
                >
                  Add Another Child
                </Button>
              )}
            </div>
          )}

          {/* ==============================================================
              STEP 3: CHOOSE DIVISION (Live Seats + ET/Local + Grade Advisory)
             ============================================================== */}
          {step === 3 && (
            <div className="flex flex-col gap-6">
              <div>
                <p className="type-eyebrow">Step 3 of 6</p>
                <h2 className="type-h2 mt-1.5 text-ink-50">
                  Choose a camp division
                </h2>
                <p className="type-small mt-1.5 text-ink-300">
                  Every division explores the same daily subject with an
                  age-tailored live session time. Recommended grades are a
                  helpful guide — you always have the final say!
                </p>
              </div>

              {state.children.map((child, idx) => {
                const selectedDiv = divisionMap.get(child.divisionId);
                const recommendedDivId = findRecommendedDivisionId(
                  child.grade,
                  divisions
                );
                const gradeCheck = selectedDiv
                  ? doesGradeMatchDivision(
                      child.grade,
                      selectedDiv.recommended_grades
                    )
                  : { matches: true, warning: null };
                const showMismatchWarning =
                  child.divisionManuallySelected &&
                  !gradeCheck.matches &&
                  Boolean(gradeCheck.warning);

                return (
                  <div
                    key={`division-child-${idx}`}
                    className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-900/60 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-heading text-lg font-semibold text-ink-50">
                        {child.firstName || `Child ${idx + 1}`}
                      </h3>
                      <StatusBadge variant="info">
                        {formatGradeLabel(child.grade)}
                      </StatusBadge>
                    </div>

                    <div
                      role="radiogroup"
                      aria-label={`Select division for ${child.firstName || `Child ${idx + 1}`}`}
                      className="grid grid-cols-1 gap-3.5"
                    >
                      {divisions.map((div, dIdx) => {
                        const isSelected = child.divisionId === div.id;
                        const isRecommended =
                          div.id === recommendedDivId &&
                          doesGradeMatchDivision(
                            child.grade,
                            div.recommended_grades
                          ).matches;
                        const accentColor =
                          DIVISION_BADGE_COLORS[
                            dIdx % DIVISION_BADGE_COLORS.length
                          ] ?? "#38D6F5";
                        const seatTone =
                          div.seats_left <= 0
                            ? "danger"
                            : div.seats_left <= 5
                              ? "warning"
                              : "cyan";

                        return (
                          <button
                            key={div.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => selectChildDivision(idx, div.id)}
                            className={cn(
                              "relative flex w-full flex-col gap-3 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                              isSelected
                                ? "border-gold-500 bg-gold-500/10 shadow-glow-gold"
                                : "border-white/10 bg-space-800/65 hover:border-cyan-400/45 hover:bg-space-700/65"
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl"
                                  style={{
                                    backgroundColor: `${accentColor}22`,
                                    color: accentColor,
                                  }}
                                >
                                  <Users
                                    className="size-5"
                                    strokeWidth={1.75}
                                  />
                                </span>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="font-heading text-base font-semibold text-ink-50">
                                      {div.name}
                                    </p>
                                    {isRecommended && (
                                      <StatusBadge variant="approved">
                                        Recommended
                                      </StatusBadge>
                                    )}
                                  </div>
                                  <p className="text-xs font-medium text-cyan-400">
                                    Recommended: {div.recommended_grades}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {div.seats_left <= 0 && (
                                  <StatusBadge variant="waitlist">
                                    Waitlist
                                  </StatusBadge>
                                )}
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "inline-flex size-6 shrink-0 items-center justify-center rounded-full border",
                                    isSelected
                                      ? "border-gold-400 bg-gold-500 text-space-950"
                                      : "border-space-600 bg-space-900"
                                  )}
                                >
                                  {isSelected && (
                                    <Check className="size-3.5 stroke-[3]" />
                                  )}
                                </span>
                              </div>
                            </div>

                            {div.sampleSession && (
                              <div className="text-xs text-ink-300 sm:text-sm">
                                <SessionTimeRange
                                  startsAt={div.sampleSession.starts_at}
                                  endsAt={div.sampleSession.ends_at}
                                  campTimeZone={settings.timezone}
                                  showIcon
                                />
                              </div>
                            )}

                            <ProgressBar
                              value={div.seats_left}
                              max={div.capacity}
                              label="Seats remaining"
                              valueLabel={
                                div.seats_left > 0
                                  ? `${div.seats_left} of ${div.capacity} open`
                                  : "Full — waitlist available"
                              }
                              tone={seatTone}
                              size="sm"
                            />
                          </button>
                        );
                      })}
                    </div>

                    {errors[`children.${idx}.divisionId`] && (
                      <FieldError>
                        {errors[`children.${idx}.divisionId`]}
                      </FieldError>
                    )}

                    {/* Gentle amber grade-mismatch advisory (only after manual override; never blocks selection) */}
                    {showMismatchWarning && gradeCheck.warning && (
                      <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-xl border border-warning/40 bg-warning/12 p-3.5 text-sm text-ink-50"
                      >
                        <AlertTriangle
                          className="mt-0.5 size-4 shrink-0 text-warning"
                          aria-hidden="true"
                        />
                        <p className="text-xs leading-relaxed text-ink-50 sm:text-sm">
                          {gradeCheck.warning}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ==============================================================
              STEP 4: EMERGENCY CONTACT
             ============================================================== */}
          {step === 4 && (
            <div className="flex flex-col gap-5">
              <div>
                <p className="type-eyebrow">Step 4 of 6</p>
                <h2 className="type-h2 mt-1.5 text-ink-50">
                  Emergency contact
                </h2>
                <p className="type-small mt-1.5 text-ink-300">
                  Just in case we ever need to reach another trusted adult
                  during live camp hours.
                </p>
              </div>

              <Field
                id="reg-emergency-name"
                label="Emergency Contact Full Name"
                required
                error={errors["emergencyContact.name"]}
              >
                <Input
                  id="reg-emergency-name"
                  type="text"
                  placeholder="Samira Patel"
                  value={state.emergencyContact.name}
                  error={Boolean(errors["emergencyContact.name"])}
                  onChange={(e) => {
                    setState((prev) => ({
                      ...prev,
                      emergencyContact: {
                        ...prev.emergencyContact,
                        name: e.target.value,
                      },
                    }));
                    clearFieldError("emergencyContact.name");
                  }}
                />
              </Field>

              <Field
                id="reg-emergency-phone"
                label="Emergency Contact Phone"
                required
                error={errors["emergencyContact.phone"]}
              >
                <Input
                  id="reg-emergency-phone"
                  type="tel"
                  placeholder="(555) 987-6543"
                  value={state.emergencyContact.phone}
                  error={Boolean(errors["emergencyContact.phone"])}
                  onChange={(e) => {
                    setState((prev) => ({
                      ...prev,
                      emergencyContact: {
                        ...prev.emergencyContact,
                        phone: e.target.value,
                      },
                    }));
                    clearFieldError("emergencyContact.phone");
                  }}
                />
              </Field>
            </div>
          )}

          {/* ==============================================================
              STEP 5: CONSENTS & CODE OF CONDUCT
             ============================================================== */}
          {step === 5 && (
            <div className="flex flex-col gap-6">
              <div>
                <p className="type-eyebrow">Step 5 of 6</p>
                <h2 className="type-h2 mt-1.5 text-ink-50">
                  Consents &amp; Code of Conduct
                </h2>
                <p className="type-small mt-1.5 text-ink-300">
                  Keeping young scientists safe is our #1 priority. Every
                  consent is recorded securely with a timestamp.
                </p>
              </div>

              {/* Scrollable Code of Conduct summary */}
              <div className="rounded-2xl border border-white/10 bg-space-900/75 p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-heading text-sm font-semibold text-gold-400">
                    Ingenium Science Academy — Camp Code of Conduct
                  </p>
                  <StatusBadge variant="info">Pending Final Review</StatusBadge>
                </div>
                <div
                  tabIndex={0}
                  aria-label="Camp Code of Conduct summary"
                  className="max-h-44 space-y-2.5 overflow-y-auto pr-2 text-xs leading-relaxed text-ink-300 sm:text-sm"
                >
                  <p>
                    <strong className="text-ink-50">
                      1. Be kind, curious, and respectful:
                    </strong>{" "}
                    Treat fellow young scientists and instructors with warmth
                    and encouragement in Google Meet discussions and Google
                    Classroom comments.
                  </p>
                  <p>
                    <strong className="text-ink-50">
                      2. Keep class links private:
                    </strong>{" "}
                    Google Meet links, Classroom invite codes, and session
                    recordings are strictly for approved registered families —
                    never share them publicly or outside your household.
                  </p>
                  <p>
                    <strong className="text-ink-50">
                      3. Camera &amp; recording privacy:
                    </strong>{" "}
                    Live sessions are recorded and shared inside Google
                    Classroom so approved students who miss a day can catch up.
                    Only students with explicit parent photo &amp; recording
                    consent may keep their cameras on during recorded sessions;
                    students without consent participate fully with cameras off.
                  </p>
                  <p>
                    <strong className="text-ink-50">
                      4. Safe online learning:
                    </strong>{" "}
                    Instructors manage Google Meet host controls at all times.
                    No hands-on experiments or unsafe materials are assigned.
                    Students&apos; full names, emails, and photos are never
                    displayed on public pages.
                  </p>
                </div>
                <p className="mt-2.5 border-t border-white/8 pt-2 text-[11px] text-ink-500">
                  Policy version 2027-v1 · Pending final owner review before
                  registration opens.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                {/* Required: Parental Consent */}
                <div className="rounded-2xl border border-white/10 bg-space-900/55 p-4">
                  <Checkbox
                    id="consent-parental"
                    checked={state.consents.parentalRegistration}
                    onCheckedChange={(checked) => {
                      setState((prev) => ({
                        ...prev,
                        consents: {
                          ...prev.consents,
                          parentalRegistration: checked === true,
                        },
                      }));
                      clearFieldError("consents.parentalRegistration");
                    }}
                    label="Parental / Guardian Consent (Required)"
                    description="I confirm that I am the parent or legal guardian of the student(s) listed and give permission for them to participate in Ingenium Science Academy's live virtual camp, view attendance and their Certificate of Completion on this website, and complete homework, assignments, quizzes, and materials on Google Classroom."
                  />
                  {errors["consents.parentalRegistration"] && (
                    <FieldError className="mt-2">
                      {errors["consents.parentalRegistration"]}
                    </FieldError>
                  )}
                </div>

                {/* Optional: Photo & Recording Consent */}
                <div className="rounded-2xl border border-white/10 bg-space-900/55 p-4">
                  <Checkbox
                    id="consent-photo"
                    checked={state.consents.photoRecording}
                    onCheckedChange={(checked) =>
                      setState((prev) => ({
                        ...prev,
                        consents: {
                          ...prev.consents,
                          photoRecording: checked === true,
                        },
                      }))
                    }
                    label="Photo & Session Recording Consent (Optional)"
                    description="Optional: Give permission for your child to appear on camera in private class recordings shared only with approved camp families. Kids without recording consent participate fully with cameras off!"
                  />
                </div>

                {/* Required: Code of Conduct */}
                <div className="rounded-2xl border border-white/10 bg-space-900/55 p-4">
                  <Checkbox
                    id="consent-conduct"
                    checked={state.consents.codeOfConduct}
                    onCheckedChange={(checked) => {
                      setState((prev) => ({
                        ...prev,
                        consents: {
                          ...prev.consents,
                          codeOfConduct: checked === true,
                        },
                      }));
                      clearFieldError("consents.codeOfConduct");
                    }}
                    label="Camp Code of Conduct Agreement (Required)"
                    description="I have reviewed the Ingenium Science Academy Code of Conduct with my child(ren) and agree to follow these community safety guidelines."
                  />
                  {errors["consents.codeOfConduct"] && (
                    <FieldError className="mt-2">
                      {errors["consents.codeOfConduct"]}
                    </FieldError>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              STEP 6: REVIEW & SUBMIT
             ============================================================== */}
          {step === 6 && (
            <div className="flex flex-col gap-5">
              <div>
                <p className="type-eyebrow">Step 6 of 6</p>
                <h2 className="type-h2 mt-1.5 text-ink-50">
                  Review &amp; launch your registration
                </h2>
                <p className="type-small mt-1.5 text-ink-300">
                  Check everything below — you can jump back to edit any step
                  before submitting.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-cyan-400/25 bg-cyan-400/8 p-4 text-xs leading-relaxed text-ink-300 sm:text-sm">
                <Info
                  className="mt-0.5 size-4 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-ink-50">
                    Where everything lives:
                  </strong>{" "}
                  All homework, assignments, quizzes, materials, feedback, and
                  recordings happen on{" "}
                  <strong className="text-ink-50">Google Classroom</strong>.
                  This website provides your family&apos;s{" "}
                  <strong className="text-ink-50">Attendance</strong> tracker,{" "}
                  <strong className="text-ink-50">
                    Certificate of Completion
                  </strong>
                  , and direct{" "}
                  <strong className="text-ink-50">Google Classroom</strong>{" "}
                  &amp; live Meet links.
                </p>
              </div>

              {(!state.parent.password ||
                state.children.some((c) => !c.password)) && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-2xl border border-warning/35 bg-warning/10 p-4 text-xs leading-relaxed text-ink-300 sm:text-sm"
                >
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0 text-warning"
                    aria-hidden="true"
                  />
                  <p>
                    <strong className="text-ink-50">
                      Passwords need to be re-entered:
                    </strong>{" "}
                    For your family&apos;s security, passwords are never saved
                    in your browser across reloads. Please click{" "}
                    <button
                      type="button"
                      onClick={() => jumpToStep(!state.parent.password ? 1 : 2)}
                      className="font-semibold text-cyan-400 underline underline-offset-2 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      Edit {!state.parent.password ? "Step 1" : "Step 2"}
                    </button>{" "}
                    to add passwords before submitting.
                  </p>
                </div>
              )}

              {/* Parent summary */}
              <div className="rounded-2xl border border-white/10 bg-space-900/65 p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="font-heading text-base font-semibold text-ink-50">
                    Parent Account
                  </h3>
                  <button
                    type="button"
                    onClick={() => jumpToStep(1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                  >
                    <Pencil className="size-3" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                </div>
                <dl className="grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-ink-500">Full Name</dt>
                    <dd className="text-ink-50">{state.parent.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">Email</dt>
                    <dd className="text-ink-50">{state.parent.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">Phone</dt>
                    <dd className="text-ink-50">{state.parent.phone}</dd>
                  </div>
                </dl>
              </div>

              {/* Children + Divisions summary */}
              <div className="rounded-2xl border border-white/10 bg-space-900/65 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="font-heading text-base font-semibold text-ink-50">
                    Registered Child(ren) ({state.children.length})
                  </h3>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => jumpToStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      <Pencil className="size-3" aria-hidden="true" />
                      <span>Edit Kids</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToStep(3)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gold-400 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      <Pencil className="size-3" aria-hidden="true" />
                      <span>Edit Divisions</span>
                    </button>
                  </div>
                </div>

                <ul className="space-y-3">
                  {state.children.map((child, idx) => {
                    const div = divisionMap.get(child.divisionId);
                    const willWaitlist = (div?.seats_left ?? 1) <= 0;
                    return (
                      <li
                        key={`review-child-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-space-800/55 p-3.5"
                      >
                        <div>
                          <p className="font-heading text-sm font-semibold text-ink-50">
                            {child.firstName} {child.lastName} ·{" "}
                            <span className="text-cyan-400">
                              {formatGradeLabel(child.grade)}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-ink-300">
                            Username:{" "}
                            <span className="font-mono text-ink-50">
                              {child.username}
                            </span>{" "}
                            · Division:{" "}
                            <span className="text-ink-50">
                              {div?.name ?? "Selected"}
                            </span>
                          </p>
                          {child.googleEmail && (
                            <p className="mt-0.5 text-xs text-ink-300">
                              Classroom invite email: {child.googleEmail}
                            </p>
                          )}
                        </div>
                        <StatusBadge
                          variant={willWaitlist ? "waitlist" : "pending"}
                          dot
                        >
                          {willWaitlist ? "Waitlist" : "Pending Review"}
                        </StatusBadge>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Emergency contact & consents */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-space-900/65 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="font-heading text-sm font-semibold text-ink-50">
                      Emergency Contact
                    </h3>
                    <button
                      type="button"
                      onClick={() => jumpToStep(4)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      <Pencil className="size-3" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                  <p className="text-sm text-ink-50">
                    {state.emergencyContact.name}
                  </p>
                  <p className="text-xs text-ink-300">
                    {state.emergencyContact.phone}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-space-900/65 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="font-heading text-sm font-semibold text-ink-50">
                      Consents
                    </h3>
                    <button
                      type="button"
                      onClick={() => jumpToStep(5)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      <Pencil className="size-3" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                  <ul className="space-y-1 text-xs text-ink-300">
                    <li className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      <span>Parental consent accepted</span>
                    </li>
                    <li className="flex items-center gap-1.5 text-success">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      <span>Code of Conduct accepted</span>
                    </li>
                    <li className="flex items-center gap-1.5 text-ink-300">
                      <UserCheck
                        className="size-3.5 text-cyan-400"
                        aria-hidden="true"
                      />
                      <span>
                        Photo/recording:{" "}
                        {state.consents.photoRecording
                          ? "Yes (camera allowed)"
                          : "No (camera off)"}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Desktop Back / Next / Submit action bar */}
          <div className="mt-8 hidden items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex">
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleBack}
                leadingIcon={
                  <ArrowLeft className="size-4" aria-hidden="true" />
                }
              >
                Back
              </Button>
            ) : (
              <span className="text-xs text-ink-500">
                Draft auto-saved (passwords never stored)
              </span>
            )}

            {step < 6 ? (
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={isStep2BlockedByUsername}
                onClick={handleNext}
                trailingIcon={
                  <ArrowRight className="size-4" aria-hidden="true" />
                }
              >
                Continue to Step {step + 1}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="lg"
                loading={isSubmitting}
                onClick={handleSubmit}
                leadingIcon={<Rocket className="size-5" aria-hidden="true" />}
              >
                Submit Registration
              </Button>
            )}
          </div>
        </FeaturedCard>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-500">
          <p>
            Your progress (including current step) saves automatically — for
            your family&apos;s security, passwords are never saved in your
            browser.
          </p>
          <button
            type="button"
            onClick={handleClearDraft}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-space-900/70 px-3 py-1.5 text-xs font-medium text-ink-300 transition-colors hover:border-danger/40 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Clear draft &amp; start over</span>
          </button>
        </div>
      </div>

      {/* Right Column: Sticky "What happens next" Card (DESIGN.md §9.4) */}
      <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:col-span-4">
        <GlassCard className="p-6">
          <p className="type-eyebrow">Mission Checklist</p>
          <h2 className="type-h3 mt-2 text-ink-50">What happens next</h2>

          <ol className="mt-5 space-y-4">
            {WHAT_HAPPENS_NEXT.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/12 text-cyan-400"
                >
                  <Icon className="size-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold text-ink-50">
                    {title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-300">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </GlassCard>

        <GlassCard className="flex items-start gap-3.5 p-5">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400"
          >
            <ShieldCheck className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <p className="font-heading text-sm font-semibold text-ink-50">
              Free &amp; Privacy-First
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-300">
              No tuition, no lab supply kits, and student information is never
              shown on public pages.
            </p>
          </div>
        </GlassCard>
      </aside>

      {/* Mobile fixed bottom Back / Next bar (DESIGN.md §8 Forms) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-space-900/95 px-4 py-3 backdrop-blur-xl sm:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          {step > 1 ? (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleBack}
              leadingIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
              className="flex-1"
            >
              Back
            </Button>
          ) : (
            <Button variant="ghost" size="md" asChild className="flex-1">
              <Link href="/">Cancel</Link>
            </Button>
          )}

          {step < 6 ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={isStep2BlockedByUsername}
              onClick={handleNext}
              trailingIcon={
                <ArrowRight className="size-4" aria-hidden="true" />
              }
              className="flex-[1.6]"
            >
              Next Step
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="md"
              loading={isSubmitting}
              onClick={handleSubmit}
              leadingIcon={<Rocket className="size-4" aria-hidden="true" />}
              className="flex-[1.6]"
            >
              Submit
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
