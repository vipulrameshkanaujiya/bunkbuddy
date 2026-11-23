-- ============================================================================
-- BunkBuddy 2.0 — Migration 002: Attendance, Schedules, Disputes, Audits & RLS
-- Compliant with: NMC 5-Year Retention, DPDP Act 2023, Postgres 16
-- ============================================================================

-- 1. Attendance Records Table
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_code TEXT NOT NULL,
  theory_attended INT NOT NULL DEFAULT 0,
  theory_total INT NOT NULL DEFAULT 0,
  practical_attended INT NOT NULL DEFAULT 0,
  practical_total INT NOT NULL DEFAULT 0,
  last_verified_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, subject_code),
  CHECK (theory_attended >= 0 AND theory_attended <= theory_total),
  CHECK (practical_attended >= 0 AND practical_attended <= practical_total)
);

-- 2. Master Routine & Timetables
CREATE TABLE IF NOT EXISTS schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  subject_code TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  topic TEXT NOT NULL,
  class_type TEXT NOT NULL CHECK (class_type IN ('Lecture', 'SDL', 'Integration', 'Tutorial', 'Practical', 'Clinical Posting', 'Seminar')),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room TEXT,
  faculty TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (start_time < end_time)
);

-- 3. Batch Exchange Requests (Year-Back Governance)
CREATE TABLE IF NOT EXISTS batch_exchange_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  from_batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE RESTRICT,
  to_batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE RESTRICT,
  posting_group TEXT,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Student Attendance Disputes
CREATE TABLE IF NOT EXISTS disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_code TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESOLVED', 'REJECTED')),
  resolution_notes TEXT,
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Immutable Administrative Audit Logs (NMC 5-Year Requirement)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  old_value JSONB,
  new_value JSONB,
  reason TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Enable Row-Level Security (RLS) on all tables
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE batch_exchange_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies: Students can access only their own records
CREATE POLICY student_attendance_select ON attendance_records
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY student_disputes_manage ON disputes
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY student_batch_exchange_manage ON batch_exchange_requests
  FOR SELECT USING (auth.uid() = student_id);

-- Schedules are viewable by any enrolled student in that batch
CREATE POLICY schedule_batch_view ON schedules
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.batch_id = schedules.batch_id
    )
  );

-- Batch Admins can view and update records for their cohort
CREATE POLICY batch_admin_attendance_manage ON attendance_records
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users admin_u
      JOIN users target_u ON target_u.id = attendance_records.user_id
      WHERE admin_u.id = auth.uid()
        AND admin_u.role IN ('BATCH_ADMIN', 'SUPER_ADMIN')
        AND admin_u.batch_id = target_u.batch_id
    )
  );

-- Audit logs are strictly append-only for admins and readable by super_admin
CREATE POLICY admin_audit_insert ON admin_audit_logs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role IN ('BATCH_ADMIN', 'SUPER_ADMIN')
    )
  );

CREATE POLICY admin_audit_select ON admin_audit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );
