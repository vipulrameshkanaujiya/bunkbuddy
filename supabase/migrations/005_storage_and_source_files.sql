ALTER TABLE public.published_attendance
  ADD COLUMN IF NOT EXISTS source_file_url TEXT,
  ADD COLUMN IF NOT EXISTS source_file_name TEXT;

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('attendance-files', 'attendance-files', true, 20971520)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 20971520;

CREATE POLICY attendance_files_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'attendance-files');

CREATE POLICY attendance_files_admin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'attendance-files'
    AND EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  );

CREATE POLICY attendance_files_admin_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'attendance-files'
    AND EXISTS (
      SELECT 1 FROM public.admin_whitelist w
      WHERE LOWER(w.email) = LOWER(auth.jwt() ->> 'email')
    )
  );
