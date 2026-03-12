-- Update existing devis for étuis (product_id = 2) with random pelliculage data
UPDATE public.devis 
SET pelliculage = (
  CASE 
    WHEN RANDOM() < 0.33 THEN 'soft touch'
    WHEN RANDOM() < 0.66 THEN 'mat'
    ELSE 'brillant'
  END
)
WHERE produit_id = 2 AND pelliculage IS NULL;

-- Verify the update
SELECT id, produit_id, pelliculage 
FROM public.devis 
WHERE produit_id = 2;
