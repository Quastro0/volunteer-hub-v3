
-- Security definer function to count applicants (bypasses RLS)
CREATE OR REPLACE FUNCTION public.get_applicant_count(opp_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::integer FROM applications WHERE opportunity_id = opp_id
$$;

-- Trigger function to sync applicants count on opportunities table
CREATE OR REPLACE FUNCTION public.sync_applicant_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE opportunities SET applicants = (SELECT count(*) FROM applications WHERE opportunity_id = NEW.opportunity_id) WHERE id = NEW.opportunity_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE opportunities SET applicants = (SELECT count(*) FROM applications WHERE opportunity_id = OLD.opportunity_id) WHERE id = OLD.opportunity_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Create trigger on applications table
DROP TRIGGER IF EXISTS trg_sync_applicant_count ON applications;
CREATE TRIGGER trg_sync_applicant_count
AFTER INSERT OR DELETE ON applications
FOR EACH ROW
EXECUTE FUNCTION public.sync_applicant_count();

-- Sync existing counts
UPDATE opportunities o SET applicants = (SELECT count(*) FROM applications a WHERE a.opportunity_id = o.id);
