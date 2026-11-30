import {createFileRoute,Link} from '@tanstack/react-router';
import {useServerFn} from '@tanstack/react-start';
import {useEffect,useState} from 'react';
import {CreditCard,Heart,LockKeyhole,Mail,CheckCircle2,Clock3,ShieldCheck,Pencil,Copy,ChevronDown} from 'lucide-react';
import {Shell} from '@/components/xmas/Shell';
import {santaPaymentDetails,santaStartCheckout,santaCheckCheckout,santaUpdateAmount} from '@/lib/santa-payment.functions';
export const Route=createFileRoute('/babbo-natale/pagamento')({
 staticData:{sitemap:false},
 validateSearch:(search:Record<string,unknown>)=>({
  token:typeof search['token']==='string'?search['token']:'',
  ritorno:search['ritorno']==='1',
 }),
 head:()=>({meta:[
  {title:'Contributo Babbo Natale · Croce Rossa Monza'},
  {name:'robots',content:'noindex,nofollow,noarchive'},
  {name:'referrer',content:'no-referrer'},
 ]}),
 component:Pagamento,
});
type Details={nome:string;amountCents:number;paidCents:number;time:string;
 state:string;mode:'demo'|'live';onlineEnabled:boolean;
 bank:{iban:string;holder:string;name:string};bankReference:string};
const money=(c:number)=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(c/100);
function Pagamento(){
 const {token,ritorno}=Route.useSearch();
 const get=useServerFn(santaPaymentDetails),start=useServerFn(santaStartCheckout),
  check=useServerFn(santaCheckCheckout),updateAmount=useServerFn(santaUpdateAmount);
 const [info,setInfo]=useState<Details|null>(null),[error,setError]=useState('');
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 const [editing,setEditing]=useState(false),[amountDraft,setAmountDraft]=useState('');
 const [bankOpen,setBankOpen]=useState(false),[copied,setCopied]=useState('');
 useEffect(()=>{let alive=true;
  get({data:{token}}).then(async d=>{
   if(!alive)return;
   setInfo(d);setAmountDraft(String(d.amountCents/100));setLoading(false);
   if(ritorno&&d.mode==='live'&&d.onlineEnabled){
    try{
     const verified=await check({data:{token,capture:true}});
     if(alive)setInfo({...d,state:verified.state});
    }catch{if(alive)setError('Pagamento da verificare: contatta gli organizzatori prima di riprovare.');}
   }
  }).catch(()=>{if(alive){setError('Non riusciamo a trovare questa richiesta. Contatta gli aiutanti di Babbo Natale.');setLoading(false);}});
  return()=>{alive=false;};
 },[token,ritorno,get,check]);
 const pay=async(provider:'paypal'|'sumup')=>{
  if(busy||editing||!info?.onlineEnabled||info.amountCents<=0)return;
  setBusy(true);setError('');
  try{const r=await start({data:{token,provider}});window.location.assign(r.url);}
  catch(e){setError(e instanceof Error?e.message:'Pagamento non disponibile.');setBusy(false);}
 };
 const changeAmount=async()=>{
  if(!info||busy)return;
  const value=Number(amountDraft.trim().replace(',','.'));
  if(!Number.isFinite(value)||!/^\d+(?:[.,]\d{1,2})?$/.test(amountDraft.trim())||value<0||value>1000){
   setError('Inserisci un importo valido tra 0 e 1.000 €.');return;
  }
  setBusy(true);setError('');
  try{
   const updated=await updateAmount({data:{token,amountEuros:value}});
   setInfo(previous=>previous?{...previous,amountCents:updated.amountCents}:previous);
   setAmountDraft(String(updated.amountCents/100));setEditing(false);
  }catch(e){setError(e instanceof Error?e.message:'Non è stato possibile modificare l’importo.');}
  finally{setBusy(false);}
 };
 const copy=async(value:string,label:string)=>{
  try{await navigator.clipboard.writeText(value);setCopied(label+' copiata.');}
  catch{setCopied('Seleziona e copia il valore mostrato.');}
 };
 const paid=info?.state==='pagato_online'||info?.state==='pagato_bonifico';
 const canEdit=!!info&&!paid&&info.state==='da_pagare';
 return <Shell hidePiazzaPill>
  <section className="mx-auto max-w-2xl px-4 pb-24 pt-10">
   <Link to="/babbo-natale" className="text-sm text-gold underline">← Babbo Natale a domicilio</Link>
   {info?.mode==='demo'&&<div className="mt-6 rounded-2xl border border-gold bg-gold/15 px-4 py-3 text-center text-sm font-bold tracking-widest">DEMO</div>}
   <div className="glass-strong mt-7 overflow-hidden rounded-[2rem] shadow-deep">
    <div className="bg-burgundy px-6 py-9 text-center sm:px-10">
     <Heart className="mx-auto h-9 w-9 text-gold"/>
     <p className="mt-4 text-xs font-bold uppercase tracking-widest text-gold">Il Natale che fa bene</p>
     <h1 className="mt-2 font-display text-4xl">Un piccolo gesto, una grande magia.</h1>
     <p className="mt-3 text-sm text-foreground/80">La visita è confermata. Se vuoi, sostieni le nostre attività con una donazione libera.</p>
    </div>
    <div className="space-y-6 p-6 sm:p-9">
     {loading&&<p>Recupero i dettagli della tua visita…</p>}
     {error&&<p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm">{error}</p>}
     {info&&<>
      <div className="rounded-2xl border border-gold/30 bg-gold/10 p-5 text-center">
       <p className="text-xs uppercase tracking-wider text-muted-foreground">La visita di {info.nome} · 24 dicembre · ore {info.time}</p>
       <p className="mt-2 font-display text-4xl tabular-nums">{money(info.amountCents)}</p>
       <p className="mt-1 text-xs text-muted-foreground">{info.amountCents>0?'Offerta indicata nella prenotazione, modificabile prima del pagamento':'Nessuna offerta indicata. Puoi scegliere se e quanto donare.'}</p>
       {canEdit&&!editing&&<button type="button" onClick={()=>{setEditing(true);setError('');}}
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/50 px-4 py-2 text-xs font-semibold text-gold">
        <Pencil className="h-3.5 w-3.5"/> {info.amountCents>0?'Modifica importo':'Scegli quanto donare'}</button>}
       {canEdit&&editing&&<div className="mx-auto mt-5 max-w-xs rounded-2xl border border-gold/35 bg-background/85 p-4 text-left">
        <label className="text-sm font-semibold" htmlFor="santa-edit-amount">Nuova offerta (€)</label>
        <input id="santa-edit-amount" type="number" inputMode="decimal" min={0} max={1000} step={0.01}
         value={amountDraft} onChange={e=>setAmountDraft(e.target.value)}
         className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-base"/>
        <p className="mt-2 text-xs text-muted-foreground">Offerta libera e facoltativa. Non modificabile dopo l’avvio del pagamento.</p>
        <div className="mt-4 flex flex-wrap gap-2">
         <button type="button" disabled={busy} onClick={()=>void changeAmount()}
          className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50">Salva importo</button>
         <button type="button" disabled={busy} onClick={()=>{setEditing(false);setAmountDraft(String(info.amountCents/100));setError('');}}
          className="rounded-full border px-4 py-2 text-xs font-semibold">Annulla</button>
        </div>
       </div>}
      </div>
      {paid?<div className="flex items-center gap-3 rounded-2xl bg-green-500/10 p-5 text-sm">
       <CheckCircle2 className="h-7 w-7 text-green-600"/><strong>Contributo ricevuto. Grazie per il tuo sostegno!</strong>
      </div>:<>
       <div>
        <h2 className="font-display text-2xl">Sostienici, se lo desideri</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{info.amountCents>0?<>Puoi donare <strong>{money(info.amountCents)}</strong> con carta o PayPal.</>:'Se desideri donare, scegli prima un importo. La visita non dipende dal contributo.'}</p>
       </div>
       <div className="space-y-3">
        <button type="button" disabled={!info.onlineEnabled||busy||editing||info.amountCents<=0} onClick={()=>void pay('sumup')}
         className="flex w-full items-center gap-3 rounded-2xl border border-gold/40 bg-primary px-5 py-4 text-left font-semibold text-primary-foreground disabled:opacity-60">
         <CreditCard className="h-6 w-6 shrink-0"/><span className="flex-1">Paga {money(info.amountCents)} con carta
          <small className="mt-1 block text-xs font-normal opacity-80">Apple Pay e Google Pay, se disponibili nel checkout</small></span>
         <LockKeyhole className="h-5 w-5"/>
        </button>
        <button type="button" disabled={!info.onlineEnabled||busy||editing||info.amountCents<=0} onClick={()=>void pay('paypal')}
         className="flex w-full items-center gap-3 rounded-2xl border border-gold/40 bg-background px-5 py-4 text-left font-semibold disabled:opacity-60">
         <Heart className="h-6 w-6 shrink-0 text-gold"/><span className="flex-1">Paga {money(info.amountCents)} con PayPal
          <small className="mt-1 block text-xs font-normal text-muted-foreground">Pagamento online protetto</small></span>
        </button>
       </div>
       <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
        <button type="button" disabled={info.amountCents<=0||editing} onClick={()=>{setBankOpen(x=>!x);setCopied('');}} aria-expanded={bankOpen}
         aria-controls="santa-bank-details" className="flex w-full items-center gap-3 text-left">
         <Mail className="h-5 w-5 shrink-0 text-gold"/>
         <span className="flex-1"><strong>Preferisci fare un bonifico?</strong>
          <span className="mt-1 block text-xs text-muted-foreground">Visualizza le coordinate bancarie e la causale della tua prenotazione</span>
         </span>
         <ChevronDown className={'h-5 w-5 text-gold transition-transform '+(bankOpen?'rotate-180':'')}/>
        </button>
        {bankOpen&&info.amountCents>0&&!editing&&<div id="santa-bank-details" className="mt-5 space-y-4 border-t border-border pt-5">
         {([
          ['Beneficiario',info.bank.holder],
          ['IBAN',info.bank.iban],
          ['Banca',info.bank.name],
          ['Importo',money(info.amountCents)],
          ['Causale',info.bankReference],
         ] as const).map(([label,value])=><div key={label} className="rounded-xl bg-secondary/45 p-3">
          <div className="flex items-center justify-between gap-2">
           <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
           {(label==='IBAN'||label==='Causale')&&<button type="button"
            onClick={()=>void copy(value,label)} aria-label={'Copia '+label}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold"><Copy className="h-3.5 w-3.5"/> Copia</button>}
          </div>
          <p className="mt-1 break-all text-sm font-medium leading-relaxed">{value}</p>
         </div>)}
         {copied&&<p role="status" className="text-xs text-gold">{copied}</p>}
         <p className="text-sm leading-relaxed text-muted-foreground">Se desideri donare tramite bonifico, indica la causale riportata. Gli organizzatori registreranno il bonifico dopo aver verificato l'accredito sul conto.</p>
         {info.mode==='demo'&&<p className="text-xs font-semibold text-amber-600">Questa è una prova: non effettuare bonifici reali.</p>}
        </div>}
       </div>
       {!info.onlineEnabled&&<p className="rounded-xl border border-gold/40 p-4 text-sm">
        {info.mode==='demo'
         ?'Il checkout è visibile per il collaudo, ma non effettua addebiti.'
         :'I pagamenti online saranno disponibili dopo la verifica finale del servizio. Per informazioni scrivici a sabina.castronovo@lombardia.cri.it.'}
       </p>}
       {info.state==='in_verifica'&&<div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock3 className="h-5 w-5"/> Un pagamento potrebbe essere in verifica: non effettuarne un secondo.</div>}
      </>}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
       <ShieldCheck className="h-5 w-5 text-gold"/> Nessun numero di carta viene raccolto dal sito di Croce Rossa Monza.
      </div>
     </>}
    </div>
   </div>
  </section>
 </Shell>;
}
