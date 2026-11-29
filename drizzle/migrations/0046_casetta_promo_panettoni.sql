-- Promo 2 panettoni cartone a 25 euro. Unità di vendita = coppia; inventario = 2 pezzi.
-- Mantiene il prodotto singolo a 13 euro e le righe storiche immutate.
BEGIN;
UPDATE public.casetta_products SET price_cents=1300 WHERE id='panettone_cartone';
CREATE OR REPLACE FUNCTION public.casetta_inventory_snapshot_base(_day date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE v_cutoff timestamptz; v_start timestamptz; v_result jsonb;
BEGIN
 IF _day IS NULL OR _day > (now() AT TIME ZONE 'Europe/Rome')::date
 THEN RAISE EXCEPTION 'Data inventario non valida'; END IF;
 v_start := (_day::timestamp AT TIME ZONE 'Europe/Rome');
 v_cutoff := LEAST(now(), ((_day::timestamp + interval '20 hours') AT TIME ZONE 'Europe/Rome'));
 SELECT coalesce(jsonb_agg(jsonb_build_object(
   'id',p.id,'label',p.label,
   'openingQty',c.opening_qty,
   'receivedToday',m.received_today,
   'soldToday',s.sold_today,
   'availableQty',CASE WHEN c.opening_qty IS NULL THEN NULL
     ELSE c.opening_qty+m.total_delta-s.sold_all END,
   'thresholdQty',coalesce(c.low_stock_threshold,5),
   'status',CASE
     WHEN c.opening_qty IS NULL THEN 'unknown'
     WHEN c.opening_qty+m.total_delta-s.sold_all <= 0 THEN 'out'
     WHEN c.opening_qty+m.total_delta-s.sold_all <= coalesce(c.low_stock_threshold,5) THEN 'low'
     ELSE 'ok' END
 ) ORDER BY p.sort_order,p.id),'[]'::jsonb) INTO v_result
 FROM public.casetta_products p
 LEFT JOIN public.casetta_inventory_config c ON c.product_id=p.id
 LEFT JOIN LATERAL (
   SELECT coalesce(sum(mv.delta_qty) FILTER(WHERE mv.created_at<v_cutoff),0)::integer AS total_delta,
          coalesce(sum(mv.delta_qty) FILTER(WHERE mv.kind='restock'
            AND mv.created_at>=v_start AND mv.created_at<v_cutoff),0)::integer AS received_today
   FROM public.casetta_inventory_movements mv WHERE mv.product_id=p.id
 ) m ON true
 LEFT JOIN LATERAL (
   SELECT coalesce(sum(i.quantity * CASE WHEN i.product_id='promo_panettoni_cartone' THEN 2 ELSE 1 END) FILTER(WHERE sa.created_at<v_cutoff),0)::integer AS sold_all,
          coalesce(sum(i.quantity * CASE WHEN i.product_id='promo_panettoni_cartone' THEN 2 ELSE 1 END) FILTER(WHERE sa.created_at>=v_start
            AND sa.created_at<v_cutoff),0)::integer AS sold_today
   FROM public.casetta_sale_items i
   JOIN public.casetta_sales sa ON sa.id=i.sale_id
   WHERE (i.product_id=p.id OR (p.id='panettone_cartone' AND i.product_id='promo_panettoni_cartone')) AND sa.mode='live'
 ) s ON true
 WHERE p.active AND p.id<>'promo_panettoni_cartone';
 RETURN v_result;
END $function$;
CREATE OR REPLACE FUNCTION public.casetta_inventory_snapshot(_day date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE before_count jsonb;result jsonb;cutoff timestamptz;
BEGIN
 before_count:=public.casetta_inventory_snapshot_before_counts(_day);
 cutoff:=LEAST(now(),
   ((_day::timestamp + interval '19 hours') AT TIME ZONE 'Europe/Rome'));
 SELECT coalesce(jsonb_agg(CASE WHEN phys.counted_at IS NULL THEN item.value
   ELSE item.value||jsonb_build_object(
    'availableQty',phys.counted_qty+coalesce(movement.delta,0)-coalesce(sold.qty,0),
    'physicalCountQty',phys.counted_qty,'physicalCountAt',phys.counted_at,
    'status',CASE
      WHEN phys.counted_qty+coalesce(movement.delta,0)-coalesce(sold.qty,0)<=0 THEN 'out'
      WHEN phys.counted_qty+coalesce(movement.delta,0)-coalesce(sold.qty,0)
         <=coalesce((item.value->>'thresholdQty')::int,5) THEN 'low'
      ELSE 'ok' END)
   END ORDER BY item.ord),'[]'::jsonb)
 INTO result
 FROM jsonb_array_elements(before_count) WITH ORDINALITY AS item(value,ord)
 LEFT JOIN LATERAL (
   SELECT c.counted_at,c.counted_qty
   FROM public.casetta_inventory_physical_counts c
   WHERE c.product_id=item.value->>'id' AND c.counted_at<=cutoff
   ORDER BY c.counted_at DESC,c.id DESC LIMIT 1
 ) phys ON true
 LEFT JOIN LATERAL (
   SELECT coalesce(sum(mv.delta_qty),0)::int AS delta
   FROM public.casetta_inventory_movements mv
   WHERE mv.product_id=item.value->>'id' AND mv.created_at>phys.counted_at
     AND mv.created_at<cutoff
 ) movement ON true
 LEFT JOIN LATERAL (
   SELECT coalesce(sum(i.quantity * CASE WHEN i.product_id='promo_panettoni_cartone' THEN 2 ELSE 1 END),0)::int AS qty
   FROM public.casetta_sale_items i
   JOIN public.casetta_sales sa ON sa.id=i.sale_id
   WHERE (i.product_id=item.value->>'id' OR (item.value->>'id'='panettone_cartone' AND i.product_id='promo_panettoni_cartone')) AND sa.mode='live'
     AND sa.created_at>phys.counted_at AND sa.created_at<cutoff
 ) sold ON true;
 RETURN result;
END $function$;
INSERT INTO public.casetta_products(id,label,price_cents,sort_order,active)
VALUES('promo_panettoni_cartone','PROMO PANETTONI – 2 in cartone',2500,11,true)
ON CONFLICT(id) DO UPDATE SET label=excluded.label,price_cents=excluded.price_cents,sort_order=excluded.sort_order,active=excluded.active;
COMMIT;
