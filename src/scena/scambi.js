// Costruisce gli scambi: chi colpisce, quando, dove rimbalza la palla e con che colpo si risponde.
// Uno scambio è un copione con tempi in millisecondi: la scena lo disegna, l'audio lo suona.
import { CT, SUPERFICI, preparaTraiettoria } from './campo3d.js'

// Tempo tra il colpo dell'avversario e il tuo (T) e tra il suo servizio e la tua risposta (serv), in secondi.
// Riferimenti: circa 1,3 s a colpo nel singolare maschile internazionale (meta-analisi, Sports Medicine 2023);
// servizio-risposta 0,81 s ATP, 1,26 s Under 12, 1,42 s Under 10 (dati FITP).
export const LIVELLI = {
  scuola: { nome: 'Scuola tennis', breve: 'Scuola', T: 2.1, serv: 1.4 },
  agonisti: { nome: 'Agonisti', breve: 'Agonisti', T: 1.7, serv: 1.05 },
  pro: { nome: 'Pro', breve: 'Pro', T: 1.35, serv: 0.82 },
}

export const COLORE_COLPO = { dritto: '#EEE300', rovescio: '#3DB8FF', smorzata: '#4BE07A', pallonetto: '#C58BFF', smash: '#EEE300' }

// Le figure sono disegnate più grandi del vero per vederle da lontano: la palla si colpisce alla loro altezza
export const KT = 1.3, KA = 1.55
const LATI = { sx: -1, ce: 0, dx: 1 }
const col = (s) => (s < 0 ? [-CT.singolo, -1.37] : s > 0 ? [1.37, CT.singolo] : [-1.37, 1.37])

// Dove si colpisce ogni tipo di palla. k = durata rispetto al colpo profondo.
function geometria(spec, r) {
  const s = LATI[spec.lato] ?? 0
  const j = (a) => (r() - 0.5) * 2 * a
  switch (spec.tipo) {
    case 'angolata': return { P1: [s * 4.8, 0.95, -10.8], zb: -6.9 + j(0.45), k: 0.98, zona: [s < 0 ? -CT.doppio : 2.3, s < 0 ? -2.3 : CT.doppio, -CT.fondo, -4.8] }
    case 'corta': return { P1: [s * 2.3 + j(0.3), 1, -6.9], zb: -4.6 + j(0.4), k: 1, zona: [...col(s), -CT.servizio, 0] }
    case 'smorzata': return { P1: [s * 2.5 + j(0.3), 0.45, -3.1], zb: -2 + j(0.25), k: 1.36, zona: [...col(s), -4, 0], margine: 0.35 }
    case 'pallonetto': return { P1: [s * 1.8 + j(0.3), 1.45, -12.9], zb: -9.9 + j(0.5), k: 1.75, zona: [...col(s), -CT.fondo, -7.6], margine: 2.6 }
    case 'smash': return { P1: [s * 1 + j(0.2), 2.6, -4.7], k: 1.3, zona: [...col(s), -CT.servizio, -1.5], margine: 2.6 }
    case 'volee': return { P1: [s * 1.75 + j(0.25), 1.1, -3.1], k: 0.74, zona: [...col(s), -5, 0], margine: 0.3 }
    case 'riflesso': return { P1: [s * 1.5 + j(0.2), 1.1, -2.9], k: 0.5, zona: [...col(s), -5, 0], margine: 0.3 }
    default: return { P1: [s * 3 + j(s ? 0.3 : 0.5), 1, -12.5], zb: -9.4 + j(0.8), k: 1, zona: [...col(s), -CT.fondo, -CT.servizio] }
  }
}

// Che colpo si gioca: dipende da dove arriva la palla rispetto a te e dalla mano
export function colpoPer(x, mano, tipo, base = 0) {
  if (tipo === 'smash') return 'smash'
  const d = x - base
  const destra = Math.abs(d) < 0.7 ? mano === 'dx' : d > 0
  return destra === (mano === 'dx') ? 'dritto' : 'rovescio'
}

