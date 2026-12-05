DROP POLICY IF EXISTS batches_select_all ON public.batches;
CREATE POLICY batches_select_all ON public.batches
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS practical_groups_select_all ON public.practical_groups;
CREATE POLICY practical_groups_select_all ON public.practical_groups
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS users_select_own ON public.users;
CREATE POLICY users_select_own ON public.users
  FOR SELECT TO authenticated
  USING (auth.uid() = auth_uid);

DROP POLICY IF EXISTS users_select_admin ON public.users;
CREATE POLICY users_select_admin ON public.users
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  );

DROP POLICY IF EXISTS users_insert_own ON public.users;
CREATE POLICY users_insert_own ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = auth_uid);

DROP POLICY IF EXISTS users_update_own ON public.users;
CREATE POLICY users_update_own ON public.users
  FOR UPDATE TO authenticated
  USING (auth.uid() = auth_uid)
  WITH CHECK (auth.uid() = auth_uid);

DROP POLICY IF EXISTS users_update_admin ON public.users;
CREATE POLICY users_update_admin ON public.users
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  );

DROP POLICY IF EXISTS user_consents_own ON public.user_consents;
CREATE POLICY user_consents_own ON public.user_consents
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = user_consents.user_id AND u.auth_uid = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = user_consents.user_id AND u.auth_uid = auth.uid()
    )
  );

DROP POLICY IF EXISTS batch_admin_attendance_manage ON public.attendance_records;
DROP POLICY IF EXISTS student_attendance_select ON public.attendance_records;
DROP POLICY IF EXISTS admin_attendance_manage ON public.attendance_records;

CREATE POLICY student_attendance_select ON public.attendance_records
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = attendance_records.user_id AND u.auth_uid = auth.uid()
    )
  );

CREATE POLICY admin_attendance_manage ON public.attendance_records
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  );

CREATE TABLE IF NOT EXISTS public.published_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  subject_code TEXT NOT NULL,
  theory_attended INT NOT NULL DEFAULT 0,
  theory_total INT NOT NULL DEFAULT 0,
  practical_attended INT NOT NULL DEFAULT 0,
  practical_total INT NOT NULL DEFAULT 0,
  posting_attended INT NOT NULL DEFAULT 0,
  posting_total INT NOT NULL DEFAULT 0,
  updated_by TEXT,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (cohort, roll_number, subject_code)
);

ALTER TABLE public.published_attendance ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS published_attendance_select_all ON public.published_attendance;
CREATE POLICY published_attendance_select_all ON public.published_attendance
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS published_attendance_admin_manage ON public.published_attendance;
CREATE POLICY published_attendance_admin_manage ON public.published_attendance
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  );
