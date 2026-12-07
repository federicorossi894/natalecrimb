-- Michela, 7 Dec 2026: switch off four Casetta items at the cash register.
-- Only the active flag changes; rows, prices, stock, sales, counts and movements stay.
DO $$
BEGIN
  IF (SELECT count(*) FROM public.casetta_products
      WHERE (id='the_verde_rosso' AND label='Tè verde / rosso')
         OR (id='latta_panettone_pandoro' AND label='Panettone in latta')
         OR (id='pandoro' AND label='Pandoro in latta')
         OR (id='promo_panettoni_cartone' AND label LIKE 'PROMO PANETTONI%2 in scatola')) <> 4 THEN
    RAISE EXCEPTION 'casetta deactivation: the four expected products/labels were not found';
  END IF;
END $$;

UPDATE public.casetta_products
SET active = false
WHERE id IN ('the_verde_rosso','latta_panettone_pandoro','pandoro','promo_panettoni_cartone')
  AND active;