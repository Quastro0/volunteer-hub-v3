ALTER TABLE public.users ADD COLUMN IF NOT EXISTS selfie_url text;

CREATE OR REPLACE FUNCTION public.admin_get_pending_verifications()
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
  
  SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
  FROM (
    SELECT id, name, email, avatar_url, website, whatsapp, location, bio,
           id_type, id_document_url, selfie_url, verification_status, is_verified, created_at
    FROM users
    WHERE verification_status = 'pending'
    ORDER BY created_at DESC
  ) t INTO result;
  
  RETURN result;
END;
$function$;