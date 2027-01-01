-- =============================================================================
-- Migration 000002: Security Helper Functions & Row Level Security Policies
-- Ingenium Science Academy (agents.md §4 Kids' privacy & security — non-negotiable)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. SECURITY DEFINER Helper Functions (all pinned to search_path = public)
-- -----------------------------------------------------------------------------

-- Returns true if the current authenticated user has the 'staff' role.
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'staff'
  );
$$;

-- Returns true if the current authenticated user is the parent of p_student_id.
CREATE OR REPLACE FUNCTION public.is_parent_of(p_student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.students s
    WHERE s.id = p_student_id
      AND s.parent_id = auth.uid()
  );
$$;

-- Returns the student UUID linked to the current authenticated student user (or NULL).
CREATE OR REPLACE FUNCTION public.current_student_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.id
  FROM public.students s
  WHERE s.auth_user_id = auth.uid()
  LIMIT 1;
$$;

-- Returns true ONLY when the current user is a student whose registration is approved.
CREATE OR REPLACE FUNCTION public.is_approved_student()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.students s
    WHERE s.auth_user_id = auth.uid()
      AND s.status = 'approved'
  );
$$;

-- Returns the division_id for the current authenticated student user (or NULL).
CREATE OR REPLACE FUNCTION public.current_student_division_id()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.division_id
  FROM public.students s
  WHERE s.auth_user_id = auth.uid()
  LIMIT 1;
$$;

-- Returns live seats remaining for a division (counts approved + pending against capacity).
-- Safe to expose to anon & authenticated because it returns only an integer count.
CREATE OR REPLACE FUNCTION public.division_seats_left(p_division_id integer)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT GREATEST(
    d.capacity - (
      SELECT count(*)::integer
      FROM public.students s
      WHERE s.division_id = d.id
        AND s.status IN ('approved', 'pending')
    ),
    0
  )
  FROM public.divisions d
  WHERE d.id = p_division_id;
$$;

-- Lock down execute privileges on helper functions.
REVOKE ALL ON FUNCTION public.is_staff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;

REVOKE ALL ON FUNCTION public.is_parent_of(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_parent_of(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.current_student_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_student_id() TO authenticated;

REVOKE ALL ON FUNCTION public.is_approved_student() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_approved_student() TO authenticated;

REVOKE ALL ON FUNCTION public.current_student_division_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_student_division_id() TO authenticated;

REVOKE ALL ON FUNCTION public.division_seats_left(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.division_seats_left(integer) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Enable Row Level Security on ALL 17 Tables
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges_earned ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Row Level Security Policies (Least Privilege + Anti-Escalation)
-- -----------------------------------------------------------------------------

-- === 1) profiles ===
-- Staff have full control. Users can read/update only their own row and CANNOT change role.
CREATE POLICY profiles_staff_all
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY profiles_select_self
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY profiles_update_self
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

-- === 2) divisions ===
-- No direct anon SELECT (classroom_link & classroom_code are protected).
-- Public reads public.public_divisions view instead.
CREATE POLICY divisions_staff_all
  ON public.divisions
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY divisions_select_approved_student
  ON public.divisions
  FOR SELECT
  TO authenticated
  USING (
    public.is_approved_student()
    AND id = public.current_student_division_id()
  );

CREATE POLICY divisions_select_parent_of_approved
  ON public.divisions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.students s
      WHERE s.parent_id = auth.uid()
        AND s.division_id = divisions.id
        AND s.status = 'approved'
    )
  );

-- === 3) students ===
-- Students see ONLY their own row. Parents see/register/edit ONLY their own children,
-- and CANNOT self-approve status or tamper with auth_user_id.
CREATE POLICY students_staff_all
  ON public.students
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY students_select_self
  ON public.students
  FOR SELECT
  TO authenticated
  USING (auth_user_id = auth.uid());

CREATE POLICY students_select_parent
  ON public.students
  FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY students_insert_parent
  ON public.students
  FOR INSERT
  TO authenticated
  WITH CHECK (
    parent_id = auth.uid()
    AND status IN ('pending', 'waitlist')
    AND auth_user_id IS NULL
  );

