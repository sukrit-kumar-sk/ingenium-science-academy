export {
  createBrowserSupabaseClient,
  isConfiguredSupabaseEnv,
  isSupabaseConfigured,
} from "./browser";
export { createPublicSupabaseClient } from "./public-client";
export {
  getPublicCampSettings,
  getPublicCurriculumData,
  getPublicDivisions,
  getPublicHomeData,
  getPublicSessions,
  getPublicSubjects,
  getPublicTeachers,
  type PublicCurriculumData,
  type PublicDivisionWithSampleSession,
  type PublicHomeData,
  type PublicTeacherWithSubjects,
} from "./public-data";
export {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_DIVISIONS,
  FALLBACK_SESSIONS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
  type PublicCampSettings,
  type PublicDivisionRecord,
  type PublicSessionRecord,
  type PublicSubjectRecord,
  type PublicTeacherRecord,
} from "./seed-fallback";
