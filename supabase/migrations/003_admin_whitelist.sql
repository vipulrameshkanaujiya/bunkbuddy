

CREATE TABLE IF NOT EXISTS admin_whitelist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'BATCH_ADMIN')),
  assigned_cohort TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE admin_whitelist ENABLE ROW LEVEL SECURITY;

CREATE POLICY admin_whitelist_select_authenticated ON admin_whitelist
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY admin_whitelist_select_anon ON admin_whitelist
  FOR SELECT TO anon
  USING (true);

INSERT INTO admin_whitelist (email, role, assigned_cohort) VALUES
  ('vipulrameshkanaujiya@gmail.com', 'SUPER_ADMIN', NULL),
  ('docprepaiims@gmail.com', 'BATCH_ADMIN', '1st Proff (MBBS 2026)'),
  ('bunkbuddy7@gmail.com', 'BATCH_ADMIN', '2nd Proff (MBBS 2025)'),
  ('kanaujiya.24052@aiimspatna.org', 'BATCH_ADMIN', '3rd Proff (MBBS 2024)'),
  ('abcdefghijklmnop12453586@gmail.com', 'BATCH_ADMIN', 'Final Proff (MBBS 2023)')
ON CONFLICT (email) DO UPDATE SET
  role = EXCLUDED.role,
  assigned_cohort = EXCLUDED.assigned_cohort;

CREATE OR REPLACE FUNCTION resolve_user_access(lookup_email TEXT)
RETURNS TABLE (
  role TEXT,
  assigned_cohort TEXT,
  is_whitelisted BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    w.role,
    w.assigned_cohort,
    true AS is_whitelisted
  FROM admin_whitelist w
  WHERE LOWER(w.email) = LOWER(lookup_email)
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY
    SELECT
      'STUDENT'::TEXT AS role,
      NULL::TEXT AS assigned_cohort,
      false AS is_whitelisted;
  END IF;
END;
$$;
