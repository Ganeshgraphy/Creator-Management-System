-- Temporarily allow public access until authentication is implemented
-- This will be reverted once auth system is in place

-- Drop the restrictive authenticated-only policies
DROP POLICY IF EXISTS "Authenticated users can view influencers" ON public.influencers;
DROP POLICY IF EXISTS "Authenticated users can create influencers" ON public.influencers;
DROP POLICY IF EXISTS "Authenticated users can update influencers" ON public.influencers;
DROP POLICY IF EXISTS "Authenticated users can delete influencers" ON public.influencers;
DROP POLICY IF EXISTS "Admin users can view collaboration rates" ON public.influencers;

-- Create temporary public policies until auth is implemented
CREATE POLICY "Temporary public access for influencers view" 
ON public.influencers 
FOR SELECT 
USING (true);

CREATE POLICY "Temporary public access for influencers insert" 
ON public.influencers 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Temporary public access for influencers update" 
ON public.influencers 
FOR UPDATE 
USING (true);

CREATE POLICY "Temporary public access for influencers delete" 
ON public.influencers 
FOR DELETE 
USING (true);