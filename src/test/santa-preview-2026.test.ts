import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {santaBoard,moveSantaBooking,santaBoardPayload,mapsRouteUrl,
 SANTA_TEAM_IDS,SANTA_TEAM_COLORS,hasCoords,type SantaBooking} from '@/lib/santa-planner';
import {santaXlsx} from '@/lib/santa-xlsx';
import {santaRequestEmail,santaConfirmedEmail,SANTA_SENDER} from '@/lib/santa-mail';
import {santaOriginAllowed} from '@/lib/santa-security';
import {santaChildrenLines,santaAddress} from '@/lib/santa-family';
import {SANTA_BANK,santaBankReference} from '@/lib/santa-bank';

function make(i:number):SantaBooking{
 return {id:'00000000-0000-4000-8000-'+String(i).padStart(12,'0'),
  nome:'Famiglia',cognome:'Esempio '+i,email:'federico.rossi@crimonza.org',
  telefono:'3330000000',indirizzo:'Via esempio '+i+', Monza',
  localita:'Monza',piano:'2',dettagliAccesso:'Scala A, citofono Esempio',
  bambini:['Anna Rossi','Leo Rossi'],bambiniDettagli:[
   {nome:'Anna',cognome:'Rossi',soprannome:'Annie',eta:6},
   {nome:'Leo',cognome:'Rossi',soprannome:'',eta:4}],note:'Una tradizione di famiglia',
  quotaOffertaCents:3000+i*100,quotaIncassataCents:0,
  squadra:null,teamPosition:null,confirmedTime:null,status:'richiesta',
  mode:'demo',lat:45.58+i/10000,lon:9.27+i/10000,
  geocodeStatus:'approximate'};
}
describe('Babbo Natale — bank transfer and selected amount',()=>{
 it('uses exactly the valid 27-char gala bank account and an individual non-secret remittance reference',()=>{
  const iban=SANTA_BANK.iban;
  expect(iban).toBe('IT11I0844020400000000282216');
  expect(iban).toHaveLength(27);
  const raw=iban.slice(4)+iban.slice(0,4);
  let n=0;
  for(const c of raw){
   const part=/[0-9]/.test(c)?c:String(c.charCodeAt(0)-55);
   for(const d of part)n=(n*10+Number(d))%97;
  }
  expect(n).toBe(1);
  expect(SANTA_BANK.holder).toContain('CROCE ROSSA ITALIANA COMITATO DI MONZA O.D.V.');
  const ref=santaBankReference(make(1).id);
  expect(ref).toContain(make(1).id.toUpperCase());
  expect(ref).not.toContain('token');
  expect(()=>santaBankReference('not-a-booking')).toThrow();
 });
 it('shows the confirmed amount directly in mail and checkout; allows optional donations, including zero, only before payment',()=>{
  const template=santaConfirmedEmail({...make(1),quotaOffertaCents:5000,confirmedTime:'20:30'},
   'https://natale.crimonza.org/babbo-natale/pagamento?token=00000000-0000-4000-8000-000000000001');
  expect(template.html.replace(/\u00a0/g,' ')).toContain('50,00 €');
  expect(template.html).toContain('già impostata');
  expect(template.html).toContain('libera e facoltativa');
  const liveLink='https://natale.crimonza.org/babbo-natale/pagamento?token=00000000-0000-4000-8000-000000000001';
  const zero=santaConfirmedEmail({...make(1),quotaOffertaCents:0,confirmedTime:'20:30'},liveLink);
  expect(zero.html).toContain('indipendentemente dal contributo');
  expect(zero.html).toContain(liveLink);
  expect(zero.html).toContain('Sostieni le nostre attività');
  const page=readFileSync('src/routes/babbo-natale.pagamento.tsx','utf8');
  const server=readFileSync('src/lib/santa-payment.functions.ts','utf8');
  const sql=readFileSync('drizzle/migrations/0047_santa_offerta_libera.sql','utf8');
  expect(page).toContain('info.amountCents');
  expect(page).toContain('Modifica importo');
  expect(page).toContain('min={0}');
  expect(page).toContain('max={1000}');
  expect(page).toContain('santaUpdateAmount');
  expect(page).toContain('info.bank.iban');
  expect(page).toContain('info.bankReference');
  expect(page).toContain('Preferisci fare un bonifico?');
  expect(server).toContain('santa_change_offerta');
  expect(server).toContain('santa_prepare_checkout');
  expect(server).toContain('paymentOrigin(getRequest().url)');
  expect(server).toContain("c.mode!=='live'||!c.online_checkout_enabled");
  expect(server).toContain('bankReference:santaBankReference');
  expect(sql).toContain('_amount_cents<0');
  expect(sql).toContain('b.quota_offerta_cents<=0');
  expect(sql).toContain('FOR UPDATE OF b1');
  expect(sql).toContain("b.payment_state<>'da_pagare'");
  expect(sql).toContain('count_attempts<>0');
  expect(sql).toContain("cfg.mode<>'live'");
  expect(sql).toContain('b.quota_offerta_cents<>_expected_amount_cents');
  expect(sql).toContain('GRANT EXECUTE ON FUNCTION public.santa_prepare_checkout');
 });
});
describe('Babbo Natale — lavagna manuale e richieste DEMO persistenti',()=>{
 it('shows just one demo label and no choice of times on the family page',()=>{
  const page=readFileSync('src/routes/babbo-natale.tsx','utf8');
  const home=readFileSync('src/routes/index.tsx','utf8');
  expect(page).toContain('AutoSantaScene mode="full"');
  expect(home).toContain('CAMPAIGN.santaHomeVisitsVisible && <SantaChimneySection');
  expect(page).toContain('DEMO</div>');
  expect(page.match(/DEMO/g)).toHaveLength(1);
  expect(page).not.toContain('SANTA_VISIT_SLOTS');
  expect(page).not.toContain('Fascia oraria preferita');
  expect(page).toContain('component:BabboRouteView');
  expect(page).toContain('useRouterState');
  expect(page).toContain("path.startsWith('/babbo-natale/')?<Outlet/>:<Babbo/>");
  expect(page).toContain('Scegli l\'importo dell\'offerta');
  expect(page).toContain('suggestedAmounts.map');
  expect(page).toContain('onClick={()=>selectAmount(n)}');
  expect(page).toContain('aria-pressed={amount===n&&!otherAmount}');
  expect(page).not.toContain('Aumenta l\'offerta di dieci euro');
  expect(page).toContain('Altro importo');
  expect(page).toContain('lg:grid-cols-6');
  expect(page).toContain('Altro importo');
  expect(page).toContain('inputMode="decimal"');
  expect(page).not.toContain("row('offerta'");
  expect(page).toContain('Dalle 19:00 a mezzanotte');
  expect(page).toContain('La Vigilia · 24 dicembre');
  expect(page).toContain('Riceverai l’orario preciso nella mail di conferma.');
  expect(page).not.toContain('indicativamente dalle <strong>19:00</strong>');
  expect(page).toContain('santaCreateRequest');
  expect(page).toContain('sabato 19 dicembre');
  expect(page).toContain('Nessuna offerta');
  expect(page).toContain('privacy');
  expect(page).not.toContain('nessuna richiesta viene registrata');
 });
 it('assigns ONLY when an organizer drags; supports A-D and reorder',()=>{
  const bookings=[1,2,3,4,5,6].map(make);
  expect(SANTA_TEAM_IDS).toEqual(['Squadra A','Squadra B','Squadra C','Squadra D']);
  expect(new Set(Object.values(SANTA_TEAM_COLORS)).size).toBe(4);
  expect(santaBoard(bookings).unassigned).toHaveLength(6);
  let arranged=moveSantaBooking(bookings,bookings[0]!.id,'Squadra A');
  arranged=moveSantaBooking(arranged,bookings[1]!.id,'Squadra A');
  arranged=moveSantaBooking(arranged,bookings[2]!.id,'Squadra B');
  arranged=moveSantaBooking(arranged,bookings[1]!.id,'Squadra A',0);
  const board=santaBoard(arranged);
  expect(board.teams[0]!.bookings.map(b=>b.id)).toEqual([bookings[1]!.id,bookings[0]!.id]);
  expect(board.teams[0]!.bookings.map(b=>b.teamPosition)).toEqual([1,2]);
  expect(board.teams[1]!.bookings).toHaveLength(1);
  expect(board.unassigned).toHaveLength(3);
  expect(santaBoardPayload(arranged)).toHaveLength(6);
  expect(santaBoardPayload(arranged).filter(x=>x.team==='Squadra A')).toHaveLength(2);
  expect(mapsRouteUrl(board.teams[0]!)).toContain('google.com/maps/dir/');
  expect(hasCoords({...bookings[0]!,lat:null})).toBe(false);
 });
 it('exports 5 sheets with family details, order and real confirmed time',()=>{
  const bookings=[1,2].map(make);
  bookings[0]!.squadra='Squadra A';bookings[0]!.teamPosition=1;bookings[0]!.confirmedTime='20:45';
  const bytes=santaXlsx(bookings,santaBoard(bookings).teams);
  expect(Array.from(bytes.slice(0,2))).toEqual([80,75]);
  const text=new TextDecoder().decode(bytes);
  expect(text).toContain('Tutte le richieste');
  for(const team of SANTA_TEAM_IDS)expect(text).toContain(team);
  expect(text).toContain('sheet5.xml');
  expect(text).toContain('Telefono');
  expect(text).toContain('Numero figli');
  expect(text).toContain('Piano');
  expect(text).toContain('soprannome');
  expect(text).toContain('Annie');
  expect(text).toContain('Scala A, citofono Esempio');
  expect(text).toContain('Tradizioni e informazioni');
  expect(text).toContain('20:45');
 });
 it('auto-email templates distinguish received from confirmed, and promote Christmas links',()=>{
  const b=make(1);
  const req=santaRequestEmail(b);
  expect(req.from).toBe(SANTA_SENDER);
  expect(req.html).toContain('non è ancora confermata');
  expect(req.html).toContain('l’orario');
  expect(req.html).toContain('Calendario dell’Avvento');
  expect(req.html).toContain('/calendario');
  expect(req.html).toContain('/casetta');
  expect(req.html).toContain('/regali');
  expect(req.html).toContain('/regali');
  expect(req.html).toContain('fuori dalla porta');
  expect(req.html).not.toContain('Fascia preferita');
  expect(()=>santaConfirmedEmail(b)).toThrow();
  const confirmed=santaConfirmedEmail({...b,confirmedTime:'21:15'});
  const payLink='https://id-preview--f6dd90ba-cd6d-4316-8b9b-58f8b12e499e.lovable.app/babbo-natale/pagamento?token=00000000-0000-4000-8000-000000000001';
  const payMail=santaConfirmedEmail({...b,confirmedTime:'21:15'},payLink);
  expect(payMail.html).toContain('Sostieni le nostre attività');
  expect(payMail.html).toContain(payLink.replace(/&/g,'&amp;'));
  expect(confirmed.html).toContain('21:15');
  expect(confirmed.html).toContain('circa 15 minuti');
  expect(confirmed.html).toContain('libera e facoltativa');
  expect(confirmed.html).not.toContain('PayPal');
  expect(confirmed.html).toContain('Piano 2');
  expect(confirmed.html).toContain('Scala A');
  expect(confirmed.html).toContain('letterina');
  expect(confirmed.html).toContain('foto');
  expect(confirmed.html).toContain('elenco dei regali');
  expect(confirmed.html).toContain('Rispondi a questa email');
  expect(req.html).not.toContain('foto o il testo della letterina');
 });
 it('stores demo requests, resets them on activation, and protects mailing',()=>{
  const sql=readFileSync('drizzle/migrations/0039_santa_demo_manual_board.sql','utf8');
  const publicFn=readFileSync('src/lib/santa-public.functions.ts','utf8');
  const adminFn=readFileSync('src/lib/santa-admin.functions.ts','utf8');
  const sender=readFileSync('src/lib/santa-mail.server.ts','utf8');
  const ui=readFileSync('src/routes/babbo-natale.organizzatori.tsx','utf8');
  expect(sql).toContain("mode text NOT NULL DEFAULT 'demo'");
  expect(sql).toContain("UPDATE public.santa_admin_settings SET mode='demo',requests_open=true");
  expect(sql).toContain("DELETE FROM public.santa_bookings WHERE mode='demo'");
  expect(sql).toContain('santa_board_save');
  expect(sql).toContain('santa_mail_outbox');
  expect(sql).toContain("AFTER INSERT OR UPDATE OF status");
  expect(publicFn).toContain("santaCreateRequest");
  expect(publicFn).toContain("requestId");
  expect(publicFn).toContain('privacy_accepted_at');
  expect(sender).toContain("if(b.mode==='demo')");
  expect(sender).toContain("santa_demo_mail_recipients");
  expect(sender).not.toContain("db.from('santa_admin_allowlist')");
  const allowlistSql=readFileSync('drizzle/migrations/0041_santa_demo_mail_recipients.sql','utf8');
  expect(allowlistSql).toContain('CREATE TABLE IF NOT EXISTS public.santa_demo_mail_recipients');
  expect(allowlistSql).toContain('ENABLE ROW LEVEL SECURITY');
  expect(allowlistSql).not.toContain('federico.rossi894@gmail.com');
  expect(publicFn).toContain('mailState');
  expect(readFileSync('src/routes/babbo-natale.tsx','utf8')).toContain("mailState==='accepted'");
  expect(adminFn).toContain('santaAdminBoardSave');
  expect(adminFn).toContain('santaAdminLocate');
  expect(adminFn).toContain('verifyPassword(data.password,verifier)');
  expect(ui).toContain('onDragStart');
  expect(ui).toContain('onDrop');
  expect(ui).toContain('Da assegnare');
  expect(ui).toContain('SantaRouteMap bookings={records}');
  expect(ui).toContain('Scarica Excel');
 });
 it('collects each child’s name, surname, nickname and age without asking for Santa letter in the first form',()=>{
  const page=readFileSync('src/routes/babbo-natale.tsx','utf8');
  const api=readFileSync('src/lib/santa-public.functions.ts','utf8');
  const admin=readFileSync('src/lib/santa-admin.functions.ts','utf8');
  const adminPage=readFileSync('src/routes/babbo-natale.organizzatori.tsx','utf8');
  const sql=readFileSync('drizzle/migrations/0040_santa_child_details_address_floor.sql','utf8');
  const privacy=readFileSync('src/routes/privacy.tsx','utf8');
  expect(page).toContain('Nome del genitore');
  expect(page).toContain('Cognome del genitore');
  expect(page).toContain('Piano *');
  expect(page).toContain('Citofono, scala, interno');
  expect(page).toContain('Quanti bambini parteciperanno?');
  expect(page).toContain('Soprannome (facoltativo)');
  expect(page).toContain('Età *');
  expect(page).toContain('Tradizioni di famiglia e informazioni per Babbo Natale');
  expect(page).toContain('bambiniDettagli:details()');
  expect(page).not.toContain('Carica la letterina');
  expect(api).toContain('bambiniDettagli:z.array(childSchema).min(1).max(8)');
  expect(api).toContain('bambini_dettagli:data.bambiniDettagli');
  expect(api).toContain('dettagli_accesso:data.dettagliAccesso');
  expect(admin).toContain('bambini_dettagli');
  expect(admin).toContain('piano');
  expect(adminPage).toContain('updateEditChild');
  expect(adminPage).toContain('santaChildrenLines(b)');
  expect(sql).toContain('ADD COLUMN IF NOT EXISTS bambini_dettagli jsonb');
  expect(privacy).toContain('nome e cognome, età e soprannome facoltativo');
  const legacy={...make(1),bambiniDettagli:null,piano:null,dettagliAccesso:null};
  expect(santaChildrenLines(legacy)).toEqual(legacy.bambini);
  expect(santaChildrenLines(make(1))[0]).toContain('Anna Rossi');
  expect(santaChildrenLines(make(1))[0]).toContain('Annie');
  expect(santaAddress(make(1))).toContain('Piano 2');
 });
 it('prepares safe checkout only for a confirmed booking and never charges in DEMO',()=>{
  const route=readFileSync('src/routes/babbo-natale.pagamento.tsx','utf8');
  const checkout=readFileSync('src/lib/santa-payment.functions.ts','utf8');
  const planning=readFileSync('drizzle/migrations/0042_santa_planning_checkout_status.sql','utf8');
  const page=readFileSync('src/routes/babbo-natale.tsx','utf8');
  const org=readFileSync('src/routes/babbo-natale.organizzatori.tsx','utf8');
  expect(page).toContain("id='santa-review'".replaceAll("'",'"'));
  expect(page).toContain("if(stage!=='review'&&stage!=='done')return");
  expect(page).toContain('requestAnimationFrame');
  expect(checkout).toContain("const origin=paymentOrigin(getRequest().url)");
  expect(checkout).toContain("c.mode!=='live'||!c.online_checkout_enabled");
  expect(checkout).toContain('santa_settle_online_payment');
  expect(route).toContain("mode==='demo'");
  expect(route).toContain('con carta');
  expect(route).not.toContain('PayPal');
  expect(route).toContain('Visualizza le coordinate bancarie');
  expect(planning).toContain('santa_confirm_planning');
  expect(planning).toContain('santa_payment_links');
  expect(planning).toContain("online_checkout_enabled boolean NOT NULL DEFAULT false");
  expect(org).toContain('Conferma planning e invia le email');
  expect(org).toContain('SANTA_VISIT_TIMES.map');
  expect(org).toContain('Pagato online');
  expect(org).toContain('Registra bonifico verificato');
 });
 it('rejects other origins but allows direct Lovable preview and official site',()=>{
  expect(santaOriginAllowed('https://natale.crimonza.org')).toBe(true);
  expect(santaOriginAllowed('https://id-preview--f6dd90ba-cd6d-4316-8b9b-58f8b12e499e.lovable.app')).toBe(true);
  expect(santaOriginAllowed('https://id-preview-1--f6dd90ba-cd6d-4316-8b9b-58f8b12e499e.lovable.app')).toBe(true);
  expect(santaOriginAllowed('https://malicious.lovable.app')).toBe(false);
  expect(santaOriginAllowed('https://natale.crimonza.org.evil.com')).toBe(false);
  expect(santaOriginAllowed(null)).toBe(false);
 });
});

 it('reconciles approved Santa PayPal orders only after webhook verification and never retries ambiguous emails',()=>{
  const pay=readFileSync('src/lib/payments.server.ts','utf8');
  const santa=readFileSync('src/lib/santa-payment.functions.ts','utf8');
  const admin=readFileSync('src/lib/santa-admin.functions.ts','utf8');
  expect(pay.indexOf('verification_status !== "SUCCESS"')).toBeLessThan(pay.indexOf('await reconcileSantaPaypalOrder'));
  expect(pay).toContain('!qaMode && (approved || event.event_type === "PAYMENT.CAPTURE.COMPLETED")');
  expect(santa).toContain(".eq('provider','paypal').eq('provider_id',orderId)");
  expect(santa).toContain('if(attempt)await reconcileSantaAttempt(attempt.id,approved)');
  expect(admin).toContain(".in('state',['queued','failed'])");
  expect(admin).toContain(".eq('state','failed')");
 });
