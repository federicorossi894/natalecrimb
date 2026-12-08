# Cassa Casetta · CRI Monza (novembre 2026)

## Utilizzo
- URL: **https://natale.crimonza.org/cassa**. Nessun QR, codice, login o area amministrativa.
- **Dal 9 dicembre 2026 la cassa è aperta 09:00–20:00 ora italiana** (migrazione `0028_casetta_orario_09_20_dal_9_dic`): vendite, flag del catalogo, report/export e taglio delle conte fisiche usano `casetta_close_time(giorno)`, che resta 19:00 per le date fino all'8 dicembre. Il job `natale-2026-casetta-automation` gira `*/2 8-19 * 11,12 *` (UTC), quindi i report partono dalle 20:00. Le righe seguenti descrivono l'orario storico 09:00–19:00.
- La cassa accetta vendite solo **09:00–19:00 ora italiana**, con blocco nel database; **dalle 19:00 fino alle 08:59:59** le nuove vendite vengono rifiutate, anche se la pagina è rimasta aperta sul telefono. **Fuori orario, lo stesso link `/cassa` mostra un'anteprima consultabile:** prodotti selezionabili, riepilogo, donazione extra e scelta pagamento, ma tasto di conferma disabilitato e nessuna modifica al database. È una vista per preparare istruzioni e formare volontari, non una modalità DEMO che salva ordini. Il sito non verifica la presenza fisica in Casetta: durante l'orario autorizzato il link funziona da qualunque luogo.
- Il volontario può scegliere i prodotti normalmente, oppure toccare il pulsante **DONAZIONE** per inserire un importo libero **senza acquistare nulla**; la conferma richiede sempre nome, cognome, e **Contanti oppure POS**. Con prodotti selezionati rimane anche la possibilità **Donazione extra? NO / SÌ** nel riepilogo. Il POS è fisico, senza integrazione online. Nessuno dei due metodi è preselezionato; senza scelta la registrazione è bloccata. Anche l'API e la funzione SQL rifiutano un metodo assente o non valido.
- Con **SÌ** inserisce **solo la cifra aggiuntiva** in euro (virgola decimale ammessa), non l'importo totale: panettone 14 €, cliente lascia 20 € → donazione extra 6 €, **totale da incassare 20 €**. Con NO la donazione è zero. La vendita resta un solo pagamento; il database conserva `extra_donation_cents` separatamente dai prodotti.
- La donazione extra **non è un prodotto**: non altera listino, quantità vendute o magazzino. L'incasso e il POS/contante comprendono invece la cifra totale effettivamente ricevuta. Per mantenere il vincolo della cassa il totale della singola operazione non può superare 1.000 €.
- Nome e cognome del cliente restano obbligatori e devono coincidere con il blocchetto delle offerte. **Il campo email, la scelta di ricevere una ricevuta e i ringraziamenti automatici sono nascosti e disattivati** dal 23/11, senza cancellare il codice: potranno essere riabilitati esplicitamente in futuro.
- Il registro cartaceo storico viene importato come totale aggregato e non genera ricevute individuali. La cassa non è un registratore fiscale; il POS va effettivamente incassato sul terminale e il contante va riconciliato.
- Chiunque conosca l'URL può registrare vendite: limitazioni anti-abuso e assenza dalla sitemap riducono il rischio, **non garantiscono che sia solo per volontari**.

## Listino digitale provvisorio (prezzi da confermare con Guido)
| Prodotto | Euro |
|---|---:|
| Panettone cartone | 14 |
| Panettone in latta | 16 |
| Pandoro | 16 (provvisorio) |
| Cioccolatini | 7 |
| Tisana etica (cartone) | 5 |
| Riso 500 g | 5 |
| Riso sacchetto (1 kg) | 8 |
| Tè verde / rosso | 5 |
| Bastoncino di zucchero | 3 |
| Borraccia termica | 10 |
| Tisana metallo | 8 |
| Tazza CRI | 10 |
| Biscotti | 5 |

Modifiche al listino solo via SQL/codice, nessuna pagina amministrativa.

## Catalogo e scorte ricevute il 26 novembre 2026

Dalle due comunicazioni di Michela sono stati inseriti direttamente nel catalogo e nel database:

