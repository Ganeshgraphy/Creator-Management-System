-- SECURITY FIX: Remove dangerous public access to auth_users table
-- This table contains sensitive admin credentials and should not be publicly readable

-- Drop the dangerous public read policy
DROP POLICY IF EXISTS "Allow read for authentication" ON public.auth_users;

-- Drop the auth_users table entirely since we'll use Supabase Auth instead
DROP TABLE IF EXISTS public.auth_users;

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

-- Create a policy for super admins to view all profiles
CREATE POLICY "Super admins can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (public.get_current_user_role() = 'super_admin');