-- Add new columns to campaigns table for detailed campaign information
ALTER TABLE public.campaigns 
ADD COLUMN scope TEXT,
ADD COLUMN platform TEXT[] DEFAULT ARRAY['instagram'],
ADD COLUMN categories TEXT[],
ADD COLUMN followers_range_min INTEGER,
ADD COLUMN followers_range_max INTEGER,
ADD COLUMN content_types TEXT[],
ADD COLUMN age_groups TEXT[],
ADD COLUMN gender_focus TEXT[],
ADD COLUMN primary_location TEXT,
ADD COLUMN currency TEXT DEFAULT 'INR';

-- Update existing campaigns to have default currency
UPDATE public.campaigns SET currency = 'INR' WHERE currency IS NULL;