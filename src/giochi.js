// Giochi delle funzioni cognitive: si fanno da fermi, con il telefono in mano.
// Versioni brevi, per allenamento, di test usati nella ricerca. Non sono test diagnostici.

const pesca = (arr) => arr[Math.floor(Math.random() * arr.length)]
const caso = (a, b) => a + Math.random() * (b - a)

const COLORI_STROOP = [
  { id: 'rosso', nome: 'ROSSO', hex: '#E53935' },
  { id: 'blu', nome: 'BLU', hex: '#2F6BFF' },
  { id: 'verde', nome: 'VERDE', hex: '#22A447' },
  { id: 'giallo', nome: 'GIALLO', hex: '#FFD200' },
]
export { COLORI_STROOP }

const LETTERE = 'BCDFGHKLMNPRSTVZ'.split('')

export const GIOCHI = [
  {
    id: 'sart',
    nome: 'Non toccare il 3',
    funzione: 'Attenzione sostenuta',
    base: 'SART · Robertson e colleghi, 1997',
    campo: 'Restare concentrati in uno scambio lungo da fondo campo, senza calare dopo il quinto colpo e senza andare «in automatico».',
    regole: [
      'Compaiono numeri da 1 a 9, uno al secondo circa.',
      'TOCCA lo schermo per ogni numero.',
      'Quando esce il 3 NON toccare.',
    ],
    esempi: [
      { vista: { tipo: 'cifra', testo: '7' }, azione: 'Tocca', ok: true },
      { vista: { tipo: 'cifra', testo: '3' }, azione: 'Non toccare', ok: false },
    ],
    durate: [1, 2, 4],
    durata: 2,
    input: 'tocco',
    etichettaTocco: 'Tocca ovunque',
    fisso: true,
    // 250 ms di numero + 900 ms di maschera, come nel protocollo originale
    prova: () => {
      const n = Math.random() < 1 / 9 ? 3 : pesca([1, 2, 4, 5, 6, 7, 8, 9])
      return {
        fasi: [
          { vista: { tipo: 'cifra', testo: String(n), scala: pesca([0.7, 0.85, 1, 1.15, 1.3]) }, ms: 250 },
          { vista: { tipo: 'maschera' }, ms: 900 },
        ],
        atteso: n === 3 ? null : 'tocco',
        tipo: n === 3 ? 'nogo' : 'go',
      }
    },
    punti: { ok: 10, inibito: 20, errore: -30, mancata: -5 },
  },
  {
    id: 'flanker',
    nome: 'La freccia di mezzo',
    funzione: 'Attenzione selettiva',
    base: 'Flanker · Eriksen ed Eriksen, 1974',
    campo: 'Guardare solo quello che conta (il lancio di palla e la racchetta dell\u2019avversario) e non farsi distrarre dal resto.',
    regole: [
      'Compaiono 5 frecce in fila.',
      'Conta SOLO quella in mezzo.',
      'Tocca il tasto ◀ o ▶ dalla parte dove punta la freccia di mezzo, il più veloce possibile.',
    ],
    esempi: [
      { vista: { tipo: 'flanker', testo: '>><>>' }, azione: 'Tocca ◀', ok: true },
      { vista: { tipo: 'flanker', testo: '<<<<<' }, azione: 'Tocca ◀', ok: true },
    ],
    durate: [1, 2],
    durata: 1,
    input: 'due',
    fisso: false,
    prova: () => {
      const centro = pesca(['<', '>'])
      const congruente = Math.random() < 0.5
      const lato = congruente ? centro : (centro === '<' ? '>' : '<')
      return {
        fasi: [{ vista: { tipo: 'flanker', testo: lato + lato + centro + lato + lato }, ms: 1700 }],
        atteso: centro === '<' ? 'sx' : 'dx',
        tipo: congruente ? 'congruente' : 'incongruente',
        pausa: caso(400, 800),
      }
    },
    punti: { ok: 10, sbagliato: -10, mancata: -5, veloce: 500 },
  },
  {
    id: 'stroop',
    nome: 'Il colore della scritta',
    funzione: 'Controllo dell\u2019interferenza',
    base: 'Stroop · Stroop, 1935',
    campo: 'Non farsi ingannare dalla smorzata mascherata da dritto: decidere su quello che conta davvero, non su quello che salta all\u2019occhio.',
    regole: [
      'Compare il nome di un colore scritto con un colore.',
      'Tocca il tasto del colore della SCRITTA, non della parola.',
    ],
    esempi: [
      { vista: { tipo: 'parola', testo: 'ROSSO', colore: '#2F6BFF' }, azione: 'Tocca il BLU', ok: true },
      { vista: { tipo: 'parola', testo: 'VERDE', colore: '#22A447' }, azione: 'Tocca il VERDE', ok: true },
    ],
    durate: [1, 2],
    durata: 1,
    input: 'colori',
    fisso: false,
    prova: () => {
      const parola = pesca(COLORI_STROOP)
      const congruente = Math.random() < 0.33
      const inchiostro = congruente ? parola : pesca(COLORI_STROOP.filter((c) => c.id !== parola.id))
      return {
        fasi: [{ vista: { tipo: 'parola', testo: parola.nome, colore: inchiostro.hex }, ms: 2000 }],
        atteso: inchiostro.id,
        parola: parola.id,
        tipo: congruente ? 'congruente' : 'incongruente',
        pausa: caso(400, 700),
      }
    },
    punti: { ok: 10, sbagliato: -10, mancata: -5, veloce: 700 },
  },
  {
    id: 'cambio',
    nome: 'Verde segui, rossa al contrario',
    funzione: 'Flessibilità',
    base: 'Cambio di compito · Rogers e Monsell, 1995',
    campo: 'Cambiare piano in un attimo: la palla che prende il nastro e cambia traiettoria, il cambio di direzione improvviso.',
    regole: [
      'Compare una freccia verde o rossa.',
      'VERDE: tocca il tasto dalla parte dove punta.',
      'ROSSA: tocca il tasto dalla parte OPPOSTA.',
    ],
    esempi: [
      { vista: { tipo: 'freccia', dir: 'dx', colore: '#22A447' }, azione: 'Tocca ▶', ok: true },
      { vista: { tipo: 'freccia', dir: 'dx', colore: '#E53935' }, azione: 'Tocca ◀', ok: true },
    ],
    durate: [1, 2],
    durata: 1,
    input: 'due',
    fisso: false,
    prova: (prec) => {
      const dir = pesca(['sx', 'dx'])
      const rossa = Math.random() < 0.5
      const atteso = rossa ? (dir === 'sx' ? 'dx' : 'sx') : dir
      const regola = rossa ? 'rossa' : 'verde'
      return {
        fasi: [{ vista: { tipo: 'freccia', dir, colore: rossa ? '#E53935' : '#22A447' }, ms: 1800 }],
        atteso,
        regola,
        tipo: prec && prec.regola !== regola ? 'cambio' : 'ripeti',
        pausa: caso(400, 700),
      }
    },
    punti: { ok: 10, sbagliato: -10, mancata: -5, veloce: 600 },
  },
  {
    id: 'nback',
    nome: 'Lettera di prima',
    funzione: 'Memoria di lavoro',
    base: 'N-back · Kirchner, 1958',
    campo: 'Tenere in testa le informazioni mentre si gioca: lo schema di gioco, i punti deboli dell\u2019avversario, il punteggio.',
    regole: [
      'Compare una lettera ogni 2,5 secondi.',
      'Tocca UGUALE quando la lettera è la stessa di DUE lettere prima (livello 2) o di quella appena prima (livello 1).',
      'Se non è uguale, non toccare.',
    ],
    esempi: [
      { vista: { tipo: 'sequenza', testo: 'K · M · K' }, azione: 'Livello 2: tocca UGUALE', ok: true },
      { vista: { tipo: 'sequenza', testo: 'K · M · T' }, azione: 'Non toccare', ok: false },
    ],
    durate: [1, 2, 3],
    durata: 2,
    livelli: [1, 2],
    livello: 2,
    input: 'tocco',
    etichettaTocco: 'UGUALE',
    fisso: true,
    // 500 ms di lettera + 2000 ms di schermo vuoto, come nei protocolli classici
    prova: (prec, storia, livello) => {
      const indietro = storia.length >= livello ? storia[storia.length - livello].lettera : null
      const bersaglio = indietro && Math.random() < 0.3
      const lettera = bersaglio ? indietro : pesca(LETTERE.filter((l) => l !== indietro))
      return {
        fasi: [
          { vista: { tipo: 'lettera', testo: lettera }, ms: 500 },
          { vista: { tipo: 'vuoto' }, ms: 2000 },
        ],
        lettera,
        atteso: bersaglio ? 'tocco' : null,
        tipo: bersaglio ? 'bersaglio' : 'altro',
      }
    },
    punti: { ok: 20, inibito: 2, errore: -10, mancata: -10 },
  },
]

