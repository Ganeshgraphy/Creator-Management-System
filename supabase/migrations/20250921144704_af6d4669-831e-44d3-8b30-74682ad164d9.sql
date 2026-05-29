-- SECURITY FIX: Remove dangerous public access to auth_users table
-- This table contains sensitive admin credentials and should not be publicly readable

-- Drop the dangerous public read policy
DROP POLICY IF EXISTS "Allow read for authentication" ON public.auth_users;

-- Drop the auth_users table entirely since we'll use Supabase Auth instead
DROP TABLE IF EXISTS public.auth_users;

-- Ensure the profiles table has proper RLS policies for authentication
-- Update the super admin policy to work with Supabase Auth
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create new secure policies for profiles table
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create a policy for super admins to view all profiles
CREATE POLICY "Super admins can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (public.get_current_user_role() = 'super_admin');

-- Secure the influencers table - remove dangerous public access
DROP POLICY IF EXISTS "Temporary public access for influencers view" ON public.influencers;
DROP POLICY IF EXISTS "Temporary public access for influencers insert" ON public.influencers;
DROP POLICY IF EXISTS "Temporary public access for influencers update" ON public.influencers;
DROP POLICY IF EXISTS "Temporary public access for influencers delete" ON public.influencers;

-- Create secure policies for influencers table
CREATE POLICY "Authenticated users can view influencers" 
ON public.influencers 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert influencers" 
ON public.influencers 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update influencers" 
ON public.influencers 
FOR UPDATE 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Super admins can delete influencers" 
ON public.influencers 
FOR DELETE 
USING (public.get_current_user_role() = 'super_admin');

-- Insert a test super admin user for migration
-- This will be used to create the initial super admin profile
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'aj@affix.co.in',
  crypt('123#Affix', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Super Admin"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (email) DO NOTHING;