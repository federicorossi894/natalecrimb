DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.casetta_products p
    JOIN (VALUES ('maialini','Maialini',400,83), ('saponette_gatti','Saponette gatti',800,97), ('scatole_biscotti','Scatole biscotti',600,102), ('te_cartone','Tè cartone',500,71), ('liquirizia_ricoperta','Liquirizia ricoperta',600,84)) AS v(id,label,price_cents,sort_order)
      ON p.id=v.id OR lower(p.label)=lower(v.label)
    WHERE p.id IS DISTINCT FROM v.id OR p.label IS DISTINCT FROM v.label OR p.price_cents IS DISTINCT FROM v.price_cents OR p.sort_order IS DISTINCT FROM v.sort_order OR p.active IS DISTINCT FROM true
  ) THEN
    RAISE EXCEPTION 'Conflicting existing Casetta product; no changes applied';
  END IF;

  INSERT INTO public.casetta_products (id,label,price_cents,sort_order,active)
  VALUES ('maialini','Maialini',400,83,true), ('saponette_gatti','Saponette gatti',800,97,true), ('scatole_biscotti','Scatole biscotti',600,102,true), ('te_cartone','Tè cartone',500,71,true), ('liquirizia_ricoperta','Liquirizia ricoperta',600,84,true)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.casetta_inventory_config (product_id,opening_qty,low_stock_threshold,initialized_at)
  VALUES ('maialini',45,8,now()), ('saponette_gatti',10,3,now()), ('scatole_biscotti',48,8,now()), ('te_cartone',12,3,now()), ('liquirizia_ricoperta',60,10,now())
  ON CONFLICT (product_id) DO NOTHING;
END $$;