-- =============================================================================
-- Ingenium Science Academy — Row Level Security Verification Suite (J4)
-- =============================================================================
-- Run against a migrated Supabase/Postgres instance:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_tests.sql
--
-- Wrapped in BEGIN ... ROLLBACK so zero test records persist after execution.
-- Every test assertion raises an exception if any privacy or security invariant fails.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Fixture Setup (runs as superuser / migration owner before switching roles)
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_staff_uid        uuid := 'aaaaaaaa-0000-4000-8000-000000000001';
  v_parent_a_uid     uuid := 'aaaaaaaa-0000-4000-8000-000000000002';
  v_parent_b_uid     uuid := 'aaaaaaaa-0000-4000-8000-000000000003';
  v_student_a_uid    uuid := 'aaaaaaaa-0000-4000-8000-000000000004';
  v_student_b_uid    uuid := 'aaaaaaaa-0000-4000-8000-000000000005';
  v_student_c_uid    uuid := 'aaaaaaaa-0000-4000-8000-000000000006';

  v_student_a_id     uuid := 'bbbbbbbb-0000-4000-8000-000000000001';
  v_student_b_id     uuid := 'bbbbbbbb-0000-4000-8000-000000000002';
  v_student_c_id     uuid := 'bbbbbbbb-0000-4000-8000-000000000003';

  v_div_lower_id     integer;
  v_div_upper_id     integer;
  v_subject_1_id     integer;
  v_session_lower_id integer;
  v_session_upper_id integer;
  v_assign_lower_id  integer;
  v_assign_upper_id  integer;
