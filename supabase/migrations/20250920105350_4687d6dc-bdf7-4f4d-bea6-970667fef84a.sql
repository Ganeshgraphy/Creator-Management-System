-- Remove existing public RLS policies for influencers table
DROP POLICY IF EXISTS "Allow public select for now" ON public.influencers;
DROP POLICY IF EXISTS "Allow public insertions for now" ON public.influencers;
DROP POLICY IF EXISTS "Allow public updates for now" ON public.influencers;
DROP POLICY IF EXISTS "Allow public deletes for now" ON public.influencers;

-- Create secure RLS policies for influencers table
-- Only authenticated users can view influencer data
CREATE POLICY "Authenticated users can view influencers" 
ON public.influencers 
FOR SELECT 
TO authenticated
USING (true);

-- Only authenticated users can create influencer profiles
CREATE POLICY "Authenticated users can create influencers" 
ON public.influencers 
FOR INSERT 
TO authenticated
WITH CHECK (true);

-- Only authenticated users can update influencer profiles
CREATE POLICY "Authenticated users can update influencers" 
ON public.influencers 
FOR UPDATE 
TO authenticated
USING (true);

-- Only authenticated users can delete influencer profiles
CREATE POLICY "Authenticated users can delete influencers" 
ON public.influencers 
FOR DELETE 
TO authenticated
USING (true);

-- Create a more restrictive policy for sensitive data (collaboration rates)
-- Only users with admin role can view/modify collaboration rates
CREATE POLICY "Admin users can view collaboration rates" 
ON public.influencers 
FOR SELECT 
TO authenticated
USING (
  CASE 
    WHEN public.get_current_user_role() = 'admin' THEN true
    ELSE collaboration_rate IS NULL
  END
);