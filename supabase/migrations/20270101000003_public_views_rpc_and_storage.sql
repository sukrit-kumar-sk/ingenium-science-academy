-- =============================================================================
-- Migration 000003: Safe Public Views, Approved-Only RPCs & Storage Buckets
-- Ingenium Science Academy (agents.md §4 Kids' privacy & security — non-negotiable)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Safe Public Views (Owner-Privileged Column Projections)
-- -----------------------------------------------------------------------------
-- Why default view ownership (security_invoker = false) is intentional here:
-- Direct SELECT on public.sessions and public.divisions is intentionally blocked
-- for anon so Meet/Classroom/recording links and Classroom codes can NEVER leak.
-- These read-only views project ONLY explicitly safe public columns.

-- Public session schedule — STRICTLY excludes meet_link, classroom_link, recording_link
CREATE OR REPLACE VIEW public.public_sessions AS
SELECT
  s.id,
  s.camp_year,
  s.subject_id,
  s.division_id,
  s.starts_at,
  s.ends_at,
  s.agenda
FROM public.sessions s;

REVOKE ALL ON public.public_sessions FROM PUBLIC;
GRANT SELECT ON public.public_sessions TO anon, authenticated;

-- Public division cards with live seat counts — STRICTLY excludes classroom_link, classroom_code
CREATE OR REPLACE VIEW public.public_divisions AS
SELECT
  d.id,
  d.camp_year,
  d.slug,
  d.name,
  d.recommended_grades,
  d.capacity,
  d.sort_order,
  public.division_seats_left(d.id) AS seats_left
FROM public.divisions d;

REVOKE ALL ON public.public_divisions FROM PUBLIC;
GRANT SELECT ON public.public_divisions TO anon, authenticated;

-- Public teacher bios — active teachers only, STRICTLY excludes profile_id
CREATE OR REPLACE VIEW public.public_teachers AS
SELECT
  t.id,
  t.camp_year,
  t.name,
  t.role_title,
  t.bio,
  t.fun_fact,
  t.photo_url,
  t.sort_order
FROM public.staff_teachers t
WHERE t.is_active = true;

REVOKE ALL ON public.public_teachers FROM PUBLIC;
GRANT SELECT ON public.public_teachers TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Secure RPCs for Protected Class & Recording Links
-- -----------------------------------------------------------------------------

-- Returns live Meet/Classroom/recording links + division Classroom code/link ONLY for
-- a logged-in student whose registration status is strictly 'approved'. Returns 0 rows otherwise.
CREATE OR REPLACE FUNCTION public.get_approved_student_sessions()
RETURNS TABLE (
  id integer,
  camp_year integer,
  subject_id integer,
  division_id integer,
  starts_at timestamptz,
  ends_at timestamptz,
  agenda text,
  meet_link text,
  classroom_link text,
  recording_link text,
  division_classroom_link text,
  division_classroom_code text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    se.id,
    se.camp_year,
    se.subject_id,
    se.division_id,
    se.starts_at,
    se.ends_at,
    se.agenda,
    se.meet_link,
    se.classroom_link,
    se.recording_link,
    d.classroom_link AS division_classroom_link,
    d.classroom_code AS division_classroom_code
  FROM public.students st
  INNER JOIN public.divisions d
    ON d.id = st.division_id
  INNER JOIN public.sessions se
    ON se.division_id = st.division_id
    AND se.camp_year = st.camp_year
  WHERE st.auth_user_id = auth.uid()
    AND st.status = 'approved'
  ORDER BY se.starts_at ASC;
$$;

REVOKE ALL ON FUNCTION public.get_approved_student_sessions() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_approved_student_sessions() TO authenticated;

-- Returns division Classroom code/link and session recording links ONLY when the
-- caller is the parent of p_student_id AND that child's status is 'approved'.
CREATE OR REPLACE FUNCTION public.get_parent_approved_child_links(p_student_id uuid)
RETURNS TABLE (
  session_id integer,
  camp_year integer,
  subject_id integer,
  division_id integer,
  division_name text,
  starts_at timestamptz,
  ends_at timestamptz,
  recording_link text,
  division_classroom_link text,
  division_classroom_code text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    se.id AS session_id,
    se.camp_year,
    se.subject_id,
    se.division_id,
    d.name AS division_name,
    se.starts_at,
    se.ends_at,
    se.recording_link,
    d.classroom_link AS division_classroom_link,
    d.classroom_code AS division_classroom_code
  FROM public.students st
  INNER JOIN public.divisions d
    ON d.id = st.division_id
  INNER JOIN public.sessions se
    ON se.division_id = st.division_id
    AND se.camp_year = st.camp_year
  WHERE st.id = p_student_id
    AND st.parent_id = auth.uid()
    AND st.status = 'approved'
  ORDER BY se.starts_at ASC;
$$;

REVOKE ALL ON FUNCTION public.get_parent_approved_child_links(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_parent_approved_child_links(uuid) TO authenticated;

-- -----------------------------------------------------------------------------
-- 3. Storage Buckets & Object-Level RLS Policies
-- -----------------------------------------------------------------------------

-- Private homework bucket (10 MB limit, images + PDF, accessed via signed URLs)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'homework-uploads',
  'homework-uploads',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public teacher photos bucket (5 MB limit, images only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'teacher-photos',
  'teacher-photos',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public subject images bucket (5 MB limit, images only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'subject-images',
  'subject-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- === homework-uploads policies (path: <student_id>/<assignment_id>/<filename>) ===
DROP POLICY IF EXISTS homework_uploads_staff_all ON storage.objects;
CREATE POLICY homework_uploads_staff_all
  ON storage.objects
  FOR ALL
  TO authenticated
  USING (
    bucket_id = 'homework-uploads'
    AND public.is_staff()
  )
  WITH CHECK (
    bucket_id = 'homework-uploads'
    AND public.is_staff()
  );

DROP POLICY IF EXISTS homework_uploads_student_select ON storage.objects;
CREATE POLICY homework_uploads_student_select
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'homework-uploads'
    AND public.is_approved_student()
    AND (storage.foldername(name))[1] = public.current_student_id()::text
  );

DROP POLICY IF EXISTS homework_uploads_student_insert ON storage.objects;
CREATE POLICY homework_uploads_student_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'homework-uploads'
    AND public.is_approved_student()
    AND (storage.foldername(name))[1] = public.current_student_id()::text
  );

DROP POLICY IF EXISTS homework_uploads_student_update ON storage.objects;
CREATE POLICY homework_uploads_student_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'homework-uploads'
    AND public.is_approved_student()
    AND (storage.foldername(name))[1] = public.current_student_id()::text
  )
  WITH CHECK (
    bucket_id = 'homework-uploads'
    AND public.is_approved_student()
    AND (storage.foldername(name))[1] = public.current_student_id()::text
  );

DROP POLICY IF EXISTS homework_uploads_student_delete ON storage.objects;
CREATE POLICY homework_uploads_student_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'homework-uploads'
    AND public.is_approved_student()
    AND (storage.foldername(name))[1] = public.current_student_id()::text
  );

DROP POLICY IF EXISTS homework_uploads_parent_select ON storage.objects;
CREATE POLICY homework_uploads_parent_select
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'homework-uploads'
    AND EXISTS (
      SELECT 1
      FROM public.students s
      WHERE s.parent_id = auth.uid()
        AND s.id::text = (storage.foldername(name))[1]
    )
  );

-- === teacher-photos policies (public read, staff write/update/delete) ===
DROP POLICY IF EXISTS teacher_photos_public_select ON storage.objects;
CREATE POLICY teacher_photos_public_select
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'teacher-photos');

