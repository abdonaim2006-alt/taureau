-- Create devis_history table to track all status changes
CREATE TABLE IF NOT EXISTS devis_history (
  id SERIAL PRIMARY KEY,
  devis_id INTEGER NOT NULL REFERENCES devis(id) ON DELETE CASCADE,
  statut VARCHAR(50) NOT NULL,
  changed_by UUID REFERENCES profiles(id),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  CONSTRAINT fk_devis FOREIGN KEY (devis_id) REFERENCES devis(id) ON DELETE CASCADE
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_devis_history_devis_id ON devis_history(devis_id);
CREATE INDEX IF NOT EXISTS idx_devis_history_changed_at ON devis_history(changed_at DESC);

-- Create a function to log status changes
CREATE OR REPLACE FUNCTION log_devis_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if status actually changed
  IF (TG_OP = 'UPDATE' AND OLD.statut IS DISTINCT FROM NEW.statut) OR TG_OP = 'INSERT' THEN
    INSERT INTO devis_history (devis_id, statut, changed_by, notes)
    VALUES (
      NEW.id,
      NEW.statut,
      NEW.user_id,
      CASE 
        WHEN TG_OP = 'INSERT' THEN 'Commande créée'
        ELSE 'Statut mis à jour'
      END
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists and create new one
DROP TRIGGER IF EXISTS trigger_log_devis_status_change ON devis;
CREATE TRIGGER trigger_log_devis_status_change
  AFTER INSERT OR UPDATE OF statut ON devis
  FOR EACH ROW
  EXECUTE FUNCTION log_devis_status_change();

-- Populate history for existing orders (create initial entries)
INSERT INTO devis_history (devis_id, statut, changed_by, changed_at, notes)
SELECT 
  id,
  statut,
  user_id,
  date_creation,
  'Historique initial - commande existante'
FROM devis
WHERE NOT EXISTS (
  SELECT 1 FROM devis_history WHERE devis_history.devis_id = devis.id
);
