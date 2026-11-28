import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {presidentHtml,type CasettaPresidentSnapshot} from '@/lib/casetta-report.server';
const sample:CasettaPresidentSnapshot={
 periodStart:'2026-11-21',periodEnd:'2026-11-28',
 days:[
  {date:'2026-11-21',totalCents:52600,productsCents:52600,donationCents:0,paperCents:52600,noRecords:false},
  {date:'2026-11-22',totalCents:0,productsCents:0,donationCents:0,paperCents:0,noRecords:true},
  {date:'2026-11-23',totalCents:18000,productsCents:18000,donationCents:0,paperCents:18000,noRecords:false},
  {date:'2026-11-24',totalCents:4400,productsCents:4400,donationCents:0,paperCents:0,noRecords:false},
  {date:'2026-11-25',totalCents:3500,productsCents:3200,donationCents:300,paperCents:0,noRecords:false},
  {date:'2026-11-26',totalCents:24900,productsCents:19100,donationCents:5800,paperCents:0,noRecords:false},
  {date:'2026-11-27',totalCents:14500,productsCents:11400,donationCents:3100,paperCents:0,noRecords:false},
  {date:'2026-11-28',totalCents:64000,productsCents:62400,donationCents:1600,paperCents:0,noRecords:false},
 ],
 products:[
  {id:'riso_500',label:'Riso 500 g',quantity:64,totalCents:32000},
  {id:'latta_panettone_pandoro',label:'Panettone in latta',quantity:20,totalCents:32000},
  {id:'tisana_metallo',label:'Tisana metallo',quantity:35,totalCents:28000},
  {id:'biscotti',label:'Biscotti',quantity:0,totalCents:0},
 ],
};
describe('report Presidente Casetta 2026',()=>{
 it('shows weekly products and donations with true 21–28 totals, not stocks',()=>{
  const html=presidentHtml(sample,'https://natale.crimonza.org/api/public/casetta-export?token='+'a'.repeat(64));
  expect(html).toContain('1819,00');
  expect(html).toContain('1711,00');
  expect(html).toContain('108,00');
  expect(html).toContain('Prima rendicontazione');
  expect(html).toContain('Riso 500 g');
  expect(html).toContain('Biscotti');
  expect(html).toContain('n.d.');
  expect(html).not.toContain('Magazzino · giacenze residue');
  expect(html).not.toContain('scorte da riconciliare');
  expect(html).toContain('Scarica Excel della casetta');
  expect(html).toContain('valido 7 giorni');
 });
 it('uses the usual internal cron report flow, not a new Gmail sender or CCN',()=>{
  const src=readFileSync('src/lib/casetta-report.server.ts','utf8');
  expect(src).toContain("const SENDER='natale@crimonza.org'");
  expect(src).toContain("const PRESIDENT='presidente@crimonza.org'");
  expect(src).toContain("['president',PRESIDENT]");
  expect(src).toContain("'casetta-'+audience+'-'+date");
  expect(src).toContain("audience==='stock'?AUDIT_BCC:undefined");
  expect(src).toContain("db.rpc('casetta_claim_report'");
  expect(src).toContain("db.rpc('casetta_finish_report'");
  const migration=readFileSync('drizzle/migrations/0045_casetta_president_reporting.sql','utf8');
  expect(migration).toContain("'finance','stock','president'");
  expect(migration).toContain('casetta_president_snapshot');
  expect(migration).toContain("s.mode='live'");
  expect(migration).toContain('casetta_preuse_sales');
  expect(migration).not.toContain('FROM public.casetta_paper_sale_lines');
 });
 it('presents current day prominently after the inaugural week, with cumulative totals',()=>{
  const next:CasettaPresidentSnapshot={...sample,periodEnd:'2026-11-29',days:[...sample.days,{
   date:'2026-11-29',totalCents:7000,productsCents:6500,donationCents:500,paperCents:0,noRecords:false}]};
  const html=presidentHtml(next,'https://natale.crimonza.org/');
  expect(html).toContain('Riepilogo della giornata');
  expect(html).toContain('1889,00');
  expect(html).toContain('Oggi, 2026-11-29');
  expect(html).toContain('70,00');
  expect(html).toContain('5,00');
 });
});