const NOMI = { dritto: 'Dritto', rovescio: 'Rovescio', smash: 'Smash' }
function etichetta(tipo, colpo, spec) {
  if (spec.vincente) return { g: 'Corri!', p: '' }
  switch (tipo) {
    case 'corta': return { g: 'Attacca', p: `di ${NOMI[colpo].toLowerCase()}` }
    case 'smorzata': return { g: 'Smorzata', p: `prendila di ${NOMI[colpo].toLowerCase()}` }
    case 'pallonetto': return { g: 'Pallonetto', p: 'torna indietro' }
    case 'smash': return { g: 'Smash', p: '' }
    case 'volee': case 'riflesso': return { g: 'Volée', p: `di ${NOMI[colpo].toLowerCase()}` }
    default: return { g: NOMI[colpo], p: tipo === 'angolata' ? 'largo' : '' }
  }
}

/* conf: { livello, superficie, mano, ritmo: 'partita' | 'cesto', inizio: 'servi' | 'rispondi' | 'scambio',
           latoServizio: 'dx' | 'sx', palle: [spec], esito: 'tu' | 'avv' | null }
   spec: { tipo, lato: 'sx' | 'ce' | 'dx', vai: 'rete' | 'fondo', dir (solo servizio): 'esterno' | 'corpo' | 'T' } */
