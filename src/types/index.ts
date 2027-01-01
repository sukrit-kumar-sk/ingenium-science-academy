import type {
  Database,
  Enums,
  Tables,
  TablesInsert,
  TablesUpdate,
} from "./database";

export { Constants } from "./database";
export type {
  CompositeTypes,
  Database,
  Enums,
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
} from "./database";

// =============================================================================
// Enum Aliases
// =============================================================================
export type UserRole = Enums<"user_role">;
export type RegistrationStatus = Enums<"registration_status">;
export type SubmissionStatus = Enums<"submission_status">;
export type ConsentType = Enums<"consent_type">;
export type FeedbackRespondentRole = Enums<"feedback_respondent_role">;

// =============================================================================
// Table Row / Insert / Update Domain Aliases
// =============================================================================
export type Profile = Tables<"profiles">;
export type ProfileInsert = TablesInsert<"profiles">;
export type ProfileUpdate = TablesUpdate<"profiles">;

export type Division = Tables<"divisions">;
export type DivisionInsert = TablesInsert<"divisions">;
export type DivisionUpdate = TablesUpdate<"divisions">;
export type PublicDivision = Tables<"public_divisions">;

export type Student = Tables<"students">;
export type StudentInsert = TablesInsert<"students">;
export type StudentUpdate = TablesUpdate<"students">;

export type EmergencyContact = Tables<"emergency_contacts">;
export type EmergencyContactInsert = TablesInsert<"emergency_contacts">;
export type EmergencyContactUpdate = TablesUpdate<"emergency_contacts">;

export type EmailLog = Tables<"email_logs">;
export type EmailLogInsert = TablesInsert<"email_logs">;

export type Consent = Tables<"consents">;
export type ConsentInsert = TablesInsert<"consents">;

export type StaffTeacher = Tables<"staff_teachers">;
export type StaffTeacherInsert = TablesInsert<"staff_teachers">;
export type StaffTeacherUpdate = TablesUpdate<"staff_teachers">;
export type PublicTeacher = Tables<"public_teachers">;

export type Subject = Tables<"subjects">;
export type SubjectInsert = TablesInsert<"subjects">;
export type SubjectUpdate = TablesUpdate<"subjects">;

export type Session = Tables<"sessions">;
export type SessionInsert = TablesInsert<"sessions">;
export type SessionUpdate = TablesUpdate<"sessions">;
export type PublicSession = Tables<"public_sessions">;

export type ApprovedStudentSession =
  Database["public"]["Functions"]["get_approved_student_sessions"]["Returns"][number];

export type ParentApprovedChildLink =
  Database["public"]["Functions"]["get_parent_approved_child_links"]["Returns"][number];

export type Assignment = Tables<"assignments">;
export type AssignmentInsert = TablesInsert<"assignments">;
export type AssignmentUpdate = TablesUpdate<"assignments">;

export type Submission = Tables<"submissions">;
export type SubmissionInsert = TablesInsert<"submissions">;
export type SubmissionUpdate = TablesUpdate<"submissions">;

export type Attendance = Tables<"attendance">;
export type AttendanceInsert = TablesInsert<"attendance">;
export type AttendanceUpdate = TablesUpdate<"attendance">;

export type BadgeEarned = Tables<"badges_earned">;
export type BadgeEarnedInsert = TablesInsert<"badges_earned">;

export type Announcement = Tables<"announcements">;
export type AnnouncementInsert = TablesInsert<"announcements">;
export type AnnouncementUpdate = TablesUpdate<"announcements">;

export type ContactMessage = Tables<"contact_messages">;
export type ContactMessageInsert = TablesInsert<"contact_messages">;

export type FeedbackResponse = Tables<"feedback_responses">;
export type FeedbackResponseInsert = TablesInsert<"feedback_responses">;

export type StaffInvite = Tables<"staff_invites">;
export type StaffInviteInsert = TablesInsert<"staff_invites">;

export type Setting = Tables<"settings">;
export type SettingInsert = TablesInsert<"settings">;
export type SettingUpdate = TablesUpdate<"settings">;

// =============================================================================
// Structured JSON Payload Shapes (assignments.quiz, submissions.quiz_answers, settings)
// =============================================================================
export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface QuizSubmissionAnswer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface XpRulesSetting {
  attendance: number;
  homework_submit: number;
  quiz_correct: number;
  subject_badge: number;
}
