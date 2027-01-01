-- =============================================================================
-- Migration 000004: Auth User Profile Trigger (Hardened Default Role)
-- Ingenium Science Academy (TASKS.md J5, agents.md §4 Kids' privacy & security)
-- =============================================================================

-- Automatically provisions a public.profiles row when a new auth.users account
-- is created (e.g. parent email/password signup), while enforcing:
--   1. Server-side student creation and staff-invite acceptance can pass
--      raw_user_meta_data->>'skip_profile_trigger' = 'true' to manage profile
--      rows explicitly via service role.
--   2. Role is ALWAYS hard-coded to 'parent'. Client-supplied metadata such as
--      raw_user_meta_data->>'role' is intentionally ignored so no user can ever
--      self-escalate to 'staff'.
--   3. Idempotent via ON CONFLICT (id) DO NOTHING.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name text;
  v_phone text;
BEGIN
  -- Allow server-side admin flows (student creation, staff invite acceptance)
  -- to opt out and insert/upsert the profile explicitly.
  IF COALESCE(NEW.raw_user_meta_data ->> 'skip_profile_trigger', 'false') = 'true' THEN
    RETURN NEW;
  END IF;

  v_full_name := COALESCE(
    NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(BTRIM(split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'Ingenium Parent'
  );

  v_phone := NULLIF(
    BTRIM(COALESCE(NEW.raw_user_meta_data ->> 'phone', NEW.phone, '')),
    ''
  );

  -- SECURITY INVARIANT: Never read role from raw_user_meta_data.
  -- Always hard-code 'parent'; staff accounts are promoted manually (first
  -- founder) or via verified staff_invites tokens on the server.
  INSERT INTO public.profiles (id, role, full_name, email, phone)
  VALUES (
    NEW.id,
    'parent'::public.user_role,
    v_full_name,
    COALESCE(NEW.email, ''),
    v_phone
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Trigger functions do not need PUBLIC/anon/authenticated EXECUTE privileges.
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC;

-- Attach trigger idempotently to auth.users.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();
