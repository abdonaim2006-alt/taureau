-- Add tracking_number column to devis table
ALTER TABLE devis 
ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(20) UNIQUE;

-- Create a sequence for tracking numbers
CREATE SEQUENCE IF NOT EXISTS tracking_number_seq START 1;

-- Create a function to generate tracking numbers
CREATE OR REPLACE FUNCTION generate_tracking_number()
RETURNS VARCHAR(20) AS $$
DECLARE
  next_num INTEGER;
  tracking_num VARCHAR(20);
BEGIN
  -- Get the next sequence value
  next_num := nextval('tracking_number_seq');
  
  -- Format as TC00000001, TC00000002, etc.
  tracking_num := 'TC' || LPAD(next_num::TEXT, 8, '0');
  
  RETURN tracking_num;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to auto-generate tracking numbers for new orders
CREATE OR REPLACE FUNCTION set_tracking_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.tracking_number IS NULL THEN
    NEW.tracking_number := generate_tracking_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists and create new one
DROP TRIGGER IF EXISTS trigger_set_tracking_number ON devis;
CREATE TRIGGER trigger_set_tracking_number
  BEFORE INSERT ON devis
  FOR EACH ROW
  EXECUTE FUNCTION set_tracking_number();

-- Update existing orders with tracking numbers (if any exist without them)
DO $$
DECLARE
  devis_record RECORD;
BEGIN
  FOR devis_record IN 
    SELECT id FROM devis WHERE tracking_number IS NULL ORDER BY id
  LOOP
    UPDATE devis 
    SET tracking_number = generate_tracking_number() 
    WHERE id = devis_record.id;
  END LOOP;
END $$;