| Voce attuale | Prezzo | Giacenza registrata | Tipo di dato |
|---|---:|---:|---|
| Tisana metallo | 8 € | 96 | Stima provvisoria comunicata |
| Tisana etica (cartone) | 5 € | **5** | **Conteggio attuale**, comunicati circa 4–5 |
| Riso sacchetto (1 kg) | 8 € | Invariata (storico SKU `riso_1000`) | Solo cambio confezione/nome |
| Tazza CRI | 10 € | 20 | Disponibilità iniziale provvisoria |
| Biscotti | 5 € | 100 | Stima provvisoria, circa cento confezioni |

**Inventario:** per le tisane etiche la disponibilità 5 **non** è stata scritta come giacenza iniziale del 21/11, perché ci sono 30 pezzi di storico cartaceo e vendite LIVE successive. Il conteggio è conservato con data e ora in `casetta_inventory_physical_counts`: d'ora in poi si scalano soltanto le vendite LIVE e i movimenti successivi al conteggio. I due aggregati storici esistenti delle tisane etiche sono marcati `already_in_count` perché già riflessi nel conteggio fisico; gli incassi storici restano invariati. Le giacenze precedenti al conteggio continuano a risultare sconosciute, evitando aperture inventate.

La tabella dei conteggi fisici consente ulteriori conteggi aggiornati con riferimento univoco. Le giacenze provvisorie di 96/20/100 pezzi vanno confrontate con il magazzino reale alla prima verifica utile; non modificare le vendite storiche per correggerle.

Migrazione riproducibile: `drizzle/migrations/0037_casetta_nuovi_prodotti_stock_26nov.sql`. Collaudo di una vendita di tisana etica **5 → 4** eseguito con transazione e rollback; nessuna vendita di prova permanente, nessuna attivazione email cliente.

## Donazione libera e borraccia termica — 25 novembre 2026

- Nel mosaico prodotti di `/cassa` compare un pulsante **DONAZIONE**. Aprendolo, il volontario può inserire un importo libero **anche senza scegliere prodotti**: ad esempio 10 € con POS. Il totale della vendita è l'importo donato; prodotti venduti = zero, magazzino invariato.
- Se il cliente acquista prodotti e lascia un contributo aggiuntivo, rimane il flusso già previsto di **Donazione extra** nel riepilogo.
- Entrambe le modalità scrivono una sola transazione di cassa con `extra_donation_cents`, corretta ripartizione Contanti/POS, importo positivo e limite complessivo 1.000 €. La donazione senza prodotti genera **zero righe prodotto**. L'API e il database respingono donazione zero senza prodotti; il `request_id` evita duplicati.
- **Borraccia termica**, 10 €, 4 pezzi iniziali registrati nel magazzino con soglia di attenzione 2 pezzi. È un normale prodotto vendibile; una vendita ne scala un pezzo. Nessun altro prezzo o quantità modificati.
- L'intestazione del report economico riporta **donazioni**, includendo sia quelle libere sia quelle extra; le quantità fisiche vendute non le includono. Il file Excel usa la colonna `Donazioni (€)`.
- Migrazione database riproducibile: `0036_casetta_donazione_senza_prodotti_borraccia.sql`. Verifica eseguita con vendite simulate dentro una transazione **rollback**, quindi senza alterare incassi o giacenze effettive.
- Resta operativo il LIVE dalle 09:00 alle 19:00. Le email cliente restano sospese; report gestionali e CCN invariati.

## Donazione extra nel database e negli export
- Migrazione **`0031_casetta_extra_donazione.sql`**: colonna `casetta_sales.extra_donation_cents` (default 0 per vecchie operazioni), nuova RPC atomica con argomento `_extra_donation_cents` e piena idempotenza del `request_id`. La precedente firma della RPC resta disponibile per le richieste già in corso durante il deploy.
- La mail cliente mostra una riga **Donazione extra** soltanto quando positiva; non viene inserita tra le righe prodotto.
- Il riepilogo economico distingue **di cui prodotti**, **di cui donazioni extra** e **donazioni extra cumulative**, senza modificare il totale incassato contanti/POS.
- L'Excel privato contiene **Totale incassato (€)**, **Prodotti (€)** e **Donazioni (€)** in colonne distinte; le vecchie vendite e il registro pre-utilizzo restano con donazione = 0. Anche le donazioni pure, senza articoli, sono riepilogate.
- La modalità DEMO continua a NON incidere su incassi reali e giacenze.