export const GIO = Object.fromEntries(GIOCHI.map((g) => [g.id, g]))

// Valuta una prova e restituisce esito e punti
export function valuta(gioco, prova, risposta, combo) {
  const p = gioco.punti
  if (prova.atteso === null) {
    if (risposta) return { esito: 'errore', punti: p.errore }
    return { esito: 'inibito', punti: p.inibito }
  }
  if (!risposta) return { esito: 'mancata', punti: p.mancata }
  if (risposta.val !== prova.atteso) return { esito: 'sbagliato', punti: p.sbagliato ?? p.errore }
  const bonusCombo = Math.min(combo, 5) * 2
  const bonusVeloce = p.veloce && risposta.rt < p.veloce ? 5 : 0
  return { esito: 'ok', punti: p.ok + bonusCombo + bonusVeloce }
}

const media = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null)

// Riepilogo finale per ogni gioco
export function riepilogo(gioco, prove) {
  const ok = prove.filter((x) => x.esito === 'ok' || x.esito === 'inibito').length
  const precisione = prove.length ? Math.round((ok / prove.length) * 100) : 0
  const rt = prove.filter((x) => x.esito === 'ok').map((x) => x.rt)
  const voci = [
    { nome: 'Precisione', valore: `${precisione}%` },
    { nome: 'Tempo medio', valore: rt.length ? `${media(rt)} ms` : '–' },
  ]
  const rtTipo = (t) => media(prove.filter((x) => x.esito === 'ok' && x.tipo === t).map((x) => x.rt))
  if (gioco.id === 'sart') {
    const tre = prove.filter((x) => x.tipo === 'nogo')
    voci.push({ nome: 'Toccato sul 3', valore: `${tre.filter((x) => x.esito === 'errore').length} su ${tre.length}` })
    voci.push({ nome: 'Numeri saltati', valore: String(prove.filter((x) => x.esito === 'mancata').length) })
  }
  if (gioco.id === 'flanker' || gioco.id === 'stroop') {
    const c = rtTipo('congruente'); const i = rtTipo('incongruente')
    voci.push({ nome: 'Errori', valore: String(prove.filter((x) => x.esito === 'sbagliato').length) })
    voci.push({ nome: 'Rallentamento quando c\u2019è il trucco', valore: c != null && i != null ? `${i - c} ms` : '–' })
  }
  if (gioco.id === 'cambio') {
    const r = rtTipo('ripeti'); const c = rtTipo('cambio')
    voci.push({ nome: 'Errori', valore: String(prove.filter((x) => x.esito === 'sbagliato').length) })
    voci.push({ nome: 'Rallentamento al cambio di colore', valore: r != null && c != null ? `${c - r} ms` : '–' })
  }
  if (gioco.id === 'nback') {
    const b = prove.filter((x) => x.tipo === 'bersaglio')
    voci.push({ nome: 'Uguali presi', valore: `${b.filter((x) => x.esito === 'ok').length} su ${b.length}` })
    voci.push({ nome: 'Toccato per sbaglio', valore: String(prove.filter((x) => x.esito === 'errore').length) })
  }
  const stelle = precisione >= 95 ? 3 : precisione >= 85 ? 2 : precisione >= 70 ? 1 : 0
  return { precisione, stelle, voci }
}

