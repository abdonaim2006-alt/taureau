-- Add is_not_confirmed column to devis table
ALTER TABLE devis ADD COLUMN IF NOT EXISTS is_not_confirmed INTEGER DEFAULT 0;

-- Create index for faster queries on website devis
CREATE INDEX IF NOT EXISTS idx_devis_is_devis ON devis(is_devis);