export function creaScambio(conf, r = Math.random) {
  const L = LIVELLI[conf.livello] || LIVELLI.agonisti
  const S = SUPERFICI[conf.superficie] || SUPERFICI.terra
  const T = L.T * 1000 * S.ritmo
  const Ts = L.serv * 1000 * S.ritmo
  const mano = conf.mano || 'dx'
  const h = mano === 'dx' ? 1 : -1
  const ls = conf.latoServizio === 'sx' ? -1 : 1 // lato da cui si gioca il punto, visto da te
  const legs = [], colpi = [], suoni = [], tu = [], avv = [], gesti = [], gestiAvv = []
  const palle = conf.palle.map((p) => ({ ...p }))
  const cesto = conf.ritmo === 'cesto'
  const leg = (l) => { preparaTraiettoria(l); legs.push(l); return l }
  let tA // istante del prossimo colpo dell'avversario
  let pA // punto da cui colpisce
  let base = [0, -12.6]
  const casa = (dove) => (dove === 'rete' ? [0, -3.7] : [0, -12.6])

  if (conf.inizio === 'servi') {
    base = [0.75 * ls, -12.15]
    tu.push({ t: 0, x: base[0], z: base[1] })
    const t0 = 2100
    suoni.push({ t: 420, s: 'rimbalzo', v: 0.7 }, { t: 900, s: 'rimbalzo', v: 0.7 })
    gesti.push({ t: t0, g: 'servizio' })
    suoni.push({ t: t0, s: 'servizio', chi: 'tu' })
    const xr = -ls * (3.1 + (r() - 0.5) * 1.6)
    avv.push({ t: 0, x: -ls * 3.2, z: 12.6 }, { t: t0, x: -ls * 3.2, z: 12.6 }, { t: t0 + Ts * 0.8, x: xr, z: 12.5 })
    const P0 = [base[0] + 0.3 * h, 2.7 * KT, -11.8]
    const zb = 5.2 + (r() - 0.5) * 1.6
    const P1 = [xr, 1 * KA, 12.3]
    leg({ chi: 'tu', servizio: true, t0, tb: t0 + Ts * 0.6, t1: t0 + Ts, P0, B: [P0[0] + (P1[0] - P0[0]) * ((zb - P0[2]) / (P1[2] - P0[2])), 0, zb], P1, margine: 0.12 })
    suoni.push({ t: t0 + Ts * 0.6, s: 'rimbalzo', v: 0.4 })
    tA = t0 + Ts; pA = P1
    // serve e volée: sul colpo di risposta lo split step è vicino alla riga del servizio, non già a rete
    base = palle[0]?.dopoServizio === 'rete' ? [0, -11.6 + Math.min(4.3, 4.4 * ((Ts - 160) / 1000))] : casa('fondo')
    tu.push({ t: t0 + 160, x: tu[0].x, z: -11.6 })
  } else if (conf.inizio === 'rispondi') {
    const x0 = -ls * 0.7
    base = [ls * 3.3, -12.7]
    tu.push({ t: 0, x: base[0], z: base[1] })
    avv.push({ t: 0, x: x0, z: 12.15 })
    suoni.push({ t: 420, s: 'rimbalzo', v: 0.35 }, { t: 860, s: 'rimbalzo', v: 0.35 })
    tA = 2000; pA = [x0 - 0.35, 2.7 * KA, 11.8]
    palle[0] = { ...palle[0], tipo: 'servizio' }
  } else {
    tu.push({ t: 0, x: 0, z: -12.6 })
    if (conf.partenza === 'rete') { base = casa('rete'); tu[0] = { t: 0, x: 0, z: -3.7 } }
    const x0 = cesto ? 0 : (r() - 0.5) * 2
    avv.push({ t: 0, x: 0, z: cesto ? 8.2 : 12.6 }, { t: 1100, x: x0, z: cesto ? 8.2 : 12.4 })
    tA = 1300; pA = [x0 - 1.4, 1 * KA, cesto ? 8 : 12.1]
  }

  const n = palle.length
  for (let i = 0; i < n; i++) {
    const sp = palle[i]
    // ---- colpo dell'avversario e palla verso di te
    let l
    if (sp.tipo === 'servizio') {
      const dir = sp.dir || 'esterno'
      const xb = { T: 0.5, corpo: 1.95, esterno: 3.35 }[dir] * ls
      const zb = -5.2 + (r() - 0.5) * 1.5
      const f = (-12.5 - pA[2]) / (zb - pA[2])
      const P1 = [pA[0] + (xb - pA[0]) * f, 1.05 * KT, -12.5]
      const z3 = { T: [0, 1.37], corpo: [1.37, 2.74], esterno: [2.74, CT.singolo] }[dir].map((v) => v * ls).sort((a, b) => a - b)
      const colpo = dir === 'corpo' ? 'dritto' : colpoPer(P1[0], mano, '', base[0])
      l = leg({ chi: 'avv', servizio: true, t0: tA, tb: tA + Ts * 0.6, t1: tA + Ts, P0: pA, B: [xb, 0, zb], P1, margine: 0.12, tipo: 'servizio', dir, colpo, zona: [...z3, -CT.servizio, 0], testo: { g: { T: 'Al T', corpo: 'Al corpo', esterno: 'Esterno' }[dir], p: `di ${NOMI[colpo].toLowerCase()}` } })
      gestiAvv.push({ t: tA, g: 'servizio' })
      suoni.push({ t: tA, s: 'servizio', chi: 'avv' })
    } else {
      const g = geometria(sp, r)
      // tempo minimo per poterci arrivare davvero: la smorzata si rincorre per più di 9 metri
      const dur = Math.max(T * g.k * (sp.vincente ? 0.86 : 1) * (sp.k || 1), sp.tipo === 'smorzata' && base[1] < -10 ? 2150 : 0)
      const P1 = g.P1
      P1[1] *= sp.tipo === 'volee' || sp.tipo === 'riflesso' ? 1.5 : KT
      if (sp.dopoServizio) { P1[2] = base[1] + 1.7; P1[1] = 1.3; P1[0] *= 1.1 }
      if (sp.vincente) P1[0] = Math.sign(P1[0] || 1) * 4.6
      const colpo = colpoPer(P1[0], mano, sp.tipo, 0)
      const B = g.zb == null ? null : [pA[0] + (P1[0] - pA[0]) * ((g.zb - pA[2]) / (P1[2] - pA[2])), 0, g.zb]
      l = leg({ chi: 'avv', t0: tA, tb: B ? tA + dur * 0.72 : null, t1: tA + dur, P0: pA, B, P1, margine: g.margine, tipo: sp.tipo, colpo, zona: g.zona, vincente: !!sp.vincente, passante: sp.passante, testo: etichetta(sp.tipo, colpo, sp) })
      const gA = pA[1] > 3 ? 'servizio' : pA[0] - (avvX(avv, tA)) < 0 ? 'dritto' : 'rovescio'
      gestiAvv.push({ t: tA, g: pA[2] < 5 ? `volee_${gA}` : gA })
      suoni.push({ t: tA, s: 'colpo', chi: 'avv', v: sp.tipo === 'smorzata' ? 0.4 : 0.8 })
    }
    l.colore = l.tipo === 'smorzata' ? COLORE_COLPO.smorzata : l.tipo === 'pallonetto' ? COLORE_COLPO.pallonetto : COLORE_COLPO[l.colpo]
    if (l.B) suoni.push({ t: l.tb, s: 'rimbalzo', v: 1 })
    // ---- tu: split step sul suo colpo, poi verso la palla
    gesti.push({ t: tA, g: 'split' })
    // si recupera verso la posizione base finché c'è tempo: se la palla torna subito, si riparte da dove si è arrivati
    const ult = tu[tu.length - 1]
    const tb0 = Math.max(tA, ult.t + 60)
    const manca = Math.hypot(base[0] - ult.x, base[1] - ult.z), fa = (4.6 * (tb0 - ult.t)) / 1000
    const q = i > 0 && manca > fa ? fa / manca : 1
    const qui = [ult.x + (base[0] - ult.x) * q, ult.z + (base[1] - ult.z) * q]
    tu.push({ t: tb0, x: qui[0], z: qui[1] })
    const lato = l.colpo === 'smash' ? 0.25 * h : l.colpo === 'dritto' ? h : -h
    const cx = l.P1[0] - lato * (l.colpo === 'smash' ? 1 : 1.2)
    const cz = l.P1[2] - (l.colpo === 'smash' ? 0.2 : 0.15)
    l.arrivo = [cx, cz]
    const arriva = sp.vincente ? l.t1 + 250 : l.t1 - Math.min(230, (l.t1 - l.t0) * 0.18)
    tu.push({ t: Math.max(tA + 170, tb0 + 1), x: qui[0], z: qui[1] })
    if (sp.vincente) tu.push({ t: arriva, x: qui[0] + (cx - qui[0]) * 0.8, z: cz })
    else tu.push({ t: arriva, x: cx, z: cz }, { t: l.t1 + 120, x: cx, z: cz })
    if (sp.vincente) { l.tf = l.t1 + 900; break }
    const volo = !l.B && l.colpo !== 'smash'
    gesti.push({ t: l.t1, g: l.colpo === 'smash' ? 'smash' : volo ? `volee_${l.colpo}` : l.colpo })
    suoni.push({ t: l.t1, s: l.colpo === 'smash' ? 'servizio' : 'colpo', chi: 'tu', v: volo ? 0.6 : 1 })
    colpi.push({ t: l.t1, colpo: l.colpo, tipo: l.tipo, dir: l.dir, x: l.P1[0], z: l.P1[2] })
    // ---- la tua palla di ritorno
    if (sp.vai) base = casa(sp.vai)
    else if (l.P1[2] > -8) base = casa('rete')
    else base = casa('fondo')
    const prossima = palle[i + 1]
    const ultima = i === n - 1
    const daRete = l.P1[2] > -5.5
    if (ultima || sp.passante) {
      // chiude lo scambio
      const s = Math.sign(l.P1[0]) || 1
      const vinta = conf.esito === 'tu'
      const A = sp.passante ? { incrociato: [-s * 3.5, 6.2], lungolinea: [s * 3.5, 9.6], pallonetto: [-s * 1.2, 10.4] }[sp.passante]
        : vinta ? [(r() < 0.5 ? -1 : 1) * 3.3, daRete ? 7 : 10.2] : [(r() - 0.5) * 3, 9]
      const du = (sp.passante === 'pallonetto' ? 1.35 : daRete ? 0.5 : 0.72) * T
      const lu = leg({ chi: 'tu', t0: l.t1, tb: l.t1 + du, t1: l.t1 + du * 1.4, P0: l.P1, B: [A[0], 0, A[1]], P1: [A[0] + (A[0] - l.P1[0]) * 0.28, 0.8, Math.min(16, A[1] + (A[1] - l.P1[2]) * 0.28)], margine: sp.passante === 'pallonetto' ? 3 : 0.25, tf: l.t1 + du * 1.4 + 500, vincente: vinta })
      suoni.push({ t: lu.tb, s: 'rimbalzo', v: 0.5 })
      l.fine = lu
      tu.push({ t: l.t1 + 1500, x: base[0], z: base[1] })
      const xa = avvX(avv, l.t1)
      if (sp.passante) lu.soluzione = sp.passante
      else avv.push({ t: Math.max(l.t1, avv[avv.length - 1].t + 1), x: xa, z: 12.6 }, { t: lu.tb, x: xa + (A[0] - xa) * (vinta ? 0.5 : 0.9), z: 12.4 })
      break
    }
    const Tr = cesto ? T * 0.5 : T * (daRete ? 0.8 : l.tipo === 'pallonetto' ? 1.2 : 1)
    const xa = cesto ? (r() - 0.5) * 1.2 : (r() - 0.5) * 6
    const sale = !!prossima.passante
    const za = cesto ? 8 : sale ? 6.6 : 12.2
    const nA = l.t1 + Tr
    if (cesto) {
      const A = [(r() - 0.5) * 5, 9.5]
      const lu = leg({ chi: 'tu', t0: l.t1, tb: l.t1 + T * 0.7, t1: l.t1 + T * 0.95, P0: l.P1, B: [A[0], 0, A[1]], P1: [A[0] * 1.2, 0.7, 13.5], margine: 0.3, tf: l.t1 + T * 0.95 + 300 })
      suoni.push({ t: lu.tb, s: 'rimbalzo', v: 0.3 })
    } else {
      const P1 = [xa, 1 * KA, za]
      const zb = sale ? 4.4 : 8.8 + (r() - 0.5) * 2
      leg({ chi: 'tu', t0: l.t1, tb: l.t1 + Tr * 0.72, t1: nA, P0: l.P1, B: [l.P1[0] + (xa - l.P1[0]) * ((zb - l.P1[2]) / (za - l.P1[2])), 0, zb], P1, margine: l.tipo === 'pallonetto' ? 1.4 : 0.25 })
      suoni.push({ t: l.t1 + Tr * 0.72, s: 'rimbalzo', v: 0.35 })
    }
    const spA = r() < 0.6 ? 1.4 : -1.4
    avv.push({ t: Math.max(l.t1, avv[avv.length - 1].t + 1), x: pA[0] * 0.35, z: cesto ? 8.2 : 12.6 })
    avv.push({ t: nA - 160, x: xa + spA, z: za + 0.2 }, { t: nA + 140, x: xa + spA, z: za + 0.2 })
    tA = nA; pA = [xa, 1 * KA, za]
    if (sale) {
      // l'avversario attacca e copre un lato della rete: si gioca dove non c'è
      const s = LATI[prossima.lato] || 1
      const arr = nA + T * (prossima.k || 1)
      const c = { incrociato: [s * 1.9, 2.6], lungolinea: [-s * 1.3, 2.6], pallonetto: [s * 0.2, 1.25] }[prossima.passante]
      avv.push({ t: nA + 300, x: xa * 0.6, z: 5.4 }, { t: arr - 430, x: c[0], z: c[1] }, { t: arr + 900, x: c[0], z: c[1] })
    }
  }
  legs.forEach((l) => { l.tf = l.tf ?? l.t1 })
  suoni.sort((a, b) => a.t - b.t)
  const durata = Math.max(...legs.map((l) => l.tf), colpi.length ? colpi[colpi.length - 1].t + 900 : 0)
  // metri percorsi sulla carta: utile per stimare il carico
  let metri = 0
  for (let i = 1; i < tu.length; i++) metri += Math.hypot(tu[i].x - tu[i - 1].x, tu[i].z - tu[i - 1].z)
  return { legs, colpi, suoni, tu, avv, gesti, gestiAvv, durata, metri, inizioGioco: legs[0]?.t0 ?? 0, esito: conf.esito || null, mano, inizio: conf.inizio, latoServizio: conf.latoServizio }
}

