/** Internal LIVE-only booking alert; no children's names, addresses or contact details in email. */
import {supabaseAdmin} from '@/integrations/supabase/client.server';
import {b64url,sha256Hex} from './volunteer-auth';
import {santaAdminNoticeUrl,santaLinkHash,SANTA_LINK_AGE,SANTA_NOTICE_RECIPIENT} from './santa-admin-link';
import {santaAdminNoticeEmail,SANTA_SENDER} from './santa-mail';
const db=supabaseAdmin as unknown as {from:(table:string)=>any};
const b64=(s:string)=>btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''));
type Outcome='accepted'|'failed'|'uncertain'|'suppressed'|'already_processed';
export async function deliverSantaAdminNotice(bookingId:string):Promise<Outcome>{
 // Read only the fields needed for the internal notice, never arbitrary supplied recipient/link.
 const [booking,allow,config]=await Promise.all([
  db.from('santa_bookings').select('id,mode,status,nome,cognome,localita,bambini,quota_offerta_cents').eq('id',bookingId).maybeSingle(),
  db.from('santa_admin_allowlist').select('enabled').eq('email',SANTA_NOTICE_RECIPIENT).maybeSingle(),
  db.from('santa_admin_settings').select('mode').eq('singleton',true).maybeSingle(),
 ]);
 if(booking.error||allow.error||config.error)return 'failed';
 const b=booking.data;
 if(b?.mode!=='live'||b.status==='annullata'||config.data?.mode!=='live'||!allow.data?.enabled)return 'suppressed';
 // A domain-separated, durable claim uses the existing private credential registry.
 // It is not a usable cookie or link, and prevents duplicate notices across network retries.
 const claimHash=await sha256Hex('santa-admin-notice-claim:v1:'+bookingId);
 const claim=await db.from('santa_admin_sessions').insert({
  token_hash:claimHash,email:SANTA_NOTICE_RECIPIENT,
  expires_at:new Date('2027-01-31T00:00:00+01:00').toISOString(),
 });
 if(claim.error)return claim.error.code==='23505'?'already_processed':'failed';
 await db.from('santa_admin_audit').insert({actor_email:SANTA_NOTICE_RECIPIENT,booking_id:bookingId,action:'booking_notice_started',changed:{channel:'gmail'}});
 let tokenHash:string|undefined;
 let providerAttempted=false;
 const finish=async(state:Outcome)=>{
  // Audit only the booking ID and outcome. Never store the raw link or customer details.
  await db.from('santa_admin_audit').insert({
   actor_email:SANTA_NOTICE_RECIPIENT,booking_id:bookingId,
   action:'booking_notice_'+state,changed:{channel:'gmail'},
  });
  if(state==='failed'){
   if(tokenHash)await db.from('santa_admin_sessions').delete().eq('token_hash',tokenHash);
   // Definitive failure can be retried; uncertain/accepted must never be duplicated.
   await db.from('santa_admin_sessions').delete().eq('token_hash',claimHash);
  }
  return state;
 };
 try{
  const [active,pending]=await Promise.all([
   db.from('santa_bookings').select('id',{count:'exact',head:true}).eq('mode','live').neq('status','annullata'),
   db.from('santa_bookings').select('id',{count:'exact',head:true}).eq('mode','live').eq('status','richiesta'),
  ]);
  if(active.error||pending.error)return await finish('failed');
  const key=process.env['GOOGLE_MAIL_API_KEY_1'],auth=process.env['LOVABLE_API_KEY'];
  if(!key||!auth)return await finish('failed');
  const {gmailQaIdentity}=await import('./demo-email-qa.server');
  if(!(await gmailQaIdentity()))return await finish('failed');
  // 256-bit random token; the database stores only a domain-separated hash.
  const token=b64url(crypto.getRandomValues(new Uint8Array(32)));
  tokenHash=await santaLinkHash(token);
  const link=await db.from('santa_admin_sessions').insert({
   token_hash:tokenHash,email:SANTA_NOTICE_RECIPIENT,
   expires_at:new Date(Date.now()+SANTA_LINK_AGE*1000).toISOString(),
  });
  if(link.error)return await finish('failed');
  const mail=santaAdminNoticeEmail({
   nome:b.nome,cognome:b.cognome,localita:b.localita,childrenCount:b.bambini.length,
   offerCents:b.quota_offerta_cents,active:active.count??0,pending:pending.count??0,
  },santaAdminNoticeUrl(token));
  const raw=b64url(new TextEncoder().encode([
   'From: Croce Rossa Monza Natale <'+SANTA_SENDER+'>',
   'To: <'+SANTA_NOTICE_RECIPIENT+'>',
   'Subject: =?UTF-8?B?'+b64(mail.subject)+'?=',
   'Message-ID: <santa-admin-notice-'+bookingId+'@crimonza.org>',
   'MIME-Version: 1.0','Content-Type: text/html; charset="UTF-8"',
   'Content-Transfer-Encoding: base64','',b64(mail.html),
  ].join('\r\n')));
  providerAttempted=true;
  const response=await fetch('https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send',{
   method:'POST',
   headers:{Authorization:'Bearer '+auth,'X-Connection-Api-Key':key,'Content-Type':'application/json'},
   body:JSON.stringify({raw}),signal:AbortSignal.timeout(15000),
  });
  if(!response.ok)return await finish(response.status>=500?'uncertain':'failed');
  const result=await response.json() as {id?:string};
  return await finish(result.id?'accepted':'uncertain');
 }catch{return await finish(providerAttempted?'uncertain':'failed').catch(()=> 'uncertain');}
}
