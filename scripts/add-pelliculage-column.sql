-- Add pelliculage column to devis table
ALTER TABLE public.devis 
ADD COLUMN pelliculage VARCHAR(20) NULL;

-- Add a comment to describe the column
COMMENT ON COLUMN public.devis.pelliculage IS 'Type de pelliculage pour les étuis: soft touch, mat, brillant';
