-- Casetta LIVE: closing time 19:00 -> 20:00 Europe/Rome, effective 2026-12-09.
-- Earlier Rome dates (including 2026-12-08) keep the 19:00 close.
CREATE OR REPLACE FUNCTION public.casetta_close_time(_day date)
RETURNS time LANGUAGE sql IMMUTABLE SET search_path TO 'public'
AS $fn$ SELECT CASE WHEN _day >= DATE '2026-12-09' THEN time '20:00' ELSE time '19:00' END $fn$;
REVOKE ALL ON FUNCTION public.casetta_close_time(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.casetta_close_time(date) TO service_role;

-- Patch the live definitions in place so nothing else in them changes.
DO $patch$
DECLARE
 today constant text := $t$public.casetta_close_time((now() AT TIME ZONE 'Europe/Rome')::date)$t$;
 r record; def text; patched text; n int := 0;
BEGIN
 FOR r IN SELECT p.oid, p.proname FROM pg_proc p JOIN pg_namespace ns ON ns.oid=p.pronamespace
   WHERE ns.nspname='public' AND p.proname IN ('casetta_record_sale','casetta_catalog',
     'casetta_claim_report','casetta_create_export','casetta_inventory_snapshot')
 LOOP
  def := pg_get_functiondef(r.oid);
  IF r.proname='casetta_record_sale' THEN
   patched := replace(def, $o$time >= time '19:00'$o$, 'time >= '||today);
   patched := replace(patched, 'Cassa chiusa: aperta dalle 09:00 alle 19:00', 'Cassa chiusa: aperta dalle 09:00 alle 20:00');
  ELSIF r.proname='casetta_catalog' THEN
   patched := replace(def, $o$v_clock<time '19:00'$o$, 'v_clock<'||today);
  ELSIF r.proname IN ('casetta_claim_report','casetta_create_export') THEN
   patched := replace(def, $o$::time<time '19:00'$o$, '::time<public.casetta_close_time(_day)');
   patched := replace(patched, 'Report consentito solo dalle 19 in LIVE', 'Report consentito solo dopo la chiusura in LIVE');
  ELSE
   patched := replace(def, $o$interval '19 hours'$o$, 'public.casetta_close_time(_day)');
  END IF;
  IF patched = def OR patched ~ $o$time '19:00'|interval '19 hours'$o$ THEN
   RAISE EXCEPTION 'Casetta closing-time patch did not apply cleanly to %', r.proname;
  END IF;
  EXECUTE patched;
  n := n + 1;
 END LOOP;
 IF n <> 7 THEN RAISE EXCEPTION 'Expected 7 Casetta functions (3 checkout signatures), patched %', n; END IF;
END $patch$;