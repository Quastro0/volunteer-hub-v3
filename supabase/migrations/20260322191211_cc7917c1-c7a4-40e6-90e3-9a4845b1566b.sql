CREATE OR REPLACE FUNCTION public.admin_get_stats()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  result json;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  
  SELECT json_build_object(
    'total_opportunities', (SELECT count(*) FROM opportunities),
    'active_opportunities', (SELECT count(*) FROM opportunities WHERE status = 'active' AND (date IS NULL OR date >= CURRENT_DATE)),
    'closed_opportunities', (SELECT count(*) FROM opportunities WHERE status = 'closed' OR (date IS NOT NULL AND date < CURRENT_DATE)),
    'total_applications', (SELECT count(*) FROM applications),
    'pending_verifications', (SELECT count(*) FROM users WHERE verification_status = 'pending'),
    'verified_orgs', (SELECT count(*) FROM users WHERE is_verified = true),
    'total_volunteers', (SELECT count(*) FROM users WHERE role = 'volunteer'),
    'total_organizations', (SELECT count(*) FROM users WHERE role = 'organization')
  ) INTO result;
  
  RETURN result;
END;
$function$;