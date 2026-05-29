-- Fix critical security vulnerability: Restrict influencer access to campaign creators and participants

-- First, drop the overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can view influencers" ON public.influencers;

-- Create secure policies that restrict access based on campaign participation

-- Policy 1: Users can view influencers they've added to their campaigns
CREATE POLICY "Users can view influencers they added to campaigns"
ON public.influencers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM public.campaign_influencers ci
    WHERE ci.influencer_id = influencers.id
    AND ci.added_by = auth.uid()
  )
);

-- Policy 2: Users can view influencers in campaigns they created
CREATE POLICY "Users can view influencers in their campaigns"
ON public.influencers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM public.campaign_influencers ci
    JOIN public.campaigns c ON ci.campaign_id = c.id
    WHERE ci.influencer_id = influencers.id
    AND c.created_by = auth.uid()
  )
);

-- Policy 3: Super admins can view all influencers (maintain admin access)
CREATE POLICY "Super admins can view all influencers"
ON public.influencers
FOR SELECT
USING (get_current_user_role() = 'super_admin'::app_role);

-- For INSERT operations, keep existing policy but add additional security
-- Users can only insert if they're authenticated (existing policy is fine)

-- For UPDATE operations, restrict to influencers the user has access to
DROP POLICY IF EXISTS "Authenticated users can update influencers" ON public.influencers;

CREATE POLICY "Users can update influencers they have access to"
ON public.influencers
FOR UPDATE
USING (
  -- Super admins can update any influencer
  get_current_user_role() = 'super_admin'::app_role
  OR
  -- Users can update influencers they've added to their campaigns
  EXISTS (
    SELECT 1 
    FROM public.campaign_influencers ci
    WHERE ci.influencer_id = influencers.id
    AND ci.added_by = auth.uid()
  )
  OR
  -- Users can update influencers in campaigns they created
  EXISTS (
    SELECT 1 
    FROM public.campaign_influencers ci
    JOIN public.campaigns c ON ci.campaign_id = c.id
    WHERE ci.influencer_id = influencers.id
    AND c.created_by = auth.uid()
  )
);