BEGIN
  -- Minimal auth.users fixtures (Supabase Auth schema)
  INSERT INTO auth.users (id, aud, role, email)
  VALUES
    (v_staff_uid,     'authenticated', 'authenticated', 'rls-staff@ingenium.test'),
    (v_parent_a_uid,  'authenticated', 'authenticated', 'rls-parent-a@ingenium.test'),
    (v_parent_b_uid,  'authenticated', 'authenticated', 'rls-parent-b@ingenium.test'),
    (v_student_a_uid, 'authenticated', 'authenticated', 'student_a@students.ingenium.internal'),
    (v_student_b_uid, 'authenticated', 'authenticated', 'student_b@students.ingenium.internal'),
    (v_student_c_uid, 'authenticated', 'authenticated', 'student_c@students.ingenium.internal')
  ON CONFLICT (id) DO NOTHING;

  -- Profiles (DO UPDATE ensures fixture roles override on_auth_user_created's default 'parent')
  INSERT INTO public.profiles (id, role, full_name, email, phone)
  VALUES
    (v_staff_uid,     'staff',   'RLS Staff Tester',  'rls-staff@ingenium.test',  '555-0100'),
    (v_parent_a_uid,  'parent',  'RLS Parent A',      'rls-parent-a@ingenium.test', '555-0101'),
    (v_parent_b_uid,  'parent',  'RLS Parent B',      'rls-parent-b@ingenium.test', '555-0102'),
    (v_student_a_uid, 'student', 'RLS Student A',     'student_a@students.ingenium.internal', NULL),
    (v_student_b_uid, 'student', 'RLS Student B',     'student_b@students.ingenium.internal', NULL),
    (v_student_c_uid, 'student', 'RLS Student C',     'student_c@students.ingenium.internal', NULL)
  ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role,
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone;

  -- Divisions
  INSERT INTO public.divisions (camp_year, slug, name, recommended_grades, capacity, classroom_link, classroom_code, sort_order)
  VALUES
    (2099, 'rls-lower', 'RLS Lower', 'K-2', 25, 'https://classroom.google.com/c/secret-lower', 'SECRET-LOW', 1),
    (2099, 'rls-upper', 'RLS Upper', '3-5', 25, 'https://classroom.google.com/c/secret-upper', 'SECRET-UPP', 2)
  ON CONFLICT (camp_year, slug) DO UPDATE SET name = EXCLUDED.name;

  SELECT id INTO v_div_lower_id FROM public.divisions WHERE camp_year = 2099 AND slug = 'rls-lower';
  SELECT id INTO v_div_upper_id FROM public.divisions WHERE camp_year = 2099 AND slug = 'rls-upper';

  -- Students:
  --   Student A: Parent A, Lower, APPROVED
  --   Student B: Parent B, Upper, APPROVED
  --   Student C: Parent A, Lower, PENDING (not approved!)
  INSERT INTO public.students (
    id, camp_year, parent_id, auth_user_id, username, first_name, last_name,
    grade, birth_date, google_email, division_id, status, photo_consent
  )
  VALUES
    (v_student_a_id, 2099, v_parent_a_uid, v_student_a_uid, 'rls_student_a', 'Alice', 'Alpha', 2, DATE '2019-04-01', NULL, v_div_lower_id, 'approved', true),
    (v_student_b_id, 2099, v_parent_b_uid, v_student_b_uid, 'rls_student_b', 'Ben',   'Beta',  4, DATE '2017-06-15', 'ben@example.test', v_div_upper_id, 'approved', false),
    (v_student_c_id, 2099, v_parent_a_uid, v_student_c_uid, 'rls_student_c', 'Cara',  'Gamma', 1, DATE '2020-02-10', NULL, v_div_lower_id, 'pending',  false);

  -- Emergency contacts
  INSERT INTO public.emergency_contacts (student_id, name, phone)
  VALUES
    (v_student_a_id, 'Emergency A', '555-0201'),
    (v_student_b_id, 'Emergency B', '555-0202');

  -- Consents
  INSERT INTO public.consents (student_id, parent_id, consent_type, accepted)
  VALUES
    (v_student_a_id, v_parent_a_uid, 'parental_registration', true),
    (v_student_b_id, v_parent_b_uid, 'parental_registration', true);

  -- Subject & Sessions (with protected Meet/Classroom/recording links)
  INSERT INTO public.subjects (
    camp_year, day_number, date, week, slug, title, description,
    real_world_application, accent_color, icon_name
  )
  VALUES (
    2099, 1, DATE '2099-07-12', 1, 'rls-bio', 'RLS Biology',
    'Test biology description', 'Test application', '#34D399', 'Dna'
  )
  RETURNING id INTO v_subject_1_id;

  INSERT INTO public.sessions (
    camp_year, subject_id, division_id, starts_at, ends_at,
    agenda, meet_link, classroom_link, recording_link
  )
  VALUES (
    2099, v_subject_1_id, v_div_lower_id,
    '2099-07-12 09:30:00-04:00'::timestamptz,
    '2099-07-12 10:30:00-04:00'::timestamptz,
    'Lower agenda',
    'https://meet.google.com/secret-lower-meet',
    'https://classroom.google.com/c/secret-lower',
    'https://drive.google.com/secret-lower-rec'
  )
  RETURNING id INTO v_session_lower_id;

  INSERT INTO public.sessions (
    camp_year, subject_id, division_id, starts_at, ends_at,
    agenda, meet_link, classroom_link, recording_link
  )
  VALUES (
    2099, v_subject_1_id, v_div_upper_id,
    '2099-07-12 11:00:00-04:00'::timestamptz,
    '2099-07-12 12:00:00-04:00'::timestamptz,
    'Upper agenda',
    'https://meet.google.com/secret-upper-meet',
    'https://classroom.google.com/c/secret-upper',
    'https://drive.google.com/secret-upper-rec'
  )
  RETURNING id INTO v_session_upper_id;

  -- Published assignments
  INSERT INTO public.assignments (camp_year, subject_id, division_id, title, instructions, is_published)
  VALUES (2099, v_subject_1_id, v_div_lower_id, 'Lower HW 1', 'Complete Lower HW', true)
  RETURNING id INTO v_assign_lower_id;

  INSERT INTO public.assignments (camp_year, subject_id, division_id, title, instructions, is_published)
  VALUES (2099, v_subject_1_id, v_div_upper_id, 'Upper HW 1', 'Complete Upper HW', true)
  RETURNING id INTO v_assign_upper_id;

  -- Submissions (Student A draft, Student B reviewed)
  INSERT INTO public.submissions (assignment_id, student_id, answer, status, score, feedback, reviewed_by)
  VALUES
    (v_assign_lower_id, v_student_a_id, 'Alice answer', 'submitted', NULL, NULL, NULL),
    (v_assign_upper_id, v_student_b_id, 'Ben answer',   'reviewed',  10,   'Great job!', v_staff_uid);

  -- Attendance & Badges
  INSERT INTO public.attendance (session_id, student_id, present, marked_by)
  VALUES
    (v_session_lower_id, v_student_a_id, true, v_staff_uid),
    (v_session_upper_id, v_student_b_id, true, v_staff_uid);

  INSERT INTO public.badges_earned (student_id, subject_id, badge_key, xp_awarded)
  VALUES
    (v_student_a_id, v_subject_1_id, 'rls-bio-badge', 50),
    (v_student_b_id, v_subject_1_id, 'rls-bio-badge', 50);

  -- Staff invite & Settings (one public, one private)
  INSERT INTO public.staff_invites (email, invited_by, token_hash, expires_at)
  VALUES ('new-staff@ingenium.test', v_staff_uid, 'sha256-rls-test-token', now() + interval '7 days');

  INSERT INTO public.settings (key, value, is_public, description)
  VALUES
    ('rls_public_key',  '"public-ok"'::jsonb,  true,  'Public setting test'),
    ('rls_private_key', '"secret-val"'::jsonb, false, 'Private setting test')
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, is_public = EXCLUDED.is_public;
END $$;

-- -----------------------------------------------------------------------------
-- 2. ANON ROLE TESTS (Public visitor)
-- -----------------------------------------------------------------------------
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '{}', true);
SELECT set_config('request.jwt.claim.sub', '', true);