## Test e produzione
- `casetta_settings.mode` resta `test` **fino al 24/11/2026 alle 09:00 Europe/Rome**. Le prove DEMO rimangono nello storico ma **non contano** nei report e **non riducono il magazzino**. Nessuna ricevuta cliente, neppure DEMO, è inviata dal momento della disattivazione. Nessun report gestionale deve essere inviato il 23/11.
- Il passaggio a `live` è **programmato e automatizzato** con `pg_cron` il **24 novembre 2026, ore 09:00 italiane** (08:00 UTC) dal job `natale-casetta-live-2026-11-24`: chiama `casetta_activate_scheduled_live()`, che verifica la data e il flag `activation_done` prima di cambiare il database. **Non attivare LIVE manualmente il 23/11**. Il cron di gestione `natale-2026-casetta-automation` è stato ristretto all'intervallo utile (`*/2 8-18 * 11,12 *` in UTC) e dalle **19:00 del 24 novembre** invia i report gestionali se il database è in LIVE. Dopo le 09:00 controllare `mode='live'` e `activation_done=true`.
- Tutte le tabelle dedicate hanno RLS e solo `service_role` può usarle. Non modificare i flussi di donazioni online.

## Email
- Da **natale@crimonza.org** tramite connessione Gmail già usata dal sito.
- **amministrazione@crimonza.org**: totale giornata con separazione **prodotti / donazioni extra**, contanti, POS, numero vendite, cumulativo e grafico ultimi 7 giorni.
- **monza.sviluppo@lombardia.cri.it**: stessi numeri con donazioni extra separate, quantità per prodotto, grafico orario oggi vs media dei giorni precedenti e grafico 7 giorni.
- **CCN Federico**: federico.rossi@crimonza.org **solo nel riepilogo di magazzino inviato a Michela (monza.sviluppo@lombardia.cri.it)**. Nessun CCN in quello per Manuela o nelle ricevute ai clienti (DEMO e LIVE).
- **Email al cliente: SOSPESE**. Il checkbox, il campo email e l'avviso di invio sono nascosti. Il codice completo della ricevuta non fiscale con articoli, donazione extra, home e Calendario dell'Avvento è conservato, ma non viene eseguito. Per riattivarlo in futuro servono **tre interventi coordinati**: flag UI `CUSTOMER_EMAIL_ENABLED`, guard server `CUSTOMER_RECEIPTS_ENABLED` e `casetta_settings.customer_receipts_enabled=true`, oltre al ripristino controllato dell'argomento `_email` nel server. Non riattivare per errore il solo componente UI.
- Alle **19:00 ora italiana** (primo tick disponibile dello scheduler) parte il report della giornata, solo in LIVE. La cassa **chiude esattamente alle 19:00**: il report gestionale delle 19:00 riepiloga quindi tutte le vendite consentite della giornata, senza un'ultima ora fuori report. Il job lavora ogni 2 minuti dalle 09:00 alle 19:59 (ora italiana) per i riepiloghi gestionali; le ricevute clienti rimangono disattivate; il DB impedisce doppi report. Un esito Gmail ambiguo viene segnalato per verifica, non ritentato automaticamente per evitare duplicati.

## Cron (solo dopo deploy, migrazione e collaudo)
Il token `natale_2026_cron_token` esiste già in Supabase Vault.
Il job usa lo stesso autenticatore delle altre automazioni del sito.

```sql
SELECT cron.schedule('natale-2026-casetta-automation','*/2 8-18 * 11,12 *',$job$
  SELECT net.http_post(
    url := 'https://natale.crimonza.org/api/internal/casetta-daily-report',
    body := '{}'::jsonb,
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'Authorization','Bearer '||(
        SELECT decrypted_secret FROM vault.decrypted_secrets
        WHERE name='natale_2026_cron_token' LIMIT 1)),
    timeout_milliseconds := 30000);
$job$);
```

Job già attivo: dal 23/11 la coda delle ricevute è disabilitata sia nell'applicazione sia nel database e il cron **non invia ricevute DEMO né LIVE**. Prima del 24/11 il cron non invia report gestionali perché la modalità resta TEST; dalle 19:00 del 24/11 parte il riepilogo gestionale in LIVE. Stop a fine campagna:
`SELECT cron.unschedule('natale-2026-casetta-automation');`.

