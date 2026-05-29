-- Add phone and email fields to influencers table
ALTER TABLE public.influencers 
ADD COLUMN phone text,
ADD COLUMN email text;