-- Add language column to influencers table
ALTER TABLE public.influencers 
ADD COLUMN language text;

-- Add index for better performance on language filtering
CREATE INDEX idx_influencers_language ON public.influencers(language);