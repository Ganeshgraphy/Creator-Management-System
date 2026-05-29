-- Add super_admin to the app_role enum
ALTER TYPE app_role ADD VALUE 'super_admin';

-- Create auth_users table for custom authentication
CREATE TABLE IF NOT EXISTS public.auth_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.auth_users ENABLE ROW LEVEL SECURITY;

-- Create policies for auth_users
CREATE POLICY "Super admins can view all auth users" 
ON public.auth_users 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND role = 'super_admin'
  )
);

CREATE POLICY "Super admins can update auth users" 
ON public.auth_users 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND role = 'super_admin'
  )
);

-- Insert the super admin user
INSERT INTO public.auth_users (email, password_hash, role) 
VALUES ('aj@affix.co.in', '$2b$10$rGYw8QjHY8K9XQlYp4Zx4.ZlHYqGQw2xGYw8QjHY8K9XQlYp4Zx4.', 'super_admin');

-- Add trigger for updated_at
CREATE TRIGGER update_auth_users_updated_at
BEFORE UPDATE ON public.auth_users
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update profiles table to include additional fields for super admin
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS email TEXT;

-- Insert super admin profile
INSERT INTO public.profiles (user_id, full_name, email, phone, role, company)
VALUES (
  (SELECT id FROM public.auth_users WHERE email = 'aj@affix.co.in'),
  'Ajay Kumar Kolli',
  'aj@affix.co.in', 
  '9989769401',
  'super_admin',
  'Affix'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  company = EXCLUDED.company;