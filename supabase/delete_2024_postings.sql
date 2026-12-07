UPDATE public.published_schedules
SET schedule_json = '{}'::jsonb,
    updated_at = now()
WHERE cohort = '2024';