CREATE POLICY students_update_parent
  ON public.students
  FOR UPDATE
  TO authenticated
  USING (parent_id = auth.uid())
  WITH CHECK (
    parent_id = auth.uid()
    AND status = (SELECT s.status FROM public.students s WHERE s.id = students.id)
    AND auth_user_id IS NOT DISTINCT FROM (
      SELECT s.auth_user_id FROM public.students s WHERE s.id = students.id
    )
  );

-- === 4) emergency_contacts ===
-- Parents manage emergency contacts ONLY for their own children. Students/anon get 0 rows.
CREATE POLICY emergency_contacts_staff_all
  ON public.emergency_contacts
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY emergency_contacts_select_parent
  ON public.emergency_contacts
  FOR SELECT
  TO authenticated
  USING (public.is_parent_of(student_id));

CREATE POLICY emergency_contacts_insert_parent
  ON public.emergency_contacts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_parent_of(student_id));

CREATE POLICY emergency_contacts_update_parent
  ON public.emergency_contacts
  FOR UPDATE
  TO authenticated
  USING (public.is_parent_of(student_id))
  WITH CHECK (public.is_parent_of(student_id));

-- === 5) consents ===
-- Append-only audit log for parents (SELECT + INSERT only; no UPDATE or DELETE).
CREATE POLICY consents_staff_all
  ON public.consents
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY consents_select_parent
  ON public.consents
  FOR SELECT
  TO authenticated
  USING (
    parent_id = auth.uid()
    AND public.is_parent_of(student_id)
  );

CREATE POLICY consents_insert_parent
  ON public.consents
  FOR INSERT
  TO authenticated
  WITH CHECK (
    parent_id = auth.uid()
    AND public.is_parent_of(student_id)
  );

-- === 6) staff_teachers ===
-- Active teacher bios are public; staff manage all rows (including inactive).
CREATE POLICY staff_teachers_staff_all
  ON public.staff_teachers
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY staff_teachers_select_public
  ON public.staff_teachers
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- === 7) subjects ===
-- Public curriculum metadata is readable by everyone; staff manage all rows.
CREATE POLICY subjects_staff_all
  ON public.subjects
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY subjects_select_public
  ON public.subjects
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- === 8) sessions ===
-- STRICTLY staff-only direct access! Meet/Classroom/recording links are NEVER exposed
-- via direct table queries. Public uses public.public_sessions view; approved students
-- and parents use SECURITY DEFINER RPCs (Migration 000003).
CREATE POLICY sessions_staff_all
  ON public.sessions
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- === 9) assignments ===
-- Approved students & parents of approved children read published assignments for their division.
CREATE POLICY assignments_staff_all
  ON public.assignments
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY assignments_select_approved_student
  ON public.assignments
  FOR SELECT
  TO authenticated
  USING (
    is_published = true
    AND public.is_approved_student()
    AND division_id = public.current_student_division_id()
  );

CREATE POLICY assignments_select_parent_of_approved
  ON public.assignments
  FOR SELECT
  TO authenticated
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1
      FROM public.students s
      WHERE s.parent_id = auth.uid()
        AND s.division_id = assignments.division_id
        AND s.status = 'approved'
    )
  );

-- === 10) submissions ===
-- Students manage their own unreviewed submissions and CANNOT set score, feedback,
-- reviewed_at, reviewed_by, or status = 'reviewed', nor edit once reviewed.
CREATE POLICY submissions_staff_all
  ON public.submissions
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY submissions_select_student
  ON public.submissions
  FOR SELECT
  TO authenticated
  USING (student_id = public.current_student_id());

CREATE POLICY submissions_insert_student
  ON public.submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = public.current_student_id()
    AND public.is_approved_student()
    AND status IN ('draft', 'submitted')
    AND score IS NULL
    AND feedback IS NULL
    AND reviewed_at IS NULL
    AND reviewed_by IS NULL
    AND EXISTS (
      SELECT 1
      FROM public.assignments a
      WHERE a.id = submissions.assignment_id
        AND a.is_published = true
        AND a.division_id = public.current_student_division_id()
    )
  );

