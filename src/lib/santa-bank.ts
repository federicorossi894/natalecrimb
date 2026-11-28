/** Dati del conto ufficiale ripresi dalla fonte "Chef for Health"
 * (Lovable project a33d6571-94d3-43d5-8288-916e14ae4321,
 * src/config/event-config.ts, lettura 28/11/2026).
 * L'IBAN è stato verificato: 27 caratteri, check mod97=1.
 * Non inserire qui conti o nominativi inventati.
 */
export const SANTA_BANK=Object.freeze({
 iban:'IT11I0844020400000000282216',
 holder:'CROCE ROSSA ITALIANA COMITATO DI MONZA O.D.V.',
 name:'Banca di Credito Cooperativo Carate Brianza e Treviglio - Società Cooperativa',
});
/** Riferimento univoco non segreto, ricavato dall'ID pubblico-operativo
 * della prenotazione (NON usare il token di pagamento nella causale).
 */
export function santaBankReference(bookingId:string){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId))
  throw new Error('Prenotazione non valida.');
 return 'BABBO NATALE 2026 - '+bookingId.toUpperCase();
}
