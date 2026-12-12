DO $$
BEGIN
  PERFORM 1 FROM public.casetta_products WHERE id IN ('maialini','cioccolatini') FOR UPDATE;
  IF NOT EXISTS (SELECT 1 FROM public.casetta_products WHERE id='maialini' AND label IN ('Saponette maialini','Maialini di marzapane') AND price_cents=400 AND active=true) THEN
    RAISE EXCEPTION 'Unexpected maialini catalog details; no changes applied';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.casetta_inventory_config WHERE product_id='maialini' AND opening_qty=45) THEN
    RAISE EXCEPTION 'Unexpected maialini opening stock; no changes applied';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.casetta_products WHERE id='cioccolatini' AND label='Cioccolatini') THEN
    RAISE EXCEPTION 'Unexpected cioccolatini catalog details; no changes applied';
  END IF;
  UPDATE public.casetta_products SET label='Maialini di marzapane' WHERE id='maialini' AND label='Saponette maialini';
  UPDATE public.casetta_products SET active=false WHERE id='cioccolatini' AND active=true;
END $$;