## Controlli obbligatori
1. Compilazione e test (typecheck, Vitest, build) prima del merge.
2. Migrazione SQL provata in transazione con rollback e vendita duplicata idempotente.
3. In test mode: vendite di prova 9 prodotti, POS, contanti, ricevute DEMO su richiesta, nessun report gestionale, chiusura 19:00.
4. In live mode: un acquisto controllato, una email cliente, report e scheduler verificati; controllare stato `casetta_sales.receipt_state` e `casetta_report_dispatch`.
5. Riconciliazione contanti/POS e audit delle vendite. Non assumere che il solo riepilogo corrisponda al denaro reale.

**Nota**: il grafico "oggi vs media" confronta la fascia oraria odierna con la media dei giorni precedenti con vendite registrate. Non misura ingressi o affluenza. Le quantità vendute non equivalgono alle giacenze.

## Stato operativo 22 novembre 2026
- **Modalità DEMO (test) confermata**: 9 prodotti (panettone latta e pandoro separati); zero vendite reali. I test non entrano negli incassi e non scalano le giacenze.
- **Magazzino iniziale Michela** (prima delle vendite del 21/11): 100 panettoni in scatola, 36 in latta, 10 pandori, 73 cioccolatini, 60 riso 500 g, 12 riso 1 kg. **Rimanenze dopo il venduto del 21/11: 99, 25, 10, 70, 40, 8** rispettivamente. Tisane, tè e bastoncini ancora da censire.
- **21/11 registrato e riconciliato per i sei prodotti censiti**: 77 articoli, 526 € su 8 righe aggregate; metodo di pagamento sconosciuto. I cinque prodotti con vendite e apertura nota sono marcati `apply_to_opening`, senza riscrivere la giacenza iniziale; il pandoro non ha avuto vendite. Le giacenze di tisane, tè e candy cane rimangono sconosciute. Dettagli in docs/CASETTA_RICONCILIAZIONE_21_NOVEMBRE_2026.md.
- Tè confermato a 5 €; il 23/11 Guido ha corretto il prezzo corrente dei **cioccolatini a 7 €**. Le vendite del 21/11 rimangono registrate al prezzo storico di 10 € senza riscrivere il venduto. Prezzo del pandoro ancora da confermare con Guido.
- Email a Manuela (amministrazione) e a Michela (sviluppo): **solo dopo LIVE**, dopo le 19:00; **Federico in CCN solo a Michela**. Michela riceve gli avvisi evidenti per scorte basse/esaurite e giacenze da censire.
- Ricevuta cliente DEMO: opzionale, marcata simulazione, **senza Federico in CCN**. Lo stesso vale per le ricevute LIVE, per minimizzare la diffusione dei dati cliente.
- **Consegna Gmail non ancora verificata end-to-end**: non dichiarare gli invii riusciti senza controllare esiti e casella destinatario.
- Prima di LIVE: conferma di Guido, conteggi mancanti per tisane/tè/bastoncini, import cartaceo del 22/11 quando disponibile, collaudo reale della mail e riconciliazione POS/contanti. La giacenza nota del 21/11 è già riconciliata.


## Attivazione programmata 24 novembre 2026 — note operative
- **23 novembre, sera:** mode = `test`; nessuna email in uscita (né clienti né amministrazione/sviluppo). L'eventuale storico DEMO rimane separato.
- **24 novembre, 09:00 Europe/Rome:** cron GMT `0 8 24 11 *` accende `live` in modo idempotente. Le vendite da quel momento concorrono al totale e scaricano giacenze; contanti e POS vanno selezionati obbligatoriamente.
- **24 novembre, 19:00 Europe/Rome:** report a Manuela `amministrazione@crimonza.org` e Michela `monza.sviluppo@lombardia.cri.it` (Federico in CCN **solo** Michela). Nessuna ricevuta o email cliente.
- **Controlli:** verificare alle 09:00 `SELECT mode,activation_done,customer_receipts_enabled,live_from FROM public.casetta_settings;`. Se il job ha fallito, correggere con verifica manuale della data e non duplicare transazioni. Verificare alle 19:00 `casetta_report_dispatch` e la consegna effettiva delle due email.
- **Orario unico:** 09:00–19:00 Europe/Rome. Il controllo viene effettuato in tutte e tre le firme RPC di salvataggio oltre che nella risposta del catalogo, quindi una pagina rimasta aperta non può registrare nuove vendite alle 23:00. L'invio riepilogativo scatta solo dopo la chiusura, alle 19:00. Configurazione riproducibile in `drizzle/migrations/0034_casetta_orario_09_19_live_24nov.sql`.
