-- Update RLS policies for auth_users to allow public access for login
DROP POLICY IF EXISTS "Super admins can view all auth users" ON public.auth_users;

-- Create a policy that allows reading for authentication purposes
CREATE POLICY "Allow read for authentication" 
ON public.auth_users 
FOR SELECT 
USING (true);

-- Create a policy for super admins to manage users
CREATE POLICY "Super admins can manage auth users" 
ON public.auth_users 
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND role = 'super_admin'
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() AND role = 'super_admin'
  )
);