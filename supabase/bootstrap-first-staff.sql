-- =============================================================================
-- Ingenium Science Academy — First Staff Account Bootstrap (MANUAL, OWNER-ONLY)
-- =============================================================================
-- IMPORTANT:
--   * This script is NOT auto-seeded and NOT a migration.
--   * Run it ONCE manually in the Supabase Dashboard SQL Editor (or via psql as
--     a database superuser) to promote the VERY FIRST founding staff account.
--   * NEVER commit real email addresses, tokens, or secrets into this file.
--
-- How staff onboarding works (PLAN.md §2 #28 & TASKS.md J5):
--   1. The FIRST founder signs up normally via /signup with email + password
--      (or creates their user in Supabase Dashboard -> Authentication -> Users).
--      The auth trigger automatically creates their public.profiles row with
--      role = 'parent' (anti-escalation default).
--   2. The owner runs this script ONCE in Supabase SQL Editor, replacing
--      'founder@example.invalid' below with that founder's verified email, to
--      promote their profile to role = 'staff'.
--   3. The OTHER 3 high school team members MUST NOT use this script — once
--      the first founder logs into /staff, they invite the other 3 teammates
--      via the invite-only staff_invites flow (/staff -> Invite Staff ->
--      /auth/invite?token=...), which creates their accounts with role = 'staff'
--      using single-use SHA-256 hashed invite tokens.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  -- Replace ONLY in the Supabase SQL Editor before running (never commit real emails).
  v_first_staff_email CONSTANT text := 'founder@example.invalid';
  v_promoted_id uuid;
  v_promoted_name text;
BEGIN
  IF lower(v_first_staff_email) = 'founder@example.invalid' THEN
    RAISE EXCEPTION
      'Replace founder@example.invalid with the first founder''s verified email in the SQL Editor before running.';
  END IF;

  -- Ensure a matching auth.users + public.profiles row exists first.
  UPDATE public.profiles
  SET role = 'staff'::public.user_role
  WHERE lower(email) = lower(v_first_staff_email)
  RETURNING id, full_name
  INTO v_promoted_id, v_promoted_name;

  IF v_promoted_id IS NULL THEN
    RAISE EXCEPTION
      'No public.profiles row found for email %. Have the founder sign up via /signup first.',
      v_first_staff_email;
  END IF;

  RAISE NOTICE
    'Promoted first staff member: id=%, name=%, role=staff',
    v_promoted_id,
    v_promoted_name;
END;
$$;

-- Verify the promoted staff profile before committing.
SELECT id, role, full_name, email, updated_at
FROM public.profiles
WHERE role = 'staff'
ORDER BY created_at ASC;

COMMIT;

-- -----------------------------------------------------------------------------
-- Optional next step (after verifying the profile above):
-- Link the promoted founder to their public-facing staff_teachers bio card if
-- desired (replace both placeholders in the SQL Editor only):
--
--   UPDATE public.staff_teachers
--   SET profile_id = '<promoted-profile-uuid>'::uuid
--   WHERE camp_year = 2027
--     AND name = '<Teacher Display Name>';
-- -----------------------------------------------------------------------------
