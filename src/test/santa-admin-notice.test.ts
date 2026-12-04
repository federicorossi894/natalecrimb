// @vitest-environment node
import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {santaAdminNoticeEmail} from '@/lib/santa-mail';
import {santaAdminNoticeUrl,santaLinkHash,SANTA_LINK_AGE,SANTA_NOTICE_RECIPIENT} from '@/lib/santa-admin-link';
import {sha256Hex} from '@/lib/volunteer-auth';
const token='a'.repeat(43);
describe('Santa booking organizer notice',()=>{
 it('uses a first-party fragment, a 24h credential and a separate hash namespace',async()=>{
  expect(SANTA_NOTICE_RECIPIENT).toBe('sabina.castronovo@lombardia.cri.it');
  expect(SANTA_LINK_AGE).toBe(86400);
  const url=new URL(santaAdminNoticeUrl(token));
  expect(url.origin).toBe('https://natale.crimonza.org');
  expect(url.pathname).toBe('/babbo-natale/organizzatori');
  expect(url.search).toBe('');
  expect(url.hash).toBe('#accesso='+token);
  expect(await santaLinkHash(token)).not.toBe(await sha256Hex(token));
  expect(await santaLinkHash(token)).toMatch(/^[0-9a-f]{64}$/);
  expect(()=>santaAdminNoticeUrl('invalid')).toThrow();
 });
 it('escapes user-controlled text, includes counters, rejects foreign links',()=>{
  const b={nome:'Mario',cognome:'Rossi',localita:'<script>alert(1)</script>',childrenCount:2,offerCents:0,active:3,pending:2};
  const mail=santaAdminNoticeEmail(b,santaAdminNoticeUrl(token));
  expect(mail.subject).toContain('3 richieste attive');
  expect(mail.html).toContain('Mario Rossi');
  expect(mail.html).toContain('2 da confermare');
  expect(mail.html).toContain('&lt;script&gt;');
  expect(mail.html).not.toContain('<script>');
  expect(mail.html).toContain('#accesso='+token);
  expect(()=>santaAdminNoticeEmail(b,'https://evil.example/#accesso='+token)).toThrow();
 });
 it('notifies only live, uses a unique claim, consumes separately hashed link with expiry, never turns off auth',()=>{
  const read=(p:string)=>readFileSync(p,'utf8');
  const notice=read('src/lib/santa-admin-notice.server.ts'),admin=read('src/lib/santa-admin.functions.ts'),pub=read('src/lib/santa-public.functions.ts'),ui=read('src/routes/babbo-natale.organizzatori.tsx');
  expect(notice).toContain("b?.mode!=='live'");
  expect(notice).toContain("claim.error.code==='23505'");
  expect(notice).toContain("if(state==='failed')");
  expect(notice).toContain('gmailQaIdentity');
  expect(notice).toContain('SANTA_NOTICE_RECIPIENT');
  expect(pub).toContain("booking.mode==='live'?import('./santa-admin-notice.server')");
  expect(admin).toContain("getRequestHeader('origin')!==SANTA_NOTICE_ORIGIN");
  expect(admin).toContain(".eq('token_hash',await santaLinkHash(data.token)).eq('email',SANTA_NOTICE_RECIPIENT)");
  expect(admin).toContain(".gt('expires_at',new Date().toISOString()).select('email').maybeSingle()");
  expect(admin).toContain("httpOnly:true,secure:true,sameSite:'lax'");
  expect(ui).toContain('window.history.replaceState');
 });
});