DO $$
DECLARE
  v_count integer;
  v_seats integer;
  v_div_lower_id integer;
BEGIN
  -- Public safe views & tables MUST work
  SELECT count(*) INTO v_count FROM public.subjects WHERE camp_year = 2099;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'ANON FAIL: expected 1 subject, got %', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.public_sessions WHERE camp_year = 2099;
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'ANON FAIL: expected 2 public_sessions, got %', v_count;
  END IF;

  SELECT id INTO v_div_lower_id FROM public.public_divisions WHERE camp_year = 2099 AND slug = 'rls-lower';
  IF v_div_lower_id IS NULL THEN
    RAISE EXCEPTION 'ANON FAIL: could not read public_divisions';
  END IF;

  -- Lower has 1 approved (A) + 1 pending (C) => 25 - 2 = 23 seats left
  SELECT public.division_seats_left(v_div_lower_id) INTO v_seats;
  IF v_seats <> 23 THEN
    RAISE EXCEPTION 'ANON FAIL: expected division_seats_left = 23, got %', v_seats;
  END IF;

  -- Public settings readable; private settings strictly hidden
  SELECT count(*) INTO v_count FROM public.settings WHERE key = 'rls_public_key';
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'ANON FAIL: expected public setting visible, got %', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.settings WHERE key = 'rls_private_key';
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'ANON FAIL: private setting leaked (% rows)', v_count;
  END IF;

  -- Protected tables MUST return 0 rows for anon
  SELECT count(*) INTO v_count FROM public.students;
  IF v_count <> 0 THEN RAISE EXCEPTION 'ANON FAIL: students leaked (% rows)', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count <> 0 THEN RAISE EXCEPTION 'ANON FAIL: profiles leaked (% rows)', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.divisions;
  IF v_count <> 0 THEN RAISE EXCEPTION 'ANON FAIL: raw divisions leaked (% rows)', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.sessions;
  IF v_count <> 0 THEN RAISE EXCEPTION 'ANON FAIL: raw sessions leaked (% rows)', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.staff_invites;
  IF v_count <> 0 THEN RAISE EXCEPTION 'ANON FAIL: staff_invites leaked (% rows)', v_count; END IF;

  -- Public contact form INSERT allowed when is_read = false, read_by IS NULL
  INSERT INTO public.contact_messages (name, email, subject, message)
  VALUES ('Curious Parent', 'curious@example.test', 'Schedule', 'What time is Lower?');

  -- Anon must NOT be able to read contact_messages back
  SELECT count(*) INTO v_count FROM public.contact_messages;
  IF v_count <> 0 THEN RAISE EXCEPTION 'ANON FAIL: contact_messages readable by anon (% rows)', v_count; END IF;

  -- Anon must NOT be able to forge is_read = true on contact_messages
  BEGIN
    INSERT INTO public.contact_messages (name, email, subject, message, is_read)
    VALUES ('Bad Actor', 'bad@example.test', 'Forge', 'Spoof', true);
    RAISE EXCEPTION 'ANON FAIL: allowed inserting contact_messages with is_read = true';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL; -- Expected RLS rejection
  END;
