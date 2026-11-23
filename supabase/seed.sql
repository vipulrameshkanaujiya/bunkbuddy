-- ============================================================================
-- BunkBuddy 2.0 — Phase 0 Foundation Seed
-- Institution: AIIMS Patna
-- Cohorts: 1st Prof (MBBS 2026), 2nd Prof (MBBS 2025), 
--          3rd Prof (MBBS 2024), Final Prof (MBBS 2023)
-- ============================================================================

-- 1. Institutional Anchor
INSERT INTO institutions (slug, name, city, state)
VALUES ('aiims-patna', 'All India Institute of Medical Sciences, Patna', 'Patna', 'Bihar')
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;

-- 2. Four MBBS Batches (AIIMS Patna Cohorts)
DO $$
DECLARE
  inst_id uuid;
BEGIN
  SELECT id INTO inst_id FROM institutions WHERE slug = 'aiims-patna';

  -- 1st Prof (MBBS 2026)
  INSERT INTO batches (institution_id, label, admission_year, current_phase, term_start_date, term_end_date, is_active)
  VALUES (inst_id, '1st Proff (MBBS 2026)', 2026, 1, '2026-08-01', '2027-07-31', true)
  ON CONFLICT (institution_id, label) DO NOTHING;

  -- 2nd Prof (MBBS 2025)
  INSERT INTO batches (institution_id, label, admission_year, current_phase, term_start_date, term_end_date, is_active)
  VALUES (inst_id, '2nd Proff (MBBS 2025)', 2025, 2, '2026-08-01', '2027-07-31', true)
  ON CONFLICT (institution_id, label) DO NOTHING;

  -- 3rd Prof (MBBS 2024)
  INSERT INTO batches (institution_id, label, admission_year, current_phase, term_start_date, term_end_date, is_active)
  VALUES (inst_id, '3rd Proff (MBBS 2024)', 2024, 3, '2026-08-01', '2027-07-31', true)
  ON CONFLICT (institution_id, label) DO NOTHING;

  -- Final Prof (MBBS 2023)
  INSERT INTO batches (institution_id, label, admission_year, current_phase, term_start_date, term_end_date, is_active)
  VALUES (inst_id, 'Final Proff (MBBS 2023)', 2023, 4, '2026-08-01', '2027-07-31', true)
  ON CONFLICT (institution_id, label) DO NOTHING;
END $$;

-- 3. Practical Groups Allocation
-- Standard AIIMS Patna Roll Split: Group A (Roll 1-62), Group B (Roll 63-125)
DO $$
DECLARE
  b_2024 uuid;
  b_2025 uuid;
  b_2026 uuid;
BEGIN
  SELECT id INTO b_2026 FROM batches WHERE label = '1st Proff (MBBS 2026)';
  SELECT id INTO b_2025 FROM batches WHERE label = '2nd Proff (MBBS 2025)';
  SELECT id INTO b_2024 FROM batches WHERE label = '3rd Proff (MBBS 2024)';

  IF b_2026 IS NOT NULL THEN
    INSERT INTO practical_groups (batch_id, name, roll_from, roll_to)
    VALUES 
      (b_2026, 'Group A', 26001, 26062),
      (b_2026, 'Group B', 26063, 26125)
    ON CONFLICT (batch_id, name) DO NOTHING;
  END IF;

  IF b_2024 IS NOT NULL THEN
    INSERT INTO practical_groups (batch_id, name, roll_from, roll_to)
    VALUES 
      (b_2024, 'Group A', 24001, 24062),
      (b_2024, 'Group B', 24063, 24125)
    ON CONFLICT (batch_id, name) DO NOTHING;
  END IF;
END $$;

-- 4. Administrative Whitelist (Role & Batch Permissions Seed)
INSERT INTO admin_whitelist (email, role, assigned_cohort) VALUES
  ('vipulrameshakanaujiya@gmail.com', 'SUPER_ADMIN', NULL),
  ('docprepaiims@gmail.com', 'BATCH_ADMIN', '1st Proff (MBBS 2026)'),
  ('bunkbuddy7@gmail.com', 'BATCH_ADMIN', '2nd Proff (MBBS 2025)'),
  ('kanaujiya.24052@aiimspatna.org', 'BATCH_ADMIN', '3rd Proff (MBBS 2024)'),
  ('abcdefghijklmnop12453586@gmail.com', 'BATCH_ADMIN', 'Final Proff (MBBS 2023)')
ON CONFLICT (email) DO UPDATE SET 
  role = EXCLUDED.role, 
  assigned_cohort = EXCLUDED.assigned_cohort;
