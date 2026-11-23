-- ============================================================================
-- BunkBuddy 2.0 — Migration 001: Foundation Tenancy, Identity & Governance
-- Compliant with: DPDP Act 2023, Postgres 16, Decisions D11, D16, D20, D25
-- ============================================================================

-- 1. Institutions
CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  city TEXT,
  state TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Batches (Cohorts)
CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  admission_year INT NOT NULL,
  current_phase SMALLINT NOT NULL,
  term_start_date DATE NOT NULL,
  term_end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  batch_photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (institution_id, label)
);

-- 3. Practical Groups
CREATE TABLE IF NOT EXISTS practical_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  roll_from INT NOT NULL,
  roll_to INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (batch_id, name),
  CHECK (roll_from <= roll_to)
);

-- 4. Users Profile
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE NOT NULL,
  roll_number TEXT UNIQUE,
  full_name TEXT,
  email TEXT,
  batch_id UUID REFERENCES batches(id) ON DELETE SET NULL,
  practical_group_id UUID REFERENCES practical_groups(id) ON DELETE SET NULL,
  role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'BATCH_ADMIN', 'SUPER_ADMIN')),
  is_onboarded BOOLEAN DEFAULT false,
  is_blocked BOOLEAN DEFAULT false,
  birth_year INT,
  preferences JSONB DEFAULT '{}'::jsonb,
  data_version BIGINT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (roll_number IS NULL OR roll_number ~ '^[0-9]{5}$')
);

-- 5. User Consents (DPDP Act 2023 Section 6)
CREATE TABLE IF NOT EXISTS user_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  policy_version TEXT NOT NULL,
  purpose TEXT NOT NULL,
  granted_at TIMESTAMPTZ DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  UNIQUE (user_id, policy_version, purpose)
);

-- 6. Deletion Requests (DPDP Act 2023 Section 12 Right to Erasure)
CREATE TABLE IF NOT EXISTS deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_at TIMESTAMPTZ DEFAULT now(),
  reason TEXT,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED')),
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ
);
