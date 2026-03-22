
-- Create enum for roles
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS: admins can read all roles
CREATE POLICY "admins can read all roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- RLS: users can read own roles
CREATE POLICY "users can read own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Admin function to approve/reject verification
CREATE OR REPLACE FUNCTION public.admin_update_verification(
  _target_user_id uuid,
  _status text,
  _is_verified boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  
  UPDATE public.users
  SET verification_status = _status,
      is_verified = _is_verified
  WHERE id = _target_user_id;
END;
$$;

-- Admin function to get summary stats
CREATE OR REPLACE FUNCTION public.admin_get_stats()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  
  SELECT json_build_object(
    'total_opportunities', (SELECT count(*) FROM opportunities),
    'active_opportunities', (SELECT count(*) FROM opportunities WHERE status = 'active'),
    'closed_opportunities', (SELECT count(*) FROM opportunities WHERE status = 'closed'),
    'total_applications', (SELECT count(*) FROM applications),
    'pending_verifications', (SELECT count(*) FROM users WHERE verification_status = 'pending'),
    'verified_orgs', (SELECT count(*) FROM users WHERE is_verified = true),
    'total_volunteers', (SELECT count(*) FROM users WHERE role = 'volunteer'),
    'total_organizations', (SELECT count(*) FROM users WHERE role = 'organization')
  ) INTO result;
  
  RETURN result;
END;
$$;

-- Admin function to get pending verifications with details
CREATE OR REPLACE FUNCTION public.admin_get_pending_verifications()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  
  SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
  FROM (
    SELECT id, name, email, avatar_url, website, whatsapp, location, bio,
           id_type, id_document_url, verification_status, is_verified, created_at
    FROM users
    WHERE verification_status = 'pending'
    ORDER BY created_at DESC
  ) t INTO result;
  
  RETURN result;
END;
$$;