END $$;

-- -----------------------------------------------------------------------------
-- 3. APPROVED STUDENT A TESTS (Own data, isolation from B, anti-escalation)
-- -----------------------------------------------------------------------------
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000004', true);
SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000004","role":"authenticated"}', true);

DO $$
DECLARE
  v_count integer;
  v_meet text;
  v_student_b_id uuid := 'bbbbbbbb-0000-4000-8000-000000000002';
BEGIN
  -- Reads own student row ONLY (never Student B)
  SELECT count(*) INTO v_count FROM public.students;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'STUDENT A FAIL: expected 1 student row, got %', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.students WHERE id = v_student_b_id;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'STUDENT A FAIL: read Student B row!';
  END IF;

  -- Isolation across emergency_contacts, submissions, attendance, badges_earned
  SELECT count(*) INTO v_count FROM public.emergency_contacts;
  IF v_count <> 0 THEN RAISE EXCEPTION 'STUDENT A FAIL: read emergency_contacts (% rows)', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.submissions WHERE student_id = v_student_b_id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'STUDENT A FAIL: read Student B submissions!'; END IF;

  SELECT count(*) INTO v_count FROM public.attendance WHERE student_id = v_student_b_id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'STUDENT A FAIL: read Student B attendance!'; END IF;

  SELECT count(*) INTO v_count FROM public.badges_earned WHERE student_id = v_student_b_id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'STUDENT A FAIL: read Student B badges!'; END IF;

  -- Direct SELECT on sessions blocked; approved RPC returns ONLY Student A's Lower session with Meet link
  SELECT count(*) INTO v_count FROM public.sessions;
  IF v_count <> 0 THEN RAISE EXCEPTION 'STUDENT A FAIL: direct sessions SELECT leaked (% rows)', v_count; END IF;

  SELECT count(*), min(meet_link) INTO v_count, v_meet
  FROM public.get_approved_student_sessions()
  WHERE camp_year = 2099;
  IF v_count <> 1 OR v_meet <> 'https://meet.google.com/secret-lower-meet' THEN
    RAISE EXCEPTION 'STUDENT A FAIL: get_approved_student_sessions() returned count=%, meet=%', v_count, v_meet;
  END IF;

  -- Anti-escalation: Student A CANNOT change own profile role to staff
  BEGIN
    UPDATE public.profiles SET role = 'staff' WHERE id = auth.uid();
    RAISE EXCEPTION 'STUDENT A FAIL: self-escalated profiles.role to staff!';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL; -- Expected RLS rejection
  END;

  -- Anti-escalation: Student A CANNOT grade own submission or set status = 'reviewed'
  BEGIN
    UPDATE public.submissions
    SET score = 100, feedback = 'Self graded', status = 'reviewed'
    WHERE student_id = public.current_student_id();
    RAISE EXCEPTION 'STUDENT A FAIL: self-graded submission!';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL; -- Expected RLS rejection
  END;

  -- Student A CAN legitimately update own unreviewed answer
  UPDATE public.submissions
  SET answer = 'Updated Alice answer'
  WHERE student_id = public.current_student_id();
END $$;

-- -----------------------------------------------------------------------------
-- 4. PENDING STUDENT C TESTS (Unapproved student must NEVER see class links)
-- -----------------------------------------------------------------------------
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000006', true);
SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000006","role":"authenticated"}', true);

DO $$
DECLARE
  v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.get_approved_student_sessions();
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PENDING STUDENT C FAIL: unapproved student received % session links!', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.divisions;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PENDING STUDENT C FAIL: unapproved student read raw divisions (% rows)', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.assignments;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PENDING STUDENT C FAIL: unapproved student read assignments (% rows)', v_count;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 5. PARENT A TESTS (Own children only, cannot self-approve, consents append-only)
-- -----------------------------------------------------------------------------
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000002', true);
SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}', true);

