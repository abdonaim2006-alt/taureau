-- Add name column to devis table
ALTER TABLE public.devis 
ADD COLUMN name VARCHAR(255) NULL;

-- Add a comment to describe the column
COMMENT ON COLUMN public.devis.name IS 'Optional name field for the devis/order';
