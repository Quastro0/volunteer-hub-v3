
-- Add verification columns to users table
ALTER TABLE public.users 
  ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'not_verified',
  ADD COLUMN IF NOT EXISTS id_type text,
  ADD COLUMN IF NOT EXISTS id_document_url text;

-- Create verification-docs storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-docs', 'verification-docs', false)
ON CONFLICT (id) DO NOTHING;

-- RLS: users can upload their own verification docs
CREATE POLICY "users can upload own verification docs"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);

-- RLS: users can read their own verification docs
CREATE POLICY "users can read own verification docs"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
