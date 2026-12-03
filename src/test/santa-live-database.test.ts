// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, afterAll, expect, it } from 'vitest';

// Isolated PostgreSQL only: no production data, mail delivery or provider charges.
let db: PGlite;
const id = '00000000-0000-4000-8000-000000000001';
const admin = 'organizzatore@example.invalid';
beforeAll(async () => {
 db = new PGlite();
 await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;');
 for (const name of [
  '0038_santa_private_admin_bookings','0039_santa_demo_manual_board',
  '0040_santa_child_details_address_floor','0041_santa_demo_mail_recipients',
  '0042_santa_planning_checkout_status','0043_santa_edit_amount_and_checkout_claim',
  '0047_santa_offerta_libera',
 ]) await db.exec(await readFile('drizzle/migrations/'+name+'.sql','utf8'));
 await db.query('INSERT INTO public.santa_admin_allowlist(email,enabled) VALUES($1,true)',[admin]);
 await db.exec("UPDATE public.santa_admin_settings SET mode='live',requests_open=true,online_checkout_enabled=true,min_offerta_cents=0 WHERE singleton");
},30000);
afterAll(async()=>{await db?.close();});
it('confirms a real-mode request with zero optional contribution and one private link; payment remains separate',async()=>{
 await db.query(`INSERT INTO public.santa_bookings(id,mode,nome,cognome,email,telefono,indirizzo,localita,bambini,quota_offerta_cents,privacy_accepted_at,request_id,client_key,squadra,team_position,piano)
 VALUES($1,'live','Test','Tecnico','qa@example.invalid','3330000000','Via Test 1','Monza',ARRAY['Test Tecnico'],0,now(),gen_random_uuid(),repeat('a',64),'Squadra A',1,'0')`,[id]);
 const queued=()=>db.query<{kind:string;state:string}>('SELECT kind,state FROM public.santa_mail_outbox WHERE booking_id=$1 ORDER BY kind',[id]);
 expect((await queued()).rows).toEqual([{kind:'request',state:'queued'}]);
 const cfg=await db.query<{board_version:number}>('SELECT board_version FROM public.santa_admin_settings WHERE singleton');
 const result=await db.query<{booking_id:string}>('SELECT * FROM public.santa_confirm_planning($1,$2)',[admin,cfg.rows[0]!.board_version]);
 expect(result.rows).toEqual([{booking_id:id}]);
 expect((await queued()).rows).toEqual([{kind:'confirmed',state:'queued'},{kind:'request',state:'queued'}]);
 const booking=await db.query('SELECT status,confirmed_time,quota_offerta_cents,payment_state FROM public.santa_bookings WHERE id=$1',[id]);
 expect(booking.rows[0]).toEqual({status:'confermata',confirmed_time:'19:30',quota_offerta_cents:0,payment_state:'da_pagare'});
 const links=await db.query<{token:string}>('SELECT token FROM public.santa_payment_links WHERE booking_id=$1',[id]);
 expect(links.rows).toHaveLength(1);
 const token=links.rows[0]!.token;
 await expect(db.query("SELECT * FROM public.santa_prepare_checkout($1,'paypal',0)",[token])).rejects.toThrow();
 const edit=await db.query<{amount:number}>('SELECT public.santa_change_offerta($1,500) amount',[token]);
 expect(edit.rows[0]?.amount).toBe(500);
 const checkout=await db.query<{attempt_id:string;amount_cents:number}>("SELECT * FROM public.santa_prepare_checkout($1,'paypal',500)",[token]);
 expect(checkout.rows[0]?.amount_cents).toBe(500);
 const attempt=checkout.rows[0]!.attempt_id;
 await db.query("UPDATE public.santa_payment_attempts SET status='pending',provider_id='test-order' WHERE id=$1",[attempt]);
 await expect(db.query('SELECT public.santa_change_offerta($1,700)',[token])).rejects.toThrow();
 const claim=()=>db.query<{claimed:boolean}>('SELECT public.santa_claim_capture($1) claimed',[attempt]);
 expect((await claim()).rows[0]?.claimed).toBe(true);
 expect((await claim()).rows[0]?.claimed).toBe(false);
 const settle=await db.query<{paid:boolean}>("SELECT public.santa_settle_online_payment($1,'test-order','test-capture',500,'EUR') paid",[attempt]);
 expect(settle.rows[0]?.paid).toBe(true);
 expect((await db.query('SELECT quota_incassata_cents,payment_state FROM public.santa_bookings WHERE id=$1',[id])).rows[0]).toEqual({quota_incassata_cents:500,payment_state:'pagato_online'});
 await db.exec('SET ROLE anon');
 try{await expect(db.query('SELECT * FROM public.santa_payment_links')).rejects.toThrow('permission denied');}
 finally{await db.exec('RESET ROLE');}
},30000);
