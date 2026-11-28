-- Comitato CRI Monza · comunicazione Presidenza Casetta, 28/11/2026.
-- Terzo destinatario gestionale senza alterare i report per Manuela e Michela.
ALTER TABLE public.casetta_report_dispatch DROP CONSTRAINT casetta_report_dispatch_audience_check;
ALTER TABLE public.casetta_report_dispatch ADD CONSTRAINT casetta_report_dispatch_audience_check
 CHECK (audience IN ('finance','stock','president'));
ALTER TABLE public.casetta_export_tokens DROP CONSTRAINT casetta_export_tokens_audience_check;
ALTER TABLE public.casetta_export_tokens ADD CONSTRAINT casetta_export_tokens_audience_check
 CHECK (audience IN ('finance','stock','president'));

CREATE OR REPLACE FUNCTION public.casetta_claim_report(_day date, _audience text)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE v_claim uuid;
BEGIN
 IF _audience NOT IN ('finance','stock','president') OR _day<>(now() AT TIME ZONE 'Europe/Rome')::date
   OR (now() AT TIME ZONE 'Europe/Rome')::time<time '19:00'
   OR (SELECT mode FROM public.casetta_settings WHERE singleton=true)<>'live'
 THEN RAISE EXCEPTION 'Report consentito solo dalle 19 in LIVE';END IF;
 INSERT INTO public.casetta_report_dispatch(report_date,audience) VALUES(_day,_audience)
 ON CONFLICT DO NOTHING;
 UPDATE public.casetta_report_dispatch
 SET state='claimed',claim_id=gen_random_uuid(),claimed_at=now()
 WHERE report_date=_day AND audience=_audience AND state IN ('pending','failed')
 RETURNING claim_id INTO v_claim;
 RETURN v_claim;
END $function$
;
CREATE OR REPLACE FUNCTION public.casetta_create_export(_token_hash text, _day date, _audience text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
 IF _token_hash !~ '^[a-f0-9]{64}$'
   OR _audience NOT IN ('finance','stock','president')
   OR _day<>(now() AT TIME ZONE 'Europe/Rome')::date
   OR (now() AT TIME ZONE 'Europe/Rome')::time<time '19:00'
   OR (SELECT mode FROM public.casetta_settings WHERE singleton=true)<>'live'
 THEN RAISE EXCEPTION 'Export non consentito';END IF;
 INSERT INTO public.casetta_export_tokens(token_hash,report_date,audience,expires_at)
 VALUES(_token_hash,_day,_audience,now()+interval '7 days');
 RETURN true;
END $function$
;

-- Panoramica sintetica: SOLO dati reali (LIVE e storico cartaceo importato
-- in casetta_preuse_sales) senza raddoppiare le righe di dettaglio cartacee
-- presenti anche in casetta_paper_sale_lines.
CREATE OR REPLACE FUNCTION public.casetta_president_snapshot(_end date)
RETURNS jsonb LANGUAGE sql STABLE SET search_path=public AS $report$
WITH live_days AS (
 SELECT (created_at AT TIME ZONE 'Europe/Rome')::date d,
  sum(total_cents)::bigint total,
  sum(extra_donation_cents)::bigint donations
 FROM public.casetta_sales WHERE mode='live'
  AND (created_at AT TIME ZONE 'Europe/Rome')::date BETWEEN date '2026-11-21' AND _end
 GROUP BY 1
), paper_days AS (
 SELECT sale_day d,sum(total_cents)::bigint total
 FROM public.casetta_preuse_sales
 WHERE sale_day BETWEEN date '2026-11-21' AND _end GROUP BY 1
), days AS (
 SELECT g.d::date d,
  coalesce(l.total,0)+coalesce(p.total,0) total_cents,
  coalesce(l.total,0)+coalesce(p.total,0)-coalesce(l.donations,0) products_cents,
  coalesce(l.donations,0) donations_cents,
  coalesce(p.total,0) paper_cents,
  (l.d IS NULL AND p.d IS NULL) no_records
 FROM generate_series(date '2026-11-21',_end,interval '1 day') g(d)
 LEFT JOIN live_days l ON l.d=g.d
 LEFT JOIN paper_days p ON p.d=g.d
), items AS (
 SELECT i.product_id,i.quantity::bigint qty,i.line_total_cents::bigint cents
 FROM public.casetta_sale_items i
 JOIN public.casetta_sales s ON s.id=i.sale_id
 WHERE s.mode='live'
  AND (s.created_at AT TIME ZONE 'Europe/Rome')::date BETWEEN date '2026-11-21' AND _end
 UNION ALL
 SELECT product_id,quantity::bigint,total_cents::bigint
 FROM public.casetta_preuse_sales
 WHERE sale_day BETWEEN date '2026-11-21' AND _end
), products AS (
 SELECT p.id,p.label,
  coalesce(sum(i.qty),0)::bigint qty,coalesce(sum(i.cents),0)::bigint cents
 FROM public.casetta_products p LEFT JOIN items i ON i.product_id=p.id
 GROUP BY p.id,p.label
)
SELECT jsonb_build_object(
 'periodStart','2026-11-21','periodEnd',_end,
 'days',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'date',d,'totalCents',total_cents,'productsCents',products_cents,
   'donationCents',donations_cents,'paperCents',paper_cents,'noRecords',no_records)
   ORDER BY d),'[]'::jsonb) FROM days),
 'products',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'id',id,'label',label,'quantity',qty,'totalCents',cents)
   ORDER BY qty DESC,cents DESC,label),'[]'::jsonb) FROM products)
);
$report$;
REVOKE ALL ON FUNCTION public.casetta_president_snapshot(date) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.casetta_president_snapshot(date) TO service_role;
