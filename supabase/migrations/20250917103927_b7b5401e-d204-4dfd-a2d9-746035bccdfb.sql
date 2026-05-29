-- Temporarily allow public insertions to influencers table since no auth is implemented yet
-- This will be updated when authentication is added later

DROP POLICY IF EXISTS "Only admins can insert influencers" ON public.influencers;

-- Create a temporary policy to allow public insertions
CREATE POLICY "Allow public insertions for now" 
ON public.influencers 
FOR INSERT 
WITH CHECK (true);

-- Keep the other policies but modify them to work without auth for now
DROP POLICY IF EXISTS "Only admins can update influencers" ON public.influencers;
DROP POLICY IF EXISTS "Only admins can delete influencers" ON public.influencers;

CREATE POLICY "Allow public updates for now" 
ON public.influencers 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public deletes for now" 
ON public.influencers 
FOR DELETE 
USING (true);