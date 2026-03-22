
-- Allow anyone (including anon) to read public profile fields from users table
CREATE POLICY "anyone can read public profiles"
ON public.users
FOR SELECT
TO anon, authenticated
USING (true);