CREATE POLICY submissions_update_student
  ON public.submissions
  FOR UPDATE
  TO authenticated
  USING (
    student_id = public.current_student_id()
    AND public.is_approved_student()
    AND status <> 'reviewed'
  )
  WITH CHECK (
    student_id = public.current_student_id()
    AND public.is_approved_student()
    AND status IN ('draft', 'submitted')
    AND score IS NULL
    AND feedback IS NULL
    AND reviewed_at IS NULL
    AND reviewed_by IS NULL
    AND EXISTS (
      SELECT 1
      FROM public.assignments a
      WHERE a.id = submissions.assignment_id
        AND a.is_published = true
        AND a.division_id = public.current_student_division_id()
    )
  );

CREATE POLICY submissions_select_parent
  ON public.submissions
  FOR SELECT
  TO authenticated
  USING (public.is_parent_of(student_id));

-- === 11) attendance ===
-- Staff mark attendance; students see own rows; parents see own children's rows.
CREATE POLICY attendance_staff_all
  ON public.attendance
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY attendance_select_student
  ON public.attendance
  FOR SELECT
  TO authenticated
  USING (student_id = public.current_student_id());

CREATE POLICY attendance_select_parent
  ON public.attendance
  FOR SELECT
  TO authenticated
  USING (public.is_parent_of(student_id));

-- === 12) badges_earned ===
-- Staff manage badges; students see own rows; parents see own children's rows.
CREATE POLICY badges_earned_staff_all
  ON public.badges_earned
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY badges_earned_select_student
  ON public.badges_earned
  FOR SELECT
  TO authenticated
  USING (student_id = public.current_student_id());

CREATE POLICY badges_earned_select_parent
  ON public.badges_earned
  FOR SELECT
  TO authenticated
  USING (public.is_parent_of(student_id));

-- === 13) announcements ===
-- Authenticated students/parents see active, unexpired banners for all or their division.
CREATE POLICY announcements_staff_all
  ON public.announcements
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY announcements_select_authenticated
  ON public.announcements
  FOR SELECT
  TO authenticated
  USING (
    active = true
    AND (expires_at IS NULL OR expires_at > now())
    AND (
      division_id IS NULL
      OR division_id = public.current_student_division_id()
      OR EXISTS (
        SELECT 1
        FROM public.students s
        WHERE s.parent_id = auth.uid()
          AND s.division_id = announcements.division_id
      )
    )
  );

-- === 14) contact_messages ===
-- Public (anon & authenticated) may INSERT unread messages only; staff manage inbox.
CREATE POLICY contact_messages_staff_all
  ON public.contact_messages
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY contact_messages_insert_public
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    is_read = false
    AND read_by IS NULL
  );

-- === 15) feedback_responses ===
-- Parents/students can submit and view only their own survey responses; staff view/manage all.
CREATE POLICY feedback_responses_staff_all
  ON public.feedback_responses
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY feedback_responses_select_own
  ON public.feedback_responses
  FOR SELECT
  TO authenticated
  USING (respondent_profile_id = auth.uid());

CREATE POLICY feedback_responses_insert_own
  ON public.feedback_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (
    respondent_profile_id = auth.uid()
    AND (
      student_id IS NULL
      OR student_id = public.current_student_id()
      OR public.is_parent_of(student_id)
    )
  );

-- === 16) staff_invites ===
-- Strictly staff-only; zero access for anon, students, or parents.
CREATE POLICY staff_invites_staff_all
  ON public.staff_invites
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- === 17) settings ===
-- Public reads ONLY keys explicitly marked is_public = true; staff manage all keys.
CREATE POLICY settings_staff_all
  ON public.settings
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE POLICY settings_select_public
  ON public.settings
  FOR SELECT
  TO anon, authenticated
  USING (is_public = true);
