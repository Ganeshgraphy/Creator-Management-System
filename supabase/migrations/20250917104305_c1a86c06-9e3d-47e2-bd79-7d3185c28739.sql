-- Fix the SELECT policy to allow public access for now
-- The current policy might still be restrictive

DROP POLICY IF EXISTS "Authenticated users can view influencers" ON public.influencers;

-- Create a new public SELECT policy
CREATE POLICY "Allow public select for now" 
ON public.influencers 
FOR SELECT 
USING (true);

-- Let's also check what policies exist
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename = 'influencers';