DROP POLICY IF EXISTS "Anyone can view shared jobs" ON public.shared_jobs;
DROP POLICY IF EXISTS "Anyone can share a job" ON public.shared_jobs;
REVOKE SELECT, INSERT ON public.shared_jobs FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.shared_jobs TO service_role;
DROP POLICY IF EXISTS "Anyone can upload job photos" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view job photos" ON storage.objects;