// ---------- Andamento nel tempo ----------
// Velocità dei tocchi giusti lungo il gioco e cosa succede subito dopo un errore.
const SOGLIA = 25 // ms: sotto questa differenza la velocità si considera uguale
const ERRORE = (e) => e === 'errore' || e === 'sbagliato'

export function andamento(prove) {
  const punti = []
  const errori = []
  prove.forEach((p, i) => {
    const prima = prove[i - 1]
    if (ERRORE(p.esito)) errori.push({ t: p.t, esito: p.esito })
    if (p.esito === 'ok' && p.rt != null) punti.push({ t: p.t, rt: p.rt, dopoErrore: !!prima && ERRORE(prima.esito) })
  })
  // media mobile su 5 tocchi
  const linea = punti.map((p, i) => {
    const fin = punti.slice(Math.max(0, i - 2), i + 3)
    return { t: p.t, rt: media(fin.map((x) => x.rt)) }
  })

  // primo terzo contro ultimo terzo dei tocchi giusti
  let trend = null
  if (punti.length >= 6) {
    const k = Math.floor(punti.length / 3)
    const inizio = media(punti.slice(0, k).map((x) => x.rt))
    const fine = media(punti.slice(-k).map((x) => x.rt))
    const d = fine - inizio
    trend = { inizio, fine, d, testo:
      Math.abs(d) < SOGLIA ? 'Stabile: velocità costante dall\u2019inizio alla fine.'
        : d > 0 ? `In calo: alla fine sei più lento di ${d} ms (stanchezza o attenzione che cala).`
          : `In crescita: alla fine sei più veloce di ${-d} ms.` }
  }

  // dopo un errore: tocco giusto subito dopo un errore contro tocco giusto dopo una risposta giusta
  let dopo = null
  const rtDopoErr = punti.filter((p) => p.dopoErrore).map((p) => p.rt)
  const rtDopoOk = prove.map((p, i) => (p.esito === 'ok' && p.rt != null && i > 0 && (prove[i - 1].esito === 'ok' || prove[i - 1].esito === 'inibito') ? p.rt : null)).filter((x) => x != null)
  const errDiFila = prove.filter((p, i) => i > 0 && ERRORE(p.esito) && ERRORE(prove[i - 1].esito)).length
  if (!errori.length) dopo = { testo: 'Nessun errore: non c\u2019è niente da confrontare.' }
  else if (!rtDopoErr.length || !rtDopoOk.length) dopo = { testo: 'Troppi pochi tocchi giusti dopo un errore per confrontare.' }
  else {
    const d = media(rtDopoErr) - media(rtDopoOk)
    dopo = { d, n: rtDopoErr.length, testo:
      Math.abs(d) < SOGLIA ? `Dopo un errore mantieni la stessa velocità (${d > 0 ? '+' : ''}${d} ms).`
        : d > 0 ? `Dopo un errore rallenti di ${d} ms: ti controlli di più prima di toccare.`
          : `Dopo un errore acceleri di ${-d} ms: attenzione, è lì che si rischia di sbagliare ancora.` }
  }
  return { punti, errori, linea, trend, dopo, errDiFila }
}