DROP POLICY IF EXISTS teacher_photos_staff_insert ON storage.objects;
CREATE POLICY teacher_photos_staff_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'teacher-photos'
    AND public.is_staff()
  );

DROP POLICY IF EXISTS teacher_photos_staff_update ON storage.objects;
CREATE POLICY teacher_photos_staff_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'teacher-photos'
    AND public.is_staff()
  )
  WITH CHECK (
    bucket_id = 'teacher-photos'
    AND public.is_staff()
  );

DROP POLICY IF EXISTS teacher_photos_staff_delete ON storage.objects;
CREATE POLICY teacher_photos_staff_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'teacher-photos'
    AND public.is_staff()
  );

-- === subject-images policies (public read, staff write/update/delete) ===
DROP POLICY IF EXISTS subject_images_public_select ON storage.objects;
CREATE POLICY subject_images_public_select
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'subject-images');

DROP POLICY IF EXISTS subject_images_staff_insert ON storage.objects;
CREATE POLICY subject_images_staff_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'subject-images'
    AND public.is_staff()
  );

DROP POLICY IF EXISTS subject_images_staff_update ON storage.objects;
CREATE POLICY subject_images_staff_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'subject-images'
    AND public.is_staff()
  )
  WITH CHECK (
    bucket_id = 'subject-images'
    AND public.is_staff()
  );

DROP POLICY IF EXISTS subject_images_staff_delete ON storage.objects;
CREATE POLICY subject_images_staff_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'subject-images'
    AND public.is_staff()
  );
