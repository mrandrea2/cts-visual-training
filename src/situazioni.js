// Partita simulata ed esercizi sul campo, divisi nelle cinque situazioni di gioco usate dalla FITP
// (servizio, risposta, entrambi a fondo, io a rete, lui a rete) più la reattività.
import { TENNIS } from './data.js'
import { creaScambio, SCHEMI, lunghezzaScambio, LIVELLI } from './scena/scambi.js'
import { SUPERFICI } from './scena/campo3d.js'

export const PROFILO = { mano: 'dx', livello: 'agonisti', superficie: 'terra' }
export const NOMI_MANO = { dx: 'Destro', sx: 'Mancino' }
export const riassuntoProfilo = (p) => `${NOMI_MANO[p.mano]}, ${LIVELLI[p.livello].breve.toLowerCase()}, ${SUPERFICI[p.superficie].nome.toLowerCase()}`

// ---------- Partita simulata ----------
export const PARTITA = {
  id: 'partita',
  tipo: 'partita',
  nome: 'Partita simulata',
  desc: 'Metti il telefono davanti a te, a 3-5 metri. L\u2019avversario colpisce: split step, vai sulla palla e fai il gesto del colpo quando arriva nel cerchio.',
  imp: {
    tipo: 'partita', game: 2, primo: 'avv', killer: false, recupero: 20, cambio: 60, scambi: 'partita', routine: true, voce: true,
    aiuto: 'subito', mostraColpo: true, suoni: true, volume: 0.9, countdown: 10, schermoIntero: true,
  },
}

// ---------- Esercizi sul campo ----------
const C = { tipo: 'esercizio', serie: 3, recSerie: 60, recScambio: 15, ritmo: 'partita', inizio: 'scambio', giocatori: 1, recCambio: 5, aiuto: 'subito', mostraColpo: true, suoni: true, volume: 0.9, countdown: 10, schermoIntero: true }
const E = (id, nome, desc, imp) => ({ k: 'campo', id, tipo: 'esercizio', nome, desc, imp: { ...C, ...imp } })
const S = (id) => ({ k: 'stimoli', ...TENNIS.find((t) => t.id === id) })

export const SITUAZIONI = [
  {
    id: 'servizio', nome: 'Servizio', titolo: 'Servo io',
    testo: 'Il servizio e il primo colpo dopo: qui si prende il comando del punto.',
    lavagna: { tu: [0.8, -12.4], avv: [-3.4, 12.4], palle: [['tu', 0.8, -12, -3.6, 5.2], ['avv', -3.6, 12, 2.4, -8]], corsa: [[0.8, -12.4, 1.8, -9.2]] },
    voci: [
      E('servizio-uno', 'Servizio + 1', 'Servi, leggi la risposta e attacca con il primo colpo.', { schema: 'servizioUno', inizio: 'servi', palle: [1, 2], scambi: 6 }),
      E('servizio-volee', 'Servizio e volée', 'Servi, segui la palla a rete e chiudi al volo.', { schema: 'servizioVolee', inizio: 'servi', palle: [1, 3], scambi: 6 }),
    ],
  },
  {
    id: 'risposta', nome: 'Risposta', titolo: 'Risponde chi legge prima',
    testo: 'Split step sul suo impatto, spalle girate subito, risposta profonda.',
    lavagna: { tu: [3.3, -12.6], avv: [-0.8, 12.3], palle: [['avv', -0.8, 12, 3.5, -5.4], ['tu', 4.2, -12, -1.5, 9.4]], corsa: [[3.3, -12.6, 4.1, -12]] },
    voci: [
      E('risposta-uno', 'Risposta + 1', 'Servizio esterno, al corpo o al T: rispondi e gioca il colpo dopo.', { schema: 'risposta', inizio: 'rispondi', palle: [2, 3], scambi: 8, recScambio: 12 }),
      S('servizio'), S('risposta'),
    ],
  },
  {
    id: 'fondo', nome: 'Da fondo', titolo: 'Entrambi a fondo campo',
    testo: 'Colpisci, recupera il centro, split step. Ogni palla ti sposta.',
    lavagna: { tu: [0, -12.6], avv: [0.6, 12.4], palle: [['avv', 0.6, 12, 3.3, -9.4], ['tu', 3, -12, -3.2, 9.2]], corsa: [[0, -12.6, 2.6, -12.4]] },
    voci: [
      E('tergicristallo', 'Tergicristallo', 'Una a destra e una a sinistra, da una riga laterale all\u2019altra.', { schema: 'tergicristallo', palle: [6, 8], scambi: 4, recScambio: 20 }),
      E('diagonale', 'Diagonale, poi lungolinea', 'Resti in diagonale finché la palla cambia lato all\u2019improvviso.', { schema: 'diagonale', palle: [4, 6], scambi: 5 }),
      E('angoli', 'Aperture di campo', 'Palle molto angolate: corri fuori dal campo e rientra.', { schema: 'angoli', palle: [5, 7], scambi: 4, recScambio: 20 }),
      S('dritto-rovescio'), S('fondo'), S('copertura'),
    ],
  },
  {
    id: 'rete', nome: 'Io a rete', titolo: 'Salgo io a rete',
    testo: 'Palla corta: si attacca, si segue la palla e si chiude al volo.',
    lavagna: { tu: [-1, -11.8], avv: [1, 12.4], palle: [['avv', 1, 12, -2.4, -4.8], ['tu', -2.4, -6.6, -3.3, 10]], corsa: [[-1, -11.8, -2, -7], [-2, -7, -0.6, -3.6]] },
    voci: [
      E('attacco', 'Attacco e volée', 'Aspetta la palla corta, attacca, volée e chiusura.', { schema: 'cortaRete', palle: [3, 5], scambi: 5 }),
      E('riflessi', 'Riflessi a rete', 'Sei già a rete: volée rapide una dopo l\u2019altra.', { schema: 'riflessi', partenza: 'rete', ritmo: 'cesto', palle: [6, 8], scambi: 5 }),
      S('attacca'),
    ],
  },
  {
    id: 'passante', nome: 'Lui a rete', titolo: 'Sale lui a rete',
    testo: 'Guarda che lato copre e gioca dove non c\u2019è.',
    lavagna: { tu: [1, -12.4], avv: [1.4, 2.8], palle: [['tu', 1, -12, -3.4, 7.4]], corsa: [], coperto: 1 },
    voci: [
      E('passante', 'Passante', 'Sale a rete e copre un lato: incrociato, lungolinea o pallonetto. Decidi tu, poi vedi la soluzione.', { schema: 'passante', palle: [2, 4], scambi: 6 }),
      E('smorzata-pallonetto', 'Smorzata e pallonetto', 'Ti chiama avanti con la smorzata e ti scavalca.', { schema: 'smorzataPallonetto', palle: [3, 4], scambi: 5, recScambio: 20 }),
      S('smorzata'),
    ],
  },
  {
    id: 'reattivita', nome: 'Reattività', titolo: 'Prima della palla',
    testo: 'Split step, primo passo e tempo di reazione, anche senza guardare.',
    lavagna: { tu: [0, -12.4], avv: [0, 12.4], palle: [], corsa: [[0, -12.4, 2.6, -11.2], [0, -12.4, -2.6, -11.2], [0, -12.4, 1.6, -9.6], [0, -12.4, -1.6, -9.6]] },
    voci: [
      { k: 'split', id: 'split', nome: 'Split step misurato', desc: 'Telefono in tasca: senti il colpo dell\u2019avversario, fai lo split step e scopri se atterri in tempo.' },
      S('audio'), S('reazione'),
    ],
  },
]
export const SIT = Object.fromEntries(SITUAZIONI.map((s) => [s.id, s]))
export const VOCI_CAMPO = Object.fromEntries([PARTITA, ...SITUAZIONI.flatMap((s) => s.voci.filter((v) => v.k === 'campo'))].map((v) => [v.id, v]))

// ---------- Stime ----------
// Durata media di uno scambio con queste impostazioni: si simula qualche scambio, senza disegnarlo
function mediaScambio(conf, genera, n = 60) {
  let d = 0, c = 0
  for (let i = 0; i < n; i++) { const s = genera(i); d += s.durata; c += s.colpi.length }
  return { durata: d / n / 1000, colpi: c / n }
}
export function stimaCampo(imp, profilo) {
  const base = { livello: profilo.livello, superficie: profilo.superficie, mano: profilo.mano }
  if (imp.tipo === 'partita') {
    const m = mediaScambio(imp, (i) => {
      const inizio = i % 2 ? 'servi' : 'rispondi'
      const q = lunghezzaScambio(imp.scambi, profilo.superficie)
      const palle = inizio === 'rispondi' ? [{ tipo: 'servizio', dir: 'T' }, ...SCHEMI.partita(q - 1, Math.random, profilo.superficie)] : SCHEMI.partita(q, Math.random, profilo.superficie)
      return creaScambio({ ...base, ritmo: 'partita', inizio, latoServizio: 'dx', palle, esito: 'tu' })
    })
    // punti medi per game con questi esiti simulati: circa 6,5 con i vantaggi, 5,8 con il punto decisivo
    const punti = imp.game * (imp.killer ? 5.8 : 6.5)
    const cambi = Math.max(0, Math.floor(imp.game / 2) - (imp.game % 2 ? 0 : 1))
    return { secondi: Math.round(imp.countdown + punti * m.durata + (punti - 1 - cambi) * imp.recupero + cambi * imp.cambio), colpi: Math.round(punti * m.colpi), punti: Math.round(punti) }
  }
  const [a, b] = imp.palle
  const m = mediaScambio(imp, () => creaScambio({
    ...base, ritmo: imp.ritmo, inizio: imp.inizio, partenza: imp.partenza, latoServizio: 'dx', esito: null,
    palle: SCHEMI[imp.schema](a + Math.floor(Math.random() * (b - a + 1)), Math.random, profilo.superficie),
  }), 40)
  const rec = imp.giocatori > 1 ? imp.recCambio : imp.recScambio
  return { secondi: Math.round(imp.countdown + imp.serie * (imp.scambi * m.durata + (imp.scambi - 1) * rec) + (imp.serie - 1) * imp.recSerie), colpi: Math.round(imp.serie * imp.scambi * m.colpi) }
}
export const minuti = (s) => (s < 90 ? `${Math.round(s / 5) * 5} secondi` : `${Math.round(s / 60)} minuti`)
