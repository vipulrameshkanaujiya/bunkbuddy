CREATE TABLE IF NOT EXISTS public.published_groups (
  cohort TEXT PRIMARY KEY,
  groups_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.published_groups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS published_groups_select_all ON public.published_groups;
CREATE POLICY published_groups_select_all ON public.published_groups
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS published_groups_admin_manage ON public.published_groups;
CREATE POLICY published_groups_admin_manage ON public.published_groups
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
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'published_groups'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.published_groups;
  END IF;
END $$;
