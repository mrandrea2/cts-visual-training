// Quattro giochi per la testa nati sul campo da tennis. Si fanno da fermi, con il telefono in mano.
// Versioni brevi per allenamento, non sono test diagnostici. Qui ci sono i testi e la logica, senza disegno.
import { creaPunteggio } from './partita.js'

export const GIOCHI_TENNIS = [
  {
    id: 'dentro', nome: 'Dentro o fuori', funzione: 'Occhio sulla riga', breve: 'Chiama la palla, poi guarda il segno.',
    campo: 'Giochi senza arbitro e la chiamata è tua: guarda la riga, non la palla che arriva, e decidi subito.',
    base: 'errori di chiamata nel tennis, Whitney e colleghi, 2008',
    nota: 'In quello studio l\u2019errore tipico degli arbitri era chiamare fuori una palla buona. Vedi se succede anche a te.',
    regole: ['Il campo e il fuori hanno due colori diversi, con il nome scritto a terra. Tieni gli occhi sulla riga: la palla rimbalza lì vicino.', 'Tocca DENTRO o FUORI. Se il segno tocca la riga, anche di poco, è dentro.', 'Poi si vede il segno sulla terra, con i centimetri. Se indovini, la prossima cade più vicina alla riga.'],
    prove: [12, 20, 30], n: 20, unita: 'cm', etichetta: 'dalla riga: più vicino inizi a sbagliare', meglio: 'basso', decimali: 1,
  },
  {
    id: 'servizio', nome: 'Dove va il servizio?', funzione: 'Anticipazione', breve: 'La palla sparisce subito: T, corpo o esterno?',
    campo: 'Più presto leggi la direzione, prima parti: arrivi in equilibrio e rispondi in avanti.',
    base: 'visione interrotta sul servizio, Farrow, Abernethy e Jackson, 2005',
    nota: 'Il lancio di palla qui è sempre uguale: conta solo quello che vedi appena la palla parte.',
    regole: ['Sei in risposta: guarda la palla all\u2019impatto.', 'Dopo un attimo la palla sparisce.', 'Tocca dove andava a rimbalzare. I tre tasti sono messi come le zone sul campo.'],
    prove: [12, 20, 30], n: 20, unita: 'ms', etichetta: 'di volo ti bastano per capire', meglio: 'basso', decimali: 0,
  },
  {
    id: 'impatto', nome: 'Tempo d\u2019impatto', funzione: 'Tempo sulla palla', breve: 'Tocca quando la palla arriva nell\u2019anello.',
    campo: 'Colpire davanti e in tempo: né tardi, con la palla addosso, né troppo presto.',
    base: 'anticipazione-coincidenza nel tennis, Williams, Katene e Fleming, 2002',
    nota: 'Il tocco sullo schermo aggiunge un piccolo ritardo: guarda soprattutto come cambi da una volta all\u2019altra.',
    regole: ['L\u2019anello bianco è il punto d\u2019impatto.', 'Tocca lo schermo quando la palla arriva nell\u2019anello.', 'Se sei preciso, la palla sparisce sempre prima: devi finire la traiettoria con la testa.'],
    prove: [12, 20, 30], n: 20, unita: 'ms', etichetta: 'di errore medio', meglio: 'basso', decimali: 0,
  },
  {
    id: 'punteggio', nome: 'Punteggio a mente', funzione: 'Memoria di lavoro', breve: 'Tieni il conto dei punti, poi rispondi.',
    campo: 'Sapere sempre il punteggio senza pensarci lascia la testa libera per lo schema da giocare.',
    base: 'aggiornamento della memoria di lavoro, Morris e Jones, 1990',
    nota: '',
    regole: ['Compaiono i punti uno alla volta: tieni il conto a mente.', 'Quando te lo chiede, tocca il punteggio giusto.', 'Se rispondi bene, i punti da ricordare aumentano. Vinto un game, si riparte da zero pari.'],
    prove: [8, 12, 16], n: 12, unita: 'punti', etichetta: 'di fila tenuti a mente', meglio: 'alto', decimali: 0,
    livelli: [{ id: 1, nome: 'Punti', aiuto: '«Punto tuo», «Punto suo». Il tuo punteggio si dice per primo' }, { id: 2, nome: 'Colpi', aiuto: '«Ace tuo», «Doppio fallo suo»: capisci tu di chi è il punto' }, { id: 3, nome: 'Arbitro', aiuto: 'Come «Colpi», ma si dice prima il punteggio di chi serve' }], livello: 1,
  },
]
export const GIOT = Object.fromEntries(GIOCHI_TENNIS.map((g) => [g.id, g]))
export const PROVE_NOME = { dentro: 'palle', servizio: 'servizi', impatto: 'palle', punteggio: 'domande' }

