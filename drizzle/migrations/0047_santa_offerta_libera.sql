-- Offerta facoltativa. Preserva prenotazioni e modalità esistenti.
BEGIN;
ALTER TABLE public.santa_bookings DROP CONSTRAINT santa_bookings_quota_offerta_cents_check, ADD CONSTRAINT santa_bookings_quota_offerta_cents_check CHECK(quota_offerta_cents BETWEEN 0 AND 100000);
ALTER TABLE public.santa_payment_attempts DROP CONSTRAINT santa_payment_attempts_amount_cents_check, ADD CONSTRAINT santa_payment_attempts_amount_cents_check CHECK(amount_cents BETWEEN 1 AND 100000);
UPDATE public.santa_admin_settings SET min_offerta_cents=0 WHERE singleton;
-- Santa 2026: modifica offerta collegata alla prenotazione e
-- preparazione checkout atomica per evitare importi non coerenti.
-- Non abilita incassi online, non cambia modalità DEMO.
CREATE OR REPLACE FUNCTION public.santa_change_offerta(
 _token uuid,_amount_cents integer
) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $edit$
DECLARE b record; active_mode text; count_attempts integer;
BEGIN
 IF _amount_cents<0 OR _amount_cents>100000
 THEN RAISE EXCEPTION 'Offerta facoltativa: da 0 a 1000 euro, importi in centesimi' USING ERRCODE='22023'; END IF;
 SELECT b1.* INTO b FROM public.santa_payment_links l
 JOIN public.santa_bookings b1 ON b1.id=l.booking_id
 WHERE l.token=_token FOR UPDATE OF b1;
 IF NOT FOUND THEN RAISE EXCEPTION 'Collegamento non valido' USING ERRCODE='22023'; END IF;
 SELECT mode INTO active_mode FROM public.santa_admin_settings WHERE singleton;
 IF b.mode<>active_mode OR b.status<>'confermata' OR b.payment_state<>'da_pagare'
  OR b.quota_incassata_cents<>0
 THEN RAISE EXCEPTION 'Non e possibile modificare un pagamento gia avviato o ricevuto' USING ERRCODE='22023'; END IF;
 SELECT count(*) INTO count_attempts FROM public.santa_payment_attempts WHERE booking_id=b.id;
 IF count_attempts<>0 THEN
  RAISE EXCEPTION 'Un pagamento e gia stato avviato, importo bloccato' USING ERRCODE='22023';
 END IF;
 UPDATE public.santa_bookings SET quota_offerta_cents=_amount_cents WHERE id=b.id;
 RETURN _amount_cents;
