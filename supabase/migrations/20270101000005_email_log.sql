-- =============================================================================
-- Migration 000005: Transactional Email Send Log (Staff-Only Audit Trail)
-- Ingenium Science Academy (TASKS.md J13, agents.md §4 Kids' privacy & security)
-- =============================================================================

-- Records outbound transactional email metadata (never passwords or full student
-- PII) so staff can verify delivery status and troubleshoot failures.
CREATE TABLE public.email_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key text NOT NULL,
  recipient_email text NOT NULL,
  subject text NOT NULL,
  status text NOT NULL CHECK (status IN ('sent', 'skipped', 'failed')),
  provider_message_id text,
  error_message text,
  sent_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_email_logs_sent_at ON public.email_logs (sent_at DESC);
CREATE INDEX idx_email_logs_template_status ON public.email_logs (template_key, status);

DROP TRIGGER IF EXISTS set_email_logs_updated_at ON public.email_logs;
CREATE TRIGGER set_email_logs_updated_at
  BEFORE UPDATE ON public.email_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Strictly staff-only access: zero anon, student, or parent visibility.
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS email_logs_staff_all ON public.email_logs;
CREATE POLICY email_logs_staff_all
  ON public.email_logs
  FOR ALL
  TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());