const pesca = (a) => a[Math.floor(Math.random() * a.length)]
export const media = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null)

// Difficoltà che si adatta: due giuste di fila = più difficile, un errore = più facile.
export function creaScala({ inizio, min, max, giu, su }) {
  let v = inizio, fila = 0, verso = 0
  const svolte = [], valori = []
  return {
    get v() { return v },
    esito(ok) {
      valori.push(v)
      let nuovo = v, d = 0
      if (ok) { if (++fila >= 2) { fila = 0; nuovo = Math.max(min, v * giu); d = -1 } } else { fila = 0; nuovo = Math.min(max, v * su); d = 1 }
      if (d && verso && d !== verso) svolte.push(v)
      if (d) verso = d
      v = nuovo
    },
    // soglia: media dei punti di svolta (senza i primi due), altrimenti delle ultime prove
    soglia() {
      const s = svolte.length >= 4 ? svolte.slice(2) : valori.slice(-Math.max(4, Math.round(valori.length / 3)))
      return media(s)
    },
  }
}

// ---------- Dentro o fuori ----------
// d in centimetri: positivo = spazio tra il segno e la riga (fuori), negativo = quanto il segno copre dentro il bordo esterno
export function provaDentro(cm, storia) {
  const ultime = storia.slice(-3).map((p) => p.fuori)
  let fuori = Math.random() < 0.5
  if (ultime.length === 3 && ultime.every((x) => x === ultime[0])) fuori = !ultime[0]
  const riga = pesca(['fondo', 'fondo', 'destra', 'sinistra'])
  return { fuori, d: (fuori ? 1 : -1) * cm, riga, x: (Math.random() - 0.5) * 0.7, ang: (Math.random() - 0.5) * (riga === 'fondo' ? 0.5 : 0.24), v: 12 + Math.random() * 5 }
}

// ---------- Dove va il servizio ----------
export const ORDINE_SERVIZIO = { dx: ['T', 'corpo', 'esterno'], sx: ['esterno', 'corpo', 'T'] }
export const NOMI_SERVIZIO = { T: 'Al T', corpo: 'Al corpo', esterno: 'Esterno' }
export function provaServizio(storia) {
  const n = storia.length
  const ult = storia[n - 1], pen = storia[n - 2]
  let dir = pesca(['T', 'corpo', 'esterno'])
  if (ult && pen && ult.dir === pen.dir && dir === ult.dir) dir = pesca(['T', 'corpo', 'esterno'].filter((d) => d !== dir))
  return { dir, lato: n % 2 ? 'sx' : 'dx', dx: (Math.random() - 0.5) * 0.9, dt: (Math.random() - 0.5) * 0.5 }
}

// ---------- Tempo d'impatto ----------
export const VISIBILE = [1, 0.86, 0.72, 0.58, 0.46, 0.36]

