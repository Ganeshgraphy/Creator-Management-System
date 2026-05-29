-- Change niche column from text to text array to support multiple categories
ALTER TABLE public.influencers 
  ALTER COLUMN niche TYPE text[] USING CASE 
    WHEN niche IS NULL THEN NULL 
    WHEN niche = '' THEN NULL
    ELSE ARRAY[niche]::text[]
  END;