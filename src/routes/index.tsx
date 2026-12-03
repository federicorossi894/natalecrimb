import { seoHead, PUBLIC_SEO } from '@/lib/seo';
import { ONLINE_GIFT, ONLINE_OPTIONS } from "@/lib/site-experience";
import { CAMPAIGN } from "@/lib/campaign";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Gift, Award, Store, Heart, MapPin } from "lucide-react";
import hero from "@/assets/hero-piazza.jpg";
import { Shell } from "@/components/xmas/Shell";
import { Snow } from "@/components/xmas/Snow";
import { GiftBox } from "@/components/xmas/GiftBox";
import { useUnwrap } from "@/hooks/use-unwrap";
import { SantaChimneySection } from "@/components/xmas/SantaChimney";
import { PROJECTS } from "@/lib/data";
import { CASETTA } from "@/lib/casetta";
import { CasettaPoster } from "@/components/xmas/CasettaMedia";
import { Button } from '@/components/ui/button';

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => seoHead('/', PUBLIC_SEO['/'], { image: true }),
  component: Home,
});

function GiftOpening({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setOpen(true), 250), b = setTimeout(onDone, 1250);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [onDone]);
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-background/90 backdrop-blur-md">
      <GiftBox project={PROJECTS[0] as (typeof PROJECTS)[number]} open={open} className="animate-rise w-56" />
    </div>
  );
}


// Midnight in Monza at the end of 6 December 2026 (CET).
const REGALO_SOSPESO_END = Date.parse("2026-12-07T00:00:00+01:00");

function useRegaloSospesoVisible() {
  const [visible, setVisible] = useState(() => Date.now() < REGALO_SOSPESO_END);
  useEffect(() => {
    const remaining = REGALO_SOSPESO_END - Date.now();
    setVisible(remaining > 0);
    if (remaining <= 0) return;
    const timeout = window.setTimeout(() => setVisible(false), remaining);
    return () => window.clearTimeout(timeout);
  }, []);
  return visible;
}

function RegaloSospeso() {
  return (
    <section id="regalo-sospeso" aria-labelledby="regalo-sospeso-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-6 sm:pt-10">
      <div className="relative isolate overflow-hidden rounded-[2rem] border border-gold/40 bg-gradient-to-br from-[#fff5e5] to-[#f9e4d5] p-6 text-[#35251f] shadow-deep sm:p-10">
        <Gift className="pointer-events-none absolute -right-8 -top-12 -z-10 h-56 w-56 rotate-12 text-[#aa172b]/[0.07]" aria-hidden />
        <div className="grid items-center gap-7 md:grid-cols-[1.15fr_1fr] md:gap-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#a7192c] px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-white">
              <CalendarDays className="h-4 w-4" aria-hidden /> Domenica 6 dicembre
            </p>
            <h2 id="regalo-sospeso-title" className="mt-4 font-display text-4xl leading-tight text-[#a7192c] sm:text-5xl">Il Regalo Sospeso</h2>
            <p className="mt-2 font-display text-xl sm:text-2xl">Un piccolo gesto, un grande sorriso.</p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed sm:text-base">Domenica porta un regalo alla Casetta di Natale di CRI Monza: un pensiero per chi sta vivendo un momento di difficoltà, per regalare calore, gioia e un sorriso.</p>
            <p className="mt-4 flex items-start gap-2 text-sm font-semibold">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#a7192c]" aria-hidden />
              Piazza San Paolo, Monza · accanto alla giostra
            </p>
            <Link to="/casetta" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#a7192c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#851323] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a7192c]">
              Scopri la Casetta <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="rounded-3xl border border-[#a7192c]/15 bg-white/60 p-5 sm:p-6">
            <h3 className="font-display text-2xl text-[#a7192c]">Cosa puoi donare?</h3>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {[
                { icon: "🧸", label: "Giocattoli per bambini" },
                { icon: "🧣", label: "Sciarpe e cappelli" },
                { icon: "🧤", label: "Guanti e calze" },
                { icon: "👕", label: "Tute e felpe" },
              ].map(({ icon, label }) => (
                <li key={label} className="flex flex-col gap-1 rounded-2xl bg-white/85 p-3 text-sm font-medium sm:flex-row sm:items-center sm:gap-3">
                  <span className="text-2xl" aria-hidden>{icon}</span>{label}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#a7192c]">
              <Heart className="h-5 w-5 shrink-0" aria-hidden /> Perché il Natale è per tutti!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Home() {
  const showRegaloSospeso = useRegaloSospesoVisible();
  const [opening, setOpening] = useState(false);
  const nav = useNavigate();
  const { opening: unwrapping, unwrap } = useUnwrap();
  const toGifts = useCallback(() => nav({ to: "/regali" }), [nav]);
  return (
    <Shell>
      {opening && <GiftOpening onDone={toGifts} />}
      <section className="relative isolate -mt-px min-h-[74svh] overflow-hidden">
        <img src={hero} alt="Monza illuminata per Natale" width={1088} height={1440} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/40 via-background/30 to-background" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/80 via-background/20 to-transparent" />
        <Snow count={50} />
        <div className="mx-auto flex min-h-[74svh] max-w-6xl flex-col justify-end px-5 pb-20 pt-16 sm:justify-center">
          <p className="animate-rise text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Croce Rossa Italiana – Comitato di Monza{!ONLINE_GIFT && " · Piazza San Paolo"}</p>
          <h1 className="animate-rise mt-4 max-w-2xl font-display text-[2.9rem] leading-[0.98] sm:text-7xl" style={{ animationDelay: "0.1s" }}>
            {ONLINE_GIFT ? <>Quest’anno regala qualcosa <em className="text-gold not-italic">che non si scarta.</em></> : <>Questo Natale, scegli cosa <em className="text-gold not-italic">regalare</em> a Monza.</>}
          </h1>
          <p className="animate-rise mt-5 max-w-md text-lg text-foreground/85" style={{ animationDelay: "0.2s" }}>
            {ONLINE_GIFT ? "Fai un regalo solidale a qualcuno che ami. Scegli uno dei quattro progetti CRI, accendi una pallina sull’albero digitale, crea una cartolina e condividila. Da 5 €." : CAMPAIGN.demo || CAMPAIGN.livePayments ? "Scegli una causa e dona a Croce Rossa Italiana — Comitato di Monza, anche con 5 €. Il tuo gesto diventa un addobbo sull’Albero di Monza: puoi dedicarlo a chi vuoi." : "Scopri i progetti di Croce Rossa Italiana — Comitato di Monza. Le donazioni online saranno disponibili dopo l’attivazione dei pagamenti."}
          </p>
          <div className="animate-rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.3s" }}>
            <Button onClick={() => setOpening(true)} className="group h-auto rounded-full px-7 py-4 text-base shadow-deep transition hover:scale-[1.03]">
              <Gift className="h-5 w-5" /> {ONLINE_GIFT ? "Regala a qualcuno" : "Scarta i regali"}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Button>
            <Link to="/albero" className="glass rounded-full px-5 py-4 text-sm font-medium">L'Albero di Monza</Link>
          </div>
          {showRegaloSospeso && (
            <a href="#regalo-sospeso" className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-background/80 px-4 py-2 text-sm font-semibold text-gold backdrop-blur-sm transition hover:bg-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
              <Gift className="h-4 w-4" aria-hidden /> 6 dicembre · Regalo Sospeso <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          )}
        </div>
      </section>

      {showRegaloSospeso && <RegaloSospeso />}

      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Quattro regali, un gesto solidale</p>
        <h2 className="mt-3 max-w-xl font-display text-3xl sm:text-5xl">Ogni regalo diventa un addobbo sull'Albero di Monza.</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-10 lg:grid-cols-4">
          {PROJECTS.map((p) => (
            <Link key={p.id} to="/regali/$id" params={{ id: p.id }} onClick={unwrap(p.id)} className="gift-trigger group rounded-3xl text-center outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Apri il regalo ${p.title}`}>
              <GiftBox project={p} open={unwrapping === p.id} className="mx-auto w-full max-w-[210px]" />
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-gold">{p.kicker}</p>
              <p className="mt-1 font-display text-xl leading-tight sm:text-2xl">{p.title}</p>
            </Link>
          ))}
        </div>
        <ol className="mt-14 grid gap-3 sm:grid-cols-3">
          {[
            { n: "1", t: "Scegli un regalo", d: "Quattro progetti di Croce Rossa Monza." },
            { n: "2", t: "Dona in pochi tocchi", d: ONLINE_GIFT ? "Da 5 €. Scegli il tuo contributo." : CAMPAIGN.volunteerCashDonations ? "Bastano 5 €. Online o alla casetta." : CAMPAIGN.livePayments ? "Bastano 5 €. Online." : "Pagamenti online in attivazione." },
            { n: "3", t: "Accendi l'Albero di Monza", d: "Il tuo regalo diventa un addobbo. Puoi dedicarlo a chi vuoi." },
          ].map((s) => (
            <li key={s.n} className="glass flex items-start gap-4 rounded-2xl p-5">
              <span className="font-display text-4xl leading-none text-gold">{s.n}</span>
              <span><span className="block font-display text-lg">{s.t}</span><span className="text-sm text-muted-foreground">{s.d}</span></span>
            </li>
          ))}
        </ol>
      </section>

      {ONLINE_GIFT && <section className="mx-auto max-w-6xl px-4 py-6" aria-label="Il Natale da condividere">
        <div className="grid gap-8 sm:grid-cols-3">
          {ONLINE_OPTIONS.calendar && <div>
            <CalendarDays className="h-6 w-6 text-gold" aria-hidden />
            <h2 className="mt-3 font-display text-2xl">Calendario della Gentilezza</h2>
            <p className="mt-2 text-sm text-muted-foreground">24 finestrelle digitali, un piccolo gesto al giorno dal 1° al 24 dicembre. A casa, a scuola, con chi ami.</p>
            <Link to="/calendario" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold">Apri il calendario <ArrowRight className="h-4 w-4" /></Link>
          </div>}
          {ONLINE_OPTIONS.children && <div>
            <Award className="h-6 w-6 text-gold" aria-hidden />
            <h2 className="mt-3 font-display text-2xl">Accademia dei Piccoli Volontari</h2>
            <p className="mt-2 text-sm text-muted-foreground">Tre missioni per imparare ad aiutare e un attestato scaricabile. Per bambini dai 6 ai 12 anni.</p>
            <Link to="/piccoli-volontari" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold">Scopri le missioni <ArrowRight className="h-4 w-4" /></Link>
          </div>}
          <div>
            <Store className="h-6 w-6 text-gold" aria-hidden />
            <h2 className="mt-3 font-display text-2xl">La casetta di Natale</h2>
            <p className="mt-2 text-sm text-muted-foreground">Sapori e regali solidali in Piazza San Paolo, Monza. Dal {CASETTA.from} al {CASETTA.until}, vendita alla casetta.</p>
            <Link to="/casetta" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold">Guarda la vetrina <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>}

      {!ONLINE_GIFT && <section className="mx-auto max-w-6xl px-4">
        <div className="glass grid gap-6 overflow-hidden rounded-[2rem] p-6 sm:grid-cols-2 sm:p-10">
          <div className="flex flex-col items-start gap-5 lg:flex-row">
            {/* Official poster appears here only once the original file is attached; nothing is drawn in its place. */}
            <Link to="/casetta" className="w-44 shrink-0 lg:w-36" aria-label="La casetta di Natale · Sapori e regali solidali">
              <CasettaPoster placeholder={false} />
            </Link>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">La casetta di Natale · dal {CASETTA.from} al {CASETTA.until}</p>
              <h3 className="mt-3 font-display text-3xl">Vieni a trovarci alla casetta in Piazza San Paolo.</h3>
              <p className="mt-3 text-muted-foreground">Cioccolato, tisane, regali e panettone. Il Natale ha un sapore ancora più buono quando lo condividi.</p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                <Link to="/casetta" className="inline-flex items-center gap-2 font-semibold text-gold">Sapori e regali solidali <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/piazza" className="inline-flex items-center gap-2 font-semibold text-foreground/80">Cosa succede oggi <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </div>
          <Link to="/albero" className="relative rounded-3xl bg-primary p-6 text-primary-foreground">
            <p className="text-xs uppercase tracking-widest opacity-80">Il cuore della campagna</p>
            <p className="mt-2 font-display text-3xl">Fai crescere l'Albero di Monza</p>
            <p className="mt-2 text-sm opacity-90">Ogni regalo aggiunge una luce, un ramo, una storia.</p>
            <ArrowRight className="mt-6 h-5 w-5" />
          </Link>
        </div>
      </section>

      }
      {CAMPAIGN.santaHomeVisitsVisible && <SantaChimneySection />}
    </Shell>
  );
}
