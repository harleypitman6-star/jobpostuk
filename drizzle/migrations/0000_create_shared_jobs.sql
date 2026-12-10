CREATE TABLE public.shared_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  note TEXT NOT NULL,
  caption TEXT NOT NULL,
  town TEXT NOT NULL DEFAULT '',
  trade TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX shared_jobs_created_at_idx ON public.shared_jobs (created_at DESC);
GRANT SELECT, INSERT ON public.shared_jobs TO anon, authenticated;
ALTER TABLE public.shared_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view shared jobs" ON public.shared_jobs FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can share a job" ON public.shared_jobs FOR INSERT TO anon, authenticated
  WITH CHECK (length(note) <= 1000 AND length(caption) <= 3000 AND length(town) <= 80 AND length(trade) <= 80);
CREATE POLICY "Anyone can upload job photos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'job-photos');