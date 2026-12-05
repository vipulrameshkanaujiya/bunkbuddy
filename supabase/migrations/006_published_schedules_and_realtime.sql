CREATE TABLE IF NOT EXISTS public.published_schedules (
  cohort TEXT PRIMARY KEY,
  schedule_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.published_schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS published_schedules_select_all ON public.published_schedules;
CREATE POLICY published_schedules_select_all ON public.published_schedules
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS published_schedules_admin_manage ON public.published_schedules;
CREATE POLICY published_schedules_admin_manage ON public.published_schedules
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

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'published_attendance'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.published_attendance;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'published_schedules'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.published_schedules;
  END IF;
END $$;
