
-- Create storage bucket for opportunity cover images
INSERT INTO storage.buckets (id, name, public) VALUES ('opportunity-images', 'opportunity-images', true);

-- Allow authenticated users to upload images
CREATE POLICY "authenticated users can upload opportunity images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'opportunity-images');

-- Allow public read access
CREATE POLICY "public can read opportunity images"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'opportunity-images');

-- Allow users to delete their own uploads
CREATE POLICY "users can delete own opportunity images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'opportunity-images' AND (storage.foldername(name))[1] = auth.uid()::text);
