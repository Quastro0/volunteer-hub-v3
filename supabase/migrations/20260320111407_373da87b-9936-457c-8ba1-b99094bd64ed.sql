
-- Allow upsert (update) on verification-docs
CREATE POLICY "users can update own verification docs"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