END $edit$;
REVOKE ALL ON FUNCTION public.santa_change_offerta(uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.santa_change_offerta(uuid,integer) TO service_role;

-- Claims payment intent with a database lock on the booking.
-- Any concurrent change of donation amount must serialize on the same row.
CREATE OR REPLACE FUNCTION public.santa_prepare_checkout(
 _token uuid,_provider text,_expected_amount_cents integer
) RETURNS TABLE(attempt_id uuid,amount_cents integer,checkout_url text)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $prepare$
DECLARE b record; a record; cfg record; id_out uuid;
BEGIN
 IF _provider NOT IN ('paypal','sumup') THEN
  RAISE EXCEPTION 'Metodo pagamento non valido' USING ERRCODE='22023';
 END IF;
 SELECT mode,online_checkout_enabled INTO cfg
 FROM public.santa_admin_settings WHERE singleton;
 IF cfg.mode<>'live' OR cfg.online_checkout_enabled IS NOT TRUE THEN
  RAISE EXCEPTION 'Pagamento reale non abilitato' USING ERRCODE='22023';
 END IF;
 SELECT b1.* INTO b FROM public.santa_payment_links l
 JOIN public.santa_bookings b1 ON b1.id=l.booking_id
 WHERE l.token=_token FOR UPDATE OF b1;
 IF NOT FOUND OR b.mode<>'live' OR b.status<>'confermata'
  OR b.payment_state NOT IN ('da_pagare','in_verifica')
  OR b.quota_incassata_cents<>0
 THEN RAISE EXCEPTION 'Prenotazione non pagabile' USING ERRCODE='22023'; END IF;
 IF b.quota_offerta_cents<=0 OR b.quota_offerta_cents<>_expected_amount_cents
 THEN RAISE EXCEPTION 'Importo cambiato: aggiorna la pagina prima di pagare' USING ERRCODE='40001'; END IF;
 SELECT * INTO a FROM public.santa_payment_attempts WHERE booking_id=b.id
 ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
 IF FOUND THEN
  IF a.status='pending' AND a.provider=_provider AND
   a.amount_cents=b.quota_offerta_cents AND a.checkout_url IS NOT NULL
  THEN
   RETURN QUERY SELECT a.id,a.amount_cents,a.checkout_url;
   RETURN;
  END IF;
  RAISE EXCEPTION 'Un altro pagamento e gia stato avviato: verificare lo stato prima di riprovare' USING ERRCODE='22023';
 END IF;
 INSERT INTO public.santa_payment_attempts(booking_id,provider,amount_cents,status)
 VALUES(b.id,_provider,b.quota_offerta_cents,'creating') RETURNING id INTO id_out;
 RETURN QUERY SELECT id_out,b.quota_offerta_cents,NULL::text;
END $prepare$;
REVOKE ALL ON FUNCTION public.santa_prepare_checkout(uuid,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.santa_prepare_checkout(uuid,text,integer) TO service_role;

CREATE OR REPLACE FUNCTION public.santa_record_bank_transfer(_actor text, _id uuid, _reference text, _amount_cents integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE b record; active_mode text;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.santa_admin_allowlist WHERE email=_actor AND enabled)
 THEN RAISE EXCEPTION 'Not allowed' USING ERRCODE='42501'; END IF;
 SELECT mode INTO active_mode FROM public.santa_admin_settings WHERE singleton FOR UPDATE;
 IF active_mode<>'live' THEN RAISE EXCEPTION 'Collaudo: nessun bonifico reale' USING ERRCODE='22023'; END IF;
 IF _amount_cents IS NULL OR _amount_cents NOT BETWEEN 1 AND 100000 THEN RAISE EXCEPTION 'Importo non valido' USING ERRCODE='22023'; END IF;
 IF length(trim(_reference))<3 OR length(_reference)>150
 THEN RAISE EXCEPTION 'Riferimento bonifico obbligatorio' USING ERRCODE='22023'; END IF;
 SELECT * INTO b FROM public.santa_bookings WHERE id=_id AND mode='live' FOR UPDATE;
 IF b.id IS NULL OR b.status<>'confermata' OR b.payment_state NOT IN ('da_pagare','non_richiesto') OR b.quota_incassata_cents<>0 OR EXISTS(SELECT 1 FROM public.santa_payment_attempts WHERE booking_id=b.id AND status IN ('creating','pending','paid','uncertain'))
 THEN RAISE EXCEPTION 'Stato non valido per registrare il bonifico' USING ERRCODE='22023'; END IF;
 UPDATE public.santa_bookings SET payment_state='pagato_bonifico',payment_method='bonifico',
  paid_at=now(),payment_reference=_reference,quota_incassata_cents=_amount_cents WHERE id=_id;
 INSERT INTO public.santa_admin_audit(actor_email,booking_id,action,changed)
 VALUES(_actor,_id,'bank_transfer_recorded',jsonb_build_object('reference',_reference,'amount_cents',_amount_cents));
END $function$;
REVOKE ALL ON FUNCTION public.santa_record_bank_transfer(text,uuid,text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.santa_record_bank_transfer(text,uuid,text,integer) TO service_role;
COMMIT;
