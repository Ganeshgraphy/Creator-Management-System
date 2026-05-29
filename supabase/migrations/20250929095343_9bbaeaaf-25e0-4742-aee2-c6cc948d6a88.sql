-- Fix security issue: Restrict campaign access to only campaign creators
-- Drop the overly permissive SELECT policy
DROP POLICY IF EXISTS "Authenticated users can view campaigns" ON public.campaigns;

-- Create a new restrictive SELECT policy that only allows users to view their own campaigns
CREATE POLICY "Users can only view their own campaigns" 
ON public.campaigns 
FOR SELECT 
USING (auth.uid() = created_by);