DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.casetta_products p
    JOIN (VALUES ('tazza_5','Tazza',500,96), ('bastoncino_1','Bastoncino',100,81), ('lecca_lecca','Lecca lecca',300,82)) AS v(id,label,price_cents,sort_order) ON p.id=v.id
    WHERE p.label IS DISTINCT FROM v.label OR p.price_cents IS DISTINCT FROM v.price_cents OR p.sort_order IS DISTINCT FROM v.sort_order OR p.active IS DISTINCT FROM true
  ) THEN
    RAISE EXCEPTION 'Conflicting existing Casetta product ID; no changes applied';
  END IF;
  INSERT INTO public.casetta_products (id,label,price_cents,sort_order,active)
  VALUES ('tazza_5','Tazza',500,96,true), ('bastoncino_1','Bastoncino',100,81,true), ('lecca_lecca','Lecca lecca',300,82,true)
  ON CONFLICT (id) DO NOTHING;
END $$;