// ---------- Punteggio a mente ----------
const COLPI_TUOI = ['Ace tuo', 'Vincente tuo', 'Doppio fallo suo', 'Rete sua', 'Fuori la sua', 'Smorzata tua, vincente']
const COLPI_SUOI = ['Ace suo', 'Vincente suo', 'Doppio fallo tuo', 'Rete tua', 'Fuori la tua', 'Passante suo, vincente']
export function eventoPunto(chi, livello, prima) {
  if (livello === 1) return chi === 'tu' ? 'Punto tuo' : 'Punto suo'
  // ace e doppi falli solo di chi sta servendo
  const l = (chi === 'tu' ? COLPI_TUOI : COLPI_SUOI).filter((e) => {
    if (e === prima.testo) return false
    if (e.startsWith('Ace')) return (e.endsWith('tuo') ? 'tu' : 'avv') === prima.serve
    if (e.startsWith('Doppio')) return (e.endsWith('tuo') ? 'tu' : 'avv') === prima.serve
    return true
  })
  return pesca(l)
}
const P = ['0', '15', '30', '40']
export function scriviPunti(tu, avv, serve, livello) {
  if (tu >= 3 && avv >= 3) return tu === avv ? 'Parità' : tu > avv ? 'Vantaggio tuo' : 'Vantaggio suo'
  const [a, b] = livello === 3 && serve === 'avv' ? [avv, tu] : [tu, avv]
  return `${P[a]}-${P[b]}`
}
const finito = (tu, avv) => (tu >= 4 || avv >= 4) && Math.abs(tu - avv) >= 2
// quattro risposte: quella giusta e tre vicine (invertita, un punto in più o in meno)
export function risposte4(tu, avv, serve, livello) {
  const giusta = scriviPunti(tu, avv, serve, livello)
  const varianti = [[avv, tu], [tu + 1, avv], [tu, avv + 1], [tu - 1, avv], [tu, avv - 1], [tu + 1, avv - 1], [tu - 1, avv + 1], [tu + 1, avv + 1], [tu - 1, avv - 1], [2, 1], [1, 2], [3, 1], [1, 3], [0, 1], [1, 0]]
  const altre = []
  for (const [a, b] of varianti) {
    if (a < 0 || b < 0 || finito(a, b)) continue
    const s = scriviPunti(a, b, serve, livello)
    if (s !== giusta && !altre.includes(s)) altre.push(s)
  }
  const tre = [altre[0], ...altre.slice(1).sort(() => Math.random() - 0.5)].slice(0, 3)
  return { giusta, opzioni: [giusta, ...tre].sort(() => Math.random() - 0.5) }
}
export const nuovoPunteggio = () => creaPunteggio({ primo: Math.random() < 0.5 ? 'tu' : 'avv', game: 999, killer: false })

// ---------- Riassunti ----------
const virgola = (v, d = 0) => v.toFixed(d).replace('.', ',')
export const conUnita = (g, v) => `${virgola(v, g.decimali)} ${g.unita}`

function nelTempo(prove, val, unita, dec = 0, soglia = 0.12) {
  if (prove.length < 8) return null
  const k = Math.floor(prove.length / 3)
  const a = media(prove.slice(0, k).map(val)), b = media(prove.slice(-k).map(val))
  if (a == null || b == null) return null
  const d = (b - a) / Math.max(1e-6, a)
  const t = Math.abs(d) < soglia ? 'uguale dall\u2019inizio alla fine' : d < 0 ? 'migliori con il passare delle prove' : 'cali verso la fine'
  return { nome: 'Prime e ultime prove', valore: `da ${virgola(a, dec)} a ${virgola(b, dec)} ${unita}: ${t}` }
}

