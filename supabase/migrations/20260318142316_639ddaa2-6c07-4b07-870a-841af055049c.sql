
ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS message text;