// ---------- Analisi dei casi Stroop ----------
// Uguale = parola e colore coincidono (ROSSO scritto in rosso); Trucco = non coincidono (ROSSO scritto in blu).
export function analisiStroop(prove) {
  const cond = (tipo) => {
    const tutte = prove.filter((p) => p.tipo === tipo)
    const giuste = tutte.filter((p) => p.esito === 'ok' && p.rt != null)
    return {
      n: tutte.length,
      rt: media(giuste.map((p) => p.rt)),
      precisione: tutte.length ? Math.round((giuste.length / tutte.length) * 100) : null,
      sbagliate: tutte.filter((p) => p.esito === 'sbagliato').length,
      mancate: tutte.filter((p) => p.esito === 'mancata').length,
    }
  }
  const uguale = cond('congruente')
  const trucco = cond('incongruente')
  const out = { uguale, trucco }

  // costo del trucco (effetto Stroop)
  if (uguale.rt != null && trucco.rt != null) {
    const d = trucco.rt - uguale.rt
    out.costo = { d, perc: Math.round((d / uguale.rt) * 100), testo:
      d < 40 ? 'Piccolo: la parola scritta ti inganna poco.'
        : d <= 120 ? 'Nella media: la parola scritta ti rallenta un po\u2019.'
          : 'Grande: la parola scritta ti inganna ancora molto, da allenare.' }
  }

  // errori col trucco: quanti erano "ho letto la parola" invece del colore
  const errTrucco = prove.filter((p) => p.tipo === 'incongruente' && p.esito === 'sbagliato')
  const letture = errTrucco.filter((p) => p.val === p.parola).length
  out.letture = { letture, totale: errTrucco.length }

  // adattamento: il trucco costa meno se arriva subito dopo un altro trucco?
  const dopo = (prevTipo) => media(prove
    .map((p, i) => (i > 0 && p.tipo === 'incongruente' && p.esito === 'ok' && prove[i - 1].tipo === prevTipo && prove[i - 1].esito === 'ok' ? p.rt : null))
    .filter((x) => x != null))
  const dopoU = dopo('congruente')
  const dopoT = dopo('incongruente')
  if (dopoU != null && dopoT != null) {
    const d = dopoU - dopoT
    out.adatta = { dopoU, dopoT, d, testo:
      d >= 25 ? `Ti adatti: un trucco subito dopo un altro ti costa ${d} ms in meno.`
        : d <= -25 ? `Due trucchi di fila ti rallentano di più (+${-d} ms): il controllo si stanca.`
          : 'Il trucco ti costa uguale, che arrivi dopo un altro trucco o no.' }
  }

  // il costo del trucco nella prima e nella seconda metà del gioco
  const fine = Math.max(...prove.map((p) => p.t || 0), 1)
  const costoMeta = (a, b) => {
    const pr = prove.filter((p) => p.t >= a && p.t < b && p.esito === 'ok' && p.rt != null)
    const u = pr.filter((p) => p.tipo === 'congruente').map((p) => p.rt)
    const t = pr.filter((p) => p.tipo === 'incongruente').map((p) => p.rt)
    return u.length >= 2 && t.length >= 2 ? media(t) - media(u) : null
  }
  const c1 = costoMeta(0, fine / 2)
  const c2 = costoMeta(fine / 2, fine + 1)
  if (c1 != null && c2 != null) {
    const d = c2 - c1
    out.meta = { c1, c2, testo:
      Math.abs(d) < 25 ? 'Il costo del trucco resta uguale dall\u2019inizio alla fine.'
        : d < 0 ? `Nella seconda metà il trucco ti costa ${-d} ms in meno: impari a ignorare la parola.`
          : `Nella seconda metà il trucco ti costa ${d} ms in più: il controllo cala con la fatica.` }
  }
  return out
}