export function riassumi(id, prove, extra = {}) {
  const ok = prove.filter((p) => p.ok).length
  const perc = prove.length ? Math.round((ok / prove.length) * 100) : 0
  if (id === 'dentro') {
    const err = prove.filter((p) => !p.ok)
    const buoneFuori = err.filter((p) => !p.fuori).length
    const fuoriBuone = err.length - buoneFuori
    const v = extra.soglia
    const verdetto = !err.length ? 'Nessun errore: alla prossima gioca più palle.'
      : err.length < 4 ? `Solo ${err.length} ${err.length === 1 ? 'errore' : 'errori'}: troppo pochi per vedere una tendenza.`
      : buoneFuori > fuoriBuone * 1.5 ? `Tendi a chiamare fuori palle buone: ${buoneFuori} errori su ${err.length}. Nel dubbio, è dentro.`
        : fuoriBuone > buoneFuori * 1.5 ? `Tendi a dare buone palle fuori: ${fuoriBuone} errori su ${err.length}. Fissa il bordo esterno della riga.`
          : 'Sbagli in modo equilibrato, senza una tendenza a favore o contro.'
    return {
      valore: v, stelle: v <= 2 ? 3 : v <= 4 ? 2 : v <= 7 ? 1 : 0, verdetto,
      voci: [{ nome: 'Chiamate giuste', valore: `${ok} su ${prove.length} (${perc}%)` }, { nome: 'Buone chiamate fuori', valore: String(buoneFuori) }, { nome: 'Fuori chiamate buone', valore: String(fuoriBuone) },
        ...['fondo', 'lato'].map((r) => { const q = prove.filter((p) => (r === 'fondo' ? p.riga === 'fondo' : p.riga !== 'fondo')); return q.length >= 4 ? { nome: r === 'fondo' ? 'Riga di fondo' : 'Righe laterali', valore: `${Math.round((q.filter((p) => p.ok).length / q.length) * 100)}% giuste` } : null }).filter(Boolean)],
    }
  }
  if (id === 'servizio') {
    const v = extra.soglia
    const zone = ['T', 'corpo', 'esterno'].map((d) => { const q = prove.filter((p) => p.dir === d); return { d, n: q.length, g: q.filter((p) => p.ok).length } })
    const peggio = zone.filter((z) => z.n >= 3).sort((a, b) => a.g / a.n - b.g / b.n)[0]
    return {
      valore: v, stelle: v <= 150 ? 3 : v <= 240 ? 2 : v <= 360 ? 1 : 0,
      verdetto: `È il ${Math.round((v / extra.volo) * 100)}% del volo fino al rimbalzo.${peggio && peggio.g / peggio.n < 0.6 ? ` La direzione che leggi peggio è ${{ T: 'il T', corpo: 'il corpo', esterno: 'l\u2019esterno' }[peggio.d]}.` : ''}`,
      voci: [{ nome: 'Direzioni giuste', valore: `${ok} su ${prove.length} (${perc}%)` }, ...zone.filter((z) => z.n).map((z) => ({ nome: NOMI_SERVIZIO[z.d], valore: `${z.g} su ${z.n}` })), { nome: 'Tempo per decidere', valore: `${Math.round(media(prove.map((p) => p.rt)))} ms` }],
    }
  }
  if (id === 'impatto') {
    const e = prove.map((p) => p.err)
    const m = media(e.map(Math.abs)), b = media(e)
    const giusti = e.filter((x) => Math.abs(x) <= 50).length
    const nas = prove.filter((p) => p.vis < 0.8), vis = prove.filter((p) => p.vis >= 0.8)
    return {
      valore: m, stelle: m <= 45 ? 3 : m <= 75 ? 2 : m <= 120 ? 1 : 0,
      verdetto: Math.abs(b) < 15 ? 'In media arrivi al momento giusto, senza una tendenza.' : b > 0 ? `Tendi ad arrivare tardi, in media di ${Math.round(b)} ms: prepara prima.` : `Tendi ad anticipare, in media di ${Math.round(-b)} ms: aspetta la palla.`,
      voci: [{ nome: 'Al momento giusto (entro 50 ms)', valore: `${giusti} su ${e.length}` }, { nome: 'Il più preciso', valore: `${Math.min(...e.map((x) => Math.abs(Math.round(x))))} ms` },
        ...(vis.length ? [{ nome: 'Palla visibile', valore: `${Math.round(media(vis.map((p) => Math.abs(p.err))))} ms di errore` }] : []),
        ...(nas.length ? [{ nome: 'Palla che sparisce', valore: `${Math.round(media(nas.map((p) => Math.abs(p.err))))} ms di errore` }] : []),
        nelTempo(prove, (p) => Math.abs(p.err), 'ms')].filter(Boolean),
    }
  }
  const max = Math.max(0, ...prove.filter((p) => p.ok).map((p) => p.n))
  return {
    valore: max, stelle: max >= 7 ? 3 : max >= 5 ? 2 : max >= 3 ? 1 : 0,
    verdetto: perc >= 90 ? 'Il conto lo tieni bene: prova il livello dopo.' : perc >= 65 ? 'Ci sei quasi sempre: gli errori arrivano quando i punti sono tanti.' : 'Ripeti il punteggio a bassa voce dopo ogni punto, come fa l\u2019arbitro.',
    voci: [{ nome: 'Punteggi giusti', valore: `${ok} su ${prove.length} (${perc}%)` }, { nome: 'Tempo per rispondere', valore: `${virgola(media(prove.map((p) => p.rt)) / 1000, 1)} s` },
      ...(prove.some((p) => p.pari) ? [{ nome: 'Errori sul 40 pari e vantaggi', valore: `${prove.filter((p) => !p.ok && p.pari).length} su ${prove.filter((p) => p.pari).length}` }] : [])],
  }
}
