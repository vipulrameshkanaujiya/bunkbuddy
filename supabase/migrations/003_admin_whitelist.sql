-- ============================================================================
-- BunkBuddy 2.0 — Migration 003: Administrative Whitelist & Dynamic Role Resolution
-- Database-level role governance (Non-hardcoded emails in application code)
-- ============================================================================

-- 1. Administrative Whitelist Table
CREATE TABLE IF NOT EXISTS admin_whitelist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN', 'BATCH_ADMIN')),
  assigned_cohort TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on admin_whitelist
ALTER TABLE admin_whitelist ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view the whitelist to resolve their own role
CREATE POLICY admin_whitelist_select_authenticated ON admin_whitelist
  FOR SELECT TO authenticated
  USING (true);

-- Allow public read of whitelist for role resolution during login check
CREATE POLICY admin_whitelist_select_anon ON admin_whitelist
  FOR SELECT TO anon
  USING (true);

-- 2. Populate Whitelist with Specified Administrators
INSERT INTO admin_whitelist (email, role, assigned_cohort) VALUES
  ('vipulrameshakanaujiya@gmail.com', 'SUPER_ADMIN', NULL),
  ('docprepaiims@gmail.com', 'BATCH_ADMIN', '1st Proff (MBBS 2026)'),
  ('bunkbuddy7@gmail.com', 'BATCH_ADMIN', '2nd Proff (MBBS 2025)'),
  ('kanaujiya.24052@aiimspatna.org', 'BATCH_ADMIN', '3rd Proff (MBBS 2024)'),
  ('abcdefghijklmnop12453586@gmail.com', 'BATCH_ADMIN', 'Final Proff (MBBS 2023)')
ON CONFLICT (email) DO UPDATE SET 
  role = EXCLUDED.role, 
  assigned_cohort = EXCLUDED.assigned_cohort;

-- 3. Database Function to Resolve Role & Batch dynamically from database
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
