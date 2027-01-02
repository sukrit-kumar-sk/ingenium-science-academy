import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_DIVISIONS,
  FALLBACK_SESSIONS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
  type PublicCampSettings,
  type PublicSubjectRecord,
} from "@/lib/supabase";
import type {
  ConsentType,
  FeedbackRespondentRole,
  RegistrationStatus,
} from "@/types";

export interface StaffDivisionRecord {
  id: number;
  camp_year: number;
  slug: string;
  name: string;
  recommended_grades: string;
  capacity: number;
  classroom_code: string | null;
  classroom_link: string | null;
  sort_order: number;
  approved_count: number;
  pending_count: number;
  waitlist_count: number;
  seats_left: number;
}

export interface StaffTeacherRecord {
  id: string;
  camp_year: number;
  profile_id: string | null;
  name: string;
  role_title: string;
  bio: string;
  fun_fact: string | null;
  photo_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export type StaffSubjectRecord = PublicSubjectRecord;

export interface StaffSessionRecord {
  id: number;
  camp_year: number;
  subject_id: number;
  division_id: number;
  starts_at: string;
  ends_at: string;
  agenda: string | null;
  meet_link: string | null;
  classroom_link: string | null;
  recording_link: string | null;
}

export interface StaffConsentRecord {
  consent_type: ConsentType;
  accepted: boolean;
  accepted_at: string;
  policy_version: string;
}

export interface StaffRegistrationRecord {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  grade: number;
  birth_date: string;
  school: string | null;
  interests: string | null;
  google_email: string | null;
  division_id: number;
  division_name: string;
  status: RegistrationStatus;
  photo_consent: boolean;
  created_at: string;
  parent_name: string;
  parent_email: string;
  parent_phone: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  consents: StaffConsentRecord[];
}

export interface StaffAnnouncementRecord {
  id: string;
  camp_year: number;
  title: string;
  message: string;
  division_id: number | null;
  action_label: string | null;
  action_href: string | null;
  active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface StaffContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  read_by: string | null;
  created_at: string;
}

export interface StaffMemberRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
}