DO $$
DECLARE
  v_count        integer;
  v_student_a_id uuid := 'bbbbbbbb-0000-4000-8000-000000000001';
  v_student_b_id uuid := 'bbbbbbbb-0000-4000-8000-000000000002';
  v_student_c_id uuid := 'bbbbbbbb-0000-4000-8000-000000000003';
BEGIN
  -- Sees ONLY own 2 children (A and C), never Parent B's child (B)
  SELECT count(*) INTO v_count FROM public.students;
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'PARENT A FAIL: expected 2 own children, got %', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.students WHERE id = v_student_b_id;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PARENT A FAIL: read Parent B''s child!';
  END IF;

  SELECT count(*) INTO v_count FROM public.emergency_contacts WHERE student_id = v_student_b_id;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PARENT A FAIL: read Parent B''s emergency contact!';
  END IF;

  -- Approved child links RPC works ONLY for approved own child (A), returns 0 for B and pending C
  SELECT count(*) INTO v_count
  FROM public.get_parent_approved_child_links(v_student_a_id)
  WHERE camp_year = 2099;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'PARENT A FAIL: expected 1 approved child link row for A, got %', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.get_parent_approved_child_links(v_student_b_id);
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PARENT A FAIL: got links for another family''s child B!';
  END IF;

  SELECT count(*) INTO v_count FROM public.get_parent_approved_child_links(v_student_c_id);
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PARENT A FAIL: got links for pending child C!';
  END IF;

  -- Anti-escalation: Parent A CANNOT self-approve pending child C
  BEGIN
    UPDATE public.students SET status = 'approved' WHERE id = v_student_c_id;
    RAISE EXCEPTION 'PARENT A FAIL: parent self-approved pending child!';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL; -- Expected RLS rejection
  END;

  -- Consents are append-only (UPDATE affects 0 rows for parent)
  UPDATE public.consents SET accepted = false WHERE student_id = v_student_a_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'PARENT A FAIL: parent mutated append-only consents (% rows)!', v_count;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 6. STAFF TESTS (Full management access + grading lock verification)
-- -----------------------------------------------------------------------------
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000001', true);
SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}', true);

DO $$
DECLARE
  v_count        integer;
  v_student_a_id uuid := 'bbbbbbbb-0000-4000-8000-000000000001';
BEGIN
  SELECT count(*) INTO v_count FROM public.students WHERE camp_year = 2099;
  IF v_count <> 3 THEN RAISE EXCEPTION 'STAFF FAIL: expected 3 students, got %', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.sessions WHERE camp_year = 2099;
  IF v_count <> 2 THEN RAISE EXCEPTION 'STAFF FAIL: expected 2 sessions, got %', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.staff_invites WHERE email = 'new-staff@ingenium.test';
  IF v_count <> 1 THEN RAISE EXCEPTION 'STAFF FAIL: expected 1 staff_invite, got %', v_count; END IF;

  SELECT count(*) INTO v_count FROM public.settings WHERE key = 'rls_private_key';
  IF v_count <> 1 THEN RAISE EXCEPTION 'STAFF FAIL: staff could not read private setting'; END IF;

  -- Staff grades Student A's submission -> status = 'reviewed'
  UPDATE public.submissions
  SET status = 'reviewed', score = 9, feedback = 'Awesome work!', reviewed_at = now(), reviewed_by = auth.uid()
  WHERE student_id = v_student_a_id;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 1 THEN RAISE EXCEPTION 'STAFF FAIL: staff could not grade submission'; END IF;
END $$;

-- Verify Student A can NO LONGER edit submission once staff marks it 'reviewed'
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000004', true);
SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-0000-4000-8000-000000000004","role":"authenticated"}', true);

DO $$
DECLARE
  v_count integer;
BEGIN
  UPDATE public.submissions
  SET answer = 'Tampered after review'
  WHERE student_id = public.current_student_id();
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'STUDENT A FAIL: modified submission after status = reviewed (% rows)!', v_count;
  END IF;
END $$;

ROLLBACK;
