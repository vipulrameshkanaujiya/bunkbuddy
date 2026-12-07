CREATE TABLE IF NOT EXISTS public.user_posting_photos (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  photo_data TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_posting_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_posting_photos_owner_all ON public.user_posting_photos;
CREATE POLICY user_posting_photos_owner_all ON public.user_posting_photos
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