function avvX(k, t) {
  if (!k.length) return 0
  for (let i = k.length - 1; i >= 0; i--) if (k[i].t <= t) {
    const b = k[i + 1]
    if (!b) return k[i].x
    return k[i].x + (b.x - k[i].x) * ((t - k[i].t) / (b.t - k[i].t))
  }
  return k[0].x
}

// Posizione lungo i fotogrammi chiave, con partenza e arrivo morbidi
export function posizione(k, t) {
  if (t <= k[0].t) return { x: k[0].x, z: k[0].z }
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i].t) {
      const a = k[i - 1], b = k[i]
      const u = (t - a.t) / Math.max(1, b.t - a.t)
      const e = u * u * (3 - 2 * u)
      return { x: a.x + (b.x - a.x) * e, z: a.z + (b.z - a.z) * e }
    }
  }
  const f = k[k.length - 1]
  return { x: f.x, z: f.z }
}

// ---------- Schemi di gioco ----------
const altro = (l) => (l === 'dx' ? 'sx' : 'dx')
const testa = (r) => (r() < 0.5 ? 'dx' : 'sx')
const D = (lato, extra) => ({ tipo: 'profonda', lato, ...extra })

export const SCHEMI = {
  // una a destra, una a sinistra
  tergicristallo: (n, r) => { let l = testa(r); return Array.from({ length: n }, () => { const p = D(l); l = altro(l); return p }) },
  // si resta in diagonale, poi arriva il lungolinea
  diagonale: (n, r) => { const l = testa(r); const q = Math.max(2, n - 1 - Math.floor(r() * 2)); return Array.from({ length: n }, (_, i) => D(i < q ? l : altro(l))) },
  // aperture di campo: angoli e recupero al centro
  angoli: (n, r) => { let l = testa(r); return Array.from({ length: n }, (_, i) => { if (i % 3 === 2) return D('ce'); const p = { tipo: 'angolata', lato: l }; l = altro(l); return p }) },
  // palla corta, approccio, volée e chiusura
  cortaRete: (n, r) => {
    const o = Array.from({ length: Math.max(1, n - 3) }, () => D(testa(r)))
    const l = testa(r)
    o.push({ tipo: 'corta', lato: l, vai: 'rete' }, { tipo: 'volee', lato: altro(l) })
    o.push(r() < 0.4 ? { tipo: 'smash', lato: testa(r) } : { tipo: 'volee', lato: l })
    return o
  },
  // smorzata in avanti e pallonetto all'indietro
  smorzataPallonetto: (n, r) => {
    const o = Array.from({ length: Math.max(1, n - 2) }, () => D(testa(r)))
    const l = testa(r)
    o.push({ tipo: 'smorzata', lato: l, vai: 'rete' })
    o.push(r() < 0.65 ? { tipo: 'pallonetto', lato: altro(l), vai: 'fondo' } : { tipo: 'volee', lato: altro(l) })
    return o
  },
  riflessi: (n, r) => { let l = testa(r); return Array.from({ length: n }, () => { const p = { tipo: 'riflesso', lato: l }; l = r() < 0.6 ? altro(l) : l; return p }) },
  // l'avversario sale a rete: si gioca dove non c'è
  passante: (n, r) => {
    const o = Array.from({ length: Math.max(1, n - 1) }, () => D(testa(r)))
    const p = r()
    o.push(D(testa(r), { passante: p < 0.42 ? 'incrociato' : p < 0.78 ? 'lungolinea' : 'pallonetto' }))
    return o
  },
  // servizio + 1: la risposta arriva e si comanda subito
  servizioUno: (n, r) => { const l = testa(r); const corta = r() < 0.45; const o = [corta ? { tipo: 'corta', lato: l } : D(r() < 0.25 ? 'ce' : l)]; while (o.length < n) o.push(corta ? { tipo: 'volee', lato: altro(l) } : D(altro(l))); return o },
  servizioVolee: (n, r) => { const l = testa(r); const o = [{ tipo: 'volee', lato: l, dopoServizio: 'rete' }]; while (o.length < n) o.push(r() < 0.35 ? { tipo: 'smash', lato: testa(r) } : { tipo: 'volee', lato: altro(l) }); return o },
  risposta: (n, r) => { const o = [{ tipo: 'servizio', dir: ['esterno', 'T', 'corpo', 'esterno', 'T'][Math.floor(r() * 5)] }]; while (o.length < n) o.push(D(testa(r))); return o },
  // come in partita: diagonali, aperture, palle corte, smorzate e gioco a rete
  partita: (n, r, superficie = 'terra') => {
    const att = { terra: 0.13, cemento: 0.2, erba: 0.28 }[superficie] ?? 0.18
    const smo = { terra: 0.12, cemento: 0.07, erba: 0.06 }[superficie] ?? 0.08
    const o = []
    let pos = 'fondo', l = testa(r)
    while (o.length < n) {
      const p = r()
      const resto = n - o.length
      if (pos === 'fondo') {
        if (resto >= 2 && p < att) { l = testa(r); o.push({ tipo: 'corta', lato: l, vai: 'rete' }); pos = 'rete' }
        else if (o.length && p < att + smo) { l = testa(r); o.push({ tipo: 'smorzata', lato: l, vai: 'rete' }); pos = 'rete' }
        else {
          const q = r()
          l = q < 0.16 ? 'ce' : q < 0.6 && l !== 'ce' ? l : l === 'ce' ? testa(r) : altro(l)
          o.push(l !== 'ce' && r() < 0.22 ? { tipo: 'angolata', lato: l } : D(l))
        }
      } else if (p < 0.6) { l = testa(r); o.push({ tipo: 'volee', lato: l }) }
      else if (p < 0.8) o.push({ tipo: 'smash', lato: testa(r) })
      else { o.push({ tipo: 'pallonetto', lato: testa(r), vai: 'fondo' }); pos = 'fondo' }
    }
    return o
  },
}

// Quante palle colpisci in un punto: per lo più scambi corti, ogni tanto uno lungo, come in partita
export function lunghezzaScambio(tipo, superficie, r = Math.random) {
  if (tipo === 'corti') return 1 + Math.floor(r() * 3)
  if (tipo === 'lunghi') return 4 + Math.floor(r() * 5)
  const p = { terra: [0.19, 0.25, 0.2, 0.14, 0.09, 0.06, 0.04, 0.03], cemento: [0.27, 0.28, 0.18, 0.11, 0.07, 0.05, 0.02, 0.02], erba: [0.36, 0.3, 0.16, 0.09, 0.05, 0.02, 0.01, 0.01] }[superficie] || [0.27, 0.28, 0.18, 0.11, 0.07, 0.05, 0.02, 0.02]
  let x = r()
  for (let i = 0; i < p.length; i++) { x -= p[i]; if (x <= 0) return i + 1 }
  return p.length
}
