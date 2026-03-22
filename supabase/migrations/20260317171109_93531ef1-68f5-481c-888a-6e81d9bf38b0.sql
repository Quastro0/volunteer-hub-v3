
-- Clean up orphan data
DELETE FROM applications;
DELETE FROM opportunities;
DELETE FROM users;

-- Fix organization_id default
ALTER TABLE opportunities ALTER COLUMN organization_id DROP DEFAULT;

-- Add foreign keys
ALTER TABLE users ADD CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE opportunities ADD CONSTRAINT opportunities_org_fkey FOREIGN KEY (organization_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE applications ADD CONSTRAINT applications_volunteer_fkey FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE applications ADD CONSTRAINT applications_opportunity_fkey FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE;

-- Create saved_opportunities table
CREATE TABLE public.saved_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id uuid NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(volunteer_id, opportunity_id)
);

ALTER TABLE public.saved_opportunities ENABLE ROW LEVEL SECURITY;

-- Ensure applications has RLS enabled
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- RLS: Users can update own row
CREATE POLICY "users can update own row" ON users FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- RLS: Applications
CREATE POLICY "volunteers can insert applications" ON applications FOR INSERT TO authenticated WITH CHECK (auth.uid() = volunteer_id);
CREATE POLICY "volunteers can read own applications" ON applications FOR SELECT TO authenticated USING (auth.uid() = volunteer_id);
CREATE POLICY "companies can read applications for their opps" ON applications FOR SELECT TO authenticated USING (
  opportunity_id IN (SELECT id FROM opportunities WHERE organization_id = auth.uid())
);
CREATE POLICY "companies can update application status" ON applications FOR UPDATE TO authenticated USING (
  opportunity_id IN (SELECT id FROM opportunities WHERE organization_id = auth.uid())
) WITH CHECK (
  opportunity_id IN (SELECT id FROM opportunities WHERE organization_id = auth.uid())
);

-- RLS: Opportunities insert/update/delete for companies
CREATE POLICY "companies can insert opportunities" ON opportunities FOR INSERT TO authenticated WITH CHECK (auth.uid() = organization_id);
CREATE POLICY "companies can update own opportunities" ON opportunities FOR UPDATE TO authenticated USING (auth.uid() = organization_id) WITH CHECK (auth.uid() = organization_id);
CREATE POLICY "companies can delete own opportunities" ON opportunities FOR DELETE TO authenticated USING (auth.uid() = organization_id);

-- RLS: Saved opportunities
CREATE POLICY "volunteers can insert saved" ON saved_opportunities FOR INSERT TO authenticated WITH CHECK (auth.uid() = volunteer_id);
CREATE POLICY "volunteers can read own saved" ON saved_opportunities FOR SELECT TO authenticated USING (auth.uid() = volunteer_id);
CREATE POLICY "volunteers can delete own saved" ON saved_opportunities FOR DELETE TO authenticated USING (auth.uid() = volunteer_id);