export interface StaffPendingInviteRecord {
  id: string;
  email: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

export interface StaffFeedbackRecord {
  id: string;
  camp_year: number;
  respondent_name: string;
  respondent_role: FeedbackRespondentRole;
  rating: number;
  favorite_part: string | null;
  improvement_suggestion: string | null;
  testimonial: string | null;
  allow_public_testimonial: boolean;
  created_at: string;
}

export interface StaffDashboardData {
  isPreview: boolean;
  currentUserId: string | null;
  currentUserName: string;
  divisions: StaffDivisionRecord[];
  teachers: StaffTeacherRecord[];
  subjects: StaffSubjectRecord[];
  sessions: StaffSessionRecord[];
  registrations: StaffRegistrationRecord[];
  announcements: StaffAnnouncementRecord[];
  messages: StaffContactMessageRecord[];
  staffMembers: StaffMemberRecord[];
  pendingInvites: StaffPendingInviteRecord[];
  feedback: StaffFeedbackRecord[];
  settings: PublicCampSettings;
}

const PREVIEW_STAFF_ID = "99999999-1111-4111-8111-000000000001";

const PREVIEW_CLASSROOM_META: Record<string, { code: string; link: string }> = {
  "lower-elementary": {
    code: "ING-LOW-27",
    link: "https://classroom.google.com/c/placeholder-lower-2027",
  },
  "upper-elementary": {
    code: "ING-UPP-27",
    link: "https://classroom.google.com/c/placeholder-upper-2027",
  },
  "middle-school": {
    code: "ING-MID-27",
    link: "https://classroom.google.com/c/placeholder-middle-2027",
  },
};

/**
 * Fictional preview snapshot for local dev / unconfigured Supabase preview.
 * Uses strictly fictional `@example.invalid` records (zero real PII).
 */
export function getPreviewStaffDashboardData(): StaffDashboardData {
  const registrations: StaffRegistrationRecord[] = [
    {
      id: "22222222-1111-4111-8111-000000000001",
      first_name: "Leo",
      last_name: "Starlight",
      username: "astro_leo",
      grade: 1,
      birth_date: "2019-08-14",
      school: "Maple Grove Elementary (Sample)",
      interests: "Dinosaurs, rockets, and glowing bugs",
      google_email: null,
      division_id: 1,
      division_name: "Lower Elementary",
      status: "approved",
      photo_consent: true,
      created_at: "2027-03-04T15:10:00Z",
      parent_name: "Elena Starlight (Sample)",
      parent_email: "parent.starlight@example.invalid",
      parent_phone: "(555) 010-2001",
      emergency_contact_name: "Marcus Starlight (Sample)",
      emergency_contact_phone: "(555) 010-2002",
      consents: [
        {
          consent_type: "parental_registration",
          accepted: true,
          accepted_at: "2027-03-04T15:10:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "photo_recording",
          accepted: true,
          accepted_at: "2027-03-04T15:10:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "code_of_conduct",
          accepted: true,
          accepted_at: "2027-03-04T15:10:00Z",
          policy_version: "2027-v1",
        },
      ],
    },
    {
      id: "22222222-1111-4111-8111-000000000002",
      first_name: "Nadia",
      last_name: "Comet",
      username: "nadia_lab",
      grade: 4,
      birth_date: "2017-02-22",
      school: "Oakridge Science Magnet (Sample)",
      interests: "Chemistry crystals and ocean ecosystems",
      google_email: "nadia.comet@example.invalid",
      division_id: 2,
      division_name: "Upper Elementary",
      status: "pending",
      photo_consent: false,
      created_at: "2027-03-06T18:25:00Z",
      parent_name: "Farid Comet (Sample)",
      parent_email: "parent.comet@example.invalid",
      parent_phone: "(555) 010-2011",
      emergency_contact_name: "Layla Comet (Sample)",
      emergency_contact_phone: "(555) 010-2012",
      consents: [
        {
          consent_type: "parental_registration",
          accepted: true,
          accepted_at: "2027-03-06T18:25:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "photo_recording",
          accepted: false,
          accepted_at: "2027-03-06T18:25:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "code_of_conduct",
          accepted: true,
          accepted_at: "2027-03-06T18:25:00Z",
          policy_version: "2027-v1",
        },
      ],
    },
    {
      id: "22222222-1111-4111-8111-000000000003",
      first_name: "Devon",
      last_name: "Kepler",
      username: "devon_rover",
      grade: 7,
      birth_date: "2014-05-09",
      school: "Horizon Middle School (Sample)",
      interests: "Robotics, Mars rovers, and astrophysics",
      google_email: "devon.kepler@example.invalid",
      division_id: 3,
      division_name: "Middle School",
      status: "approved",
      photo_consent: true,
      created_at: "2027-03-07T14:40:00Z",
      parent_name: "Priya Kepler (Sample)",
      parent_email: "parent.kepler@example.invalid",
      parent_phone: "(555) 010-2021",
      emergency_contact_name: "Rohan Kepler (Sample)",
      emergency_contact_phone: "(555) 010-2022",
      consents: [
        {
          consent_type: "parental_registration",
          accepted: true,
          accepted_at: "2027-03-07T14:40:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "photo_recording",
          accepted: true,
          accepted_at: "2027-03-07T14:40:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "code_of_conduct",
          accepted: true,
          accepted_at: "2027-03-07T14:40:00Z",
          policy_version: "2027-v1",
        },
      ],
    },
    {
      id: "22222222-1111-4111-8111-000000000004",
      first_name: "Chloe",
      last_name: "Nebula",
      username: "chloe_dna",
      grade: 5,
      birth_date: "2016-11-03",
      school: "Pinecrest Elementary (Sample)",
      interests: "Human biology and medical breakthroughs",
      google_email: null,
      division_id: 2,
      division_name: "Upper Elementary",
      status: "pending",
      photo_consent: true,
      created_at: "2027-03-09T20:05:00Z",
      parent_name: "Hannah Nebula (Sample)",
      parent_email: "parent.nebula@example.invalid",
      parent_phone: "(555) 010-2031",
      emergency_contact_name: "David Nebula (Sample)",
      emergency_contact_phone: "(555) 010-2032",
      consents: [
        {
          consent_type: "parental_registration",
          accepted: true,
          accepted_at: "2027-03-09T20:05:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "photo_recording",
          accepted: true,
          accepted_at: "2027-03-09T20:05:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "code_of_conduct",
          accepted: true,
          accepted_at: "2027-03-09T20:05:00Z",
          policy_version: "2027-v1",
        },
      ],
    },
    {
      id: "22222222-1111-4111-8111-000000000005",
      first_name: "Mateo",
      last_name: "Photon",
      username: "mateo_optics",
      grade: 6,
      birth_date: "2015-04-18",
      school: "Westside Preparatory (Sample)",
      interests: "Lasers, renewable energy, and climate science",
      google_email: "mateo.photon@example.invalid",
      division_id: 3,
      division_name: "Middle School",
      status: "waitlist",
      photo_consent: false,
      created_at: "2027-03-11T16:15:00Z",
      parent_name: "Sofia Photon (Sample)",
      parent_email: "parent.photon@example.invalid",
      parent_phone: "(555) 010-2041",
      emergency_contact_name: "Carlos Photon (Sample)",
      emergency_contact_phone: "(555) 010-2042",
      consents: [
        {
          consent_type: "parental_registration",
          accepted: true,
          accepted_at: "2027-03-11T16:15:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "photo_recording",
          accepted: false,
          accepted_at: "2027-03-11T16:15:00Z",
          policy_version: "2027-v1",
        },
        {
          consent_type: "code_of_conduct",
          accepted: true,
          accepted_at: "2027-03-11T16:15:00Z",
          policy_version: "2027-v1",
        },
      ],
    },
  ];

  const divisions: StaffDivisionRecord[] = FALLBACK_DIVISIONS.map((div) => {
    const meta = PREVIEW_CLASSROOM_META[div.slug];
    const approved = registrations.filter(
      (r) => r.division_id === div.id && r.status === "approved"
    ).length;
    const pending = registrations.filter(
      (r) => r.division_id === div.id && r.status === "pending"
    ).length;
    const waitlist = registrations.filter(
      (r) => r.division_id === div.id && r.status === "waitlist"
    ).length;

    return {
      id: div.id,
      camp_year: div.camp_year,
      slug: div.slug,
      name: div.name,
      recommended_grades: div.recommended_grades,
      capacity: div.capacity,
      classroom_code: meta?.code ?? null,
      classroom_link: meta?.link ?? null,
      sort_order: div.sort_order,
      approved_count: approved,
      pending_count: pending,
      waitlist_count: waitlist,
      seats_left: Math.max(div.capacity - (approved + pending), 0),
    };
  });

  const divisionSlugById = new Map(divisions.map((d) => [d.id, d.slug]));
  const divisionLinkById = new Map(
    divisions.map((d) => [d.id, d.classroom_link])
  );
  const subjectDayById = new Map(
    FALLBACK_SUBJECTS.map((s) => [s.id, s.day_number])
  );

  const sessions: StaffSessionRecord[] = FALLBACK_SESSIONS.map((session) => {
    const slug = divisionSlugById.get(session.division_id) ?? "division";
    const day = subjectDayById.get(session.subject_id) ?? 1;
    return {
      ...session,
      meet_link: `https://meet.google.com/placeholder-${slug}-day-${day}`,
      classroom_link: divisionLinkById.get(session.division_id) ?? null,
      recording_link: null,
    };
  });

  const teachers: StaffTeacherRecord[] = FALLBACK_TEACHERS.map((t) => ({
    ...t,
    profile_id: null,
    is_active: true,
  }));

  const announcements: StaffAnnouncementRecord[] = [
    {
      id: "33333333-1111-4111-8111-000000000001",
      camp_year: 2027,
      title: "Welcome to Ingenium Science Academy 2027!",
      message:
        "Approved students can join their division Google Classroom ahead of Day 1. No lab supplies needed—just bring curiosity!",
      division_id: null,
      action_label: "View Curriculum",
      action_href: "/curriculum",
      active: true,
      expires_at: "2027-07-24T04:00:00Z",
      created_at: "2027-03-01T14:00:00Z",
    },
    {
      id: "33333333-1111-4111-8111-000000000002",
      camp_year: 2027,
      title: "Middle School Extended Workshop Note",
      message:
        "Middle School sessions run 90 minutes (1:00–2:30 PM ET) so we have extra time for real-world engineering case studies.",
      division_id: 3,
      action_label: null,
      action_href: null,
      active: true,
      expires_at: "2027-07-24T04:00:00Z",
      created_at: "2027-03-05T16:30:00Z",
    },
  ];

  const messages: StaffContactMessageRecord[] = [
    {
      id: "44444444-1111-4111-8111-000000000001",
      name: "Jordan Taylor (Sample)",
      email: "family.taylor@example.invalid",
      subject: "Joining without a student Google account",
      message:
        "Hi team! Our 2nd grader does not have her own Gmail address yet. Can she still join Lower Elementary sessions smoothly?",
      is_read: false,
      read_by: null,
      created_at: "2027-03-08T19:12:00Z",
    },
    {
      id: "44444444-1111-4111-8111-000000000002",
      name: "Morgan Ellis (Sample)",
      email: "family.ellis@example.invalid",
      subject: "Time zone question (Pacific Time)",
      message:
        "We live in California—do the session times automatically show in Pacific Time on the curriculum page?",
      is_read: false,
      read_by: null,
      created_at: "2027-03-09T21:45:00Z",
    },
    {
      id: "44444444-1111-4111-8111-000000000003",
      name: "Casey Kim (Sample)",
      email: "family.kim@example.invalid",
      subject: "Supply list check",
      message:
        "Just confirming whether we need to order any experiment kits before July 12. Thanks for organizing this free camp!",
      is_read: true,
      read_by: PREVIEW_STAFF_ID,
      created_at: "2027-03-05T13:20:00Z",
    },
  ];

  const staffMembers: StaffMemberRecord[] = [
    {
      id: PREVIEW_STAFF_ID,
      full_name: "Maya Lin (Placeholder)",
      email: "maya.staff@example.invalid",
      phone: null,
      created_at: "2027-01-15T12:00:00Z",
    },
    {
      id: "99999999-1111-4111-8111-000000000002",
      full_name: "Jordan Patel (Placeholder)",
      email: "jordan.staff@example.invalid",
      phone: null,
      created_at: "2027-01-16T12:00:00Z",
    },
    {
      id: "99999999-1111-4111-8111-000000000003",
      full_name: "Alex Rivera (Placeholder)",
      email: "alex.staff@example.invalid",
      phone: null,
      created_at: "2027-01-17T12:00:00Z",
    },
  ];

  const pendingInvites: StaffPendingInviteRecord[] = [
    {
      id: "55555555-1111-4111-8111-000000000001",
      email: "samira.staff@example.invalid",
      expires_at: "2027-03-20T12:00:00Z",
      accepted_at: null,
      created_at: "2027-03-13T12:00:00Z",
    },
  ];

  const feedback: StaffFeedbackRecord[] = [
    {
      id: "66666666-1111-4111-8111-000000000001",
      camp_year: 2027,
      respondent_name: "Elena Starlight (Sample)",
      respondent_role: "parent",
      rating: 5,
      favorite_part:
        "Clear daily schedule, warm instructors, and zero stress about buying supplies.",
      improvement_suggestion:
        "Would love a printable mini-calendar for the fridge!",
      testimonial:
        "Our son couldn't wait to click Join Class every single morning—such an inspiring student-led camp.",
      allow_public_testimonial: true,
      created_at: "2027-07-24T16:00:00Z",
    },
    {
      id: "66666666-1111-4111-8111-000000000002",
      camp_year: 2027,
      respondent_name: "Devon Kepler (Sample)",
      respondent_role: "student",
      rating: 5,
      favorite_part:
        "Engineering & Robotics day and exploring everything on Google Classroom!",
      improvement_suggestion:
        "Add a few extra optional discussion prompts in Google Classroom for Week 2.",
      testimonial: "Best virtual science camp ever—felt like mission control!",
      allow_public_testimonial: true,
      created_at: "2027-07-24T17:30:00Z",
    },
  ];

  return {
    isPreview: true,
    currentUserId: PREVIEW_STAFF_ID,
    currentUserName: "Staff Preview Admin",
    divisions,
    teachers,
    subjects: [...FALLBACK_SUBJECTS],
    sessions,
    registrations,
    announcements,
    messages,
    staffMembers,
    pendingInvites,
    feedback,
    settings: { ...FALLBACK_CAMP_SETTINGS },
  };
}
