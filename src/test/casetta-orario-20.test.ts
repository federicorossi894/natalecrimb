import { afterEach,describe,expect,it,vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { casettaCloseHour,dispatchCasettaReports,romeClock } from '@/lib/casetta-report.server';

const migration=readFileSync('drizzle/migrations/0028_casetta_orario_09_20_dal_9_dic.sql','utf8');
/** Mirrors the database gates: sale allowed, report allowed, for a UTC instant. */
function gates(iso:string){
 const {date,hour}=romeClock(new Date(iso));
 const close=casettaCloseHour(date);
 return {date,sale:hour>=9&&hour<close,report:hour>=close};
}

describe('Casetta register closes at 20:00 from 9 December 2026',()=>{
 afterEach(()=>{vi.useRealTimers();});
 it('keeps the 19:00 close up to 8 December and uses 20:00 from 9 December',()=>{
  expect(casettaCloseHour('2026-11-24')).toBe(19);
  expect(casettaCloseHour('2026-12-08')).toBe(19);
  expect(casettaCloseHour('2026-12-09')).toBe(20);
  expect(casettaCloseHour('2027-01-06')).toBe(20);
 });
 it('accepts sales at 18:59, 19:00 and 19:59 and refuses them at 20:00 on the new dates',()=>{
  expect(gates('2026-12-09T17:59:00Z')).toEqual({date:'2026-12-09',sale:true,report:false});
  expect(gates('2026-12-09T18:00:00Z')).toEqual({date:'2026-12-09',sale:true,report:false});
  expect(gates('2026-12-09T18:59:59Z')).toEqual({date:'2026-12-09',sale:true,report:false});
  expect(gates('2026-12-09T19:00:00Z')).toEqual({date:'2026-12-09',sale:false,report:true});
  expect(gates('2026-12-09T07:59:00Z').sale).toBe(false);
 });
 it('does not reopen 8 December: closed and reportable from 19:00 as before',()=>{
  expect(gates('2026-12-08T17:59:00Z')).toEqual({date:'2026-12-08',sale:true,report:false});
  expect(gates('2026-12-08T18:00:00Z')).toEqual({date:'2026-12-08',sale:false,report:true});
  expect(gates('2026-12-08T18:45:00Z').sale).toBe(false);
 });
 it('holds the daily reports until the register has closed',async()=>{
  vi.useFakeTimers({now:new Date('2026-12-09T18:30:00Z')});
  await expect(dispatchCasettaReports()).resolves.toEqual({date:'2026-12-09',status:'before_close'});
 });
 it('moves every database gate to the dated close without touching stored data',()=>{
  expect(migration).toContain("WHEN _day >= DATE '2026-12-09' THEN time '20:00' ELSE time '19:00'");
  for(const name of ['casetta_record_sale','casetta_catalog','casetta_claim_report','casetta_create_export','casetta_inventory_snapshot'])
   expect(migration).toContain("'"+name+"'");
  expect(migration).toContain('Expected 7 Casetta functions (3 checkout signatures)');
  expect(migration).toContain('did not apply cleanly');
  expect(migration).toContain('::time<public.casetta_close_time(_day)');
  expect(migration).toContain("REVOKE ALL ON FUNCTION public.casetta_close_time(date) FROM PUBLIC, anon, authenticated");
  expect(migration).not.toMatch(/\b(INSERT|UPDATE|DELETE|TRUNCATE|DROP|cron\.)/i);
 });
 it('shows the new hours on the register only, not on the public market page',()=>{
  const ui=readFileSync('src/routes/cassa.tsx','utf8');
  expect(ui).not.toContain('19:00');
  expect(ui).toContain('Orario 09:00–20:00');
  expect(readFileSync('docs/CASETTA_CASSA_ATTIVAZIONE.md','utf8')).toContain('*/2 8-19 * 11,12 *');
 });
});
