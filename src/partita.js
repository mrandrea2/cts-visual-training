// Motore delle partite simulate e degli esercizi sul campo: scambi, punteggio, recuperi, resoconto.
// Un solo orologio (che si ferma in pausa) guida disegno e suoni. Nulla viene salvato.
import * as audio from './audio.js'
import { creaScambio, SCHEMI, lunghezzaScambio, posizione } from './scena/scambi.js'

export function creaOrologio(aOgniFrame) {
  let t = 0, ultimo = performance.now(), pausa = false, vivo = true
  const attese = new Set()
  function giro() {
    if (!vivo) return
    const ora = performance.now()
    let dt = ora - ultimo
    ultimo = ora
    if (dt > 500) dt = 16 // app in secondo piano: il tempo non salta in avanti
    if (!pausa) {
      t += dt
      for (const a of [...attese]) if (t >= a.t) { attese.delete(a); a.ok() }
    }
    aOgniFrame(t, pausa)
    requestAnimationFrame(giro)
  }
  requestAnimationFrame(giro)
  return {
    get t() { return t },
    get pausa() { return pausa },
    set pausa(v) { pausa = v },
    attendi: (ms) => new Promise((ok, no) => { if (!vivo) no(new Error('stop')); else attese.add({ t: t + ms, ok, no }) }),
    ferma: () => { vivo = false; for (const a of attese) a.no(new Error('stop')); attese.clear() },
  }
}

// ---------- Punteggio ----------
const PT = ['0', '15', '30', '40']
const VOCE = ['zero', 'quindici', 'trenta', 'quaranta']
export function creaPunteggio({ primo = 'avv', game = 2, killer = false }) {
  let s = { p: { tu: 0, avv: 0 }, g: { tu: 0, avv: 0 }, serve: primo }
  const altro = (c) => (c === 'tu' ? 'avv' : 'tu')
  const giocati = () => s.g.tu + s.g.avv
  return {
    copia: () => JSON.parse(JSON.stringify(s)),
    ripristina: (v) => { s = JSON.parse(JSON.stringify(v)) },
    get serve() { return s.serve },
    get game() { return s.g },
    get lato() { return (s.p.tu + s.p.avv) % 2 === 0 ? 'dx' : 'sx' },
    finita: () => giocati() >= game,
    giocati,
    // assegna il punto e dice cosa è successo
    assegna(chi) {
      s.p[chi]++
      const a = s.p[chi], b = s.p[altro(chi)]
      const vinto = a >= 4 && (killer ? a > b : a - b >= 2)
      if (!vinto) return { game: false }
      s.g[chi]++
      s.p = { tu: 0, avv: 0 }
      s.serve = altro(s.serve)
      return { game: true, chi }
    },
    testo() {
      const { tu, avv } = s.p
      if (tu >= 3 && avv >= 3) {
        if (tu === avv) return { tu: '40', avv: '40' }
        return tu > avv ? { tu: 'V', avv: '40' } : { tu: '40', avv: 'V' }
      }
      return { tu: PT[tu], avv: PT[avv] }
    },
    // come lo chiama l'arbitro: prima il punteggio di chi serve
    voce() {
      const a = s.p[s.serve], b = s.p[altro(s.serve)]
      if (a >= 3 && b >= 3) {
        if (a === b) return killer ? 'quaranta pari, punto decisivo' : 'parità'
        return (s.p.tu > s.p.avv ? 'vantaggio tuo' : 'vantaggio avversario')
      }
      if (a === b) return `${VOCE[a]} pari`
      return `${VOCE[a]} ${VOCE[b]}`
    },
    // il punto che sta per giocarsi pesa di più?
    momento() {
      const { tu, avv } = s.p
      const vince = (x, y) => (killer ? x >= 3 : x >= 3 && x > y)
      if (killer && tu >= 3 && avv >= 3) return 'Punto decisivo'
      if (vince(tu, avv)) return s.serve === 'tu' ? 'Palla game per te' : 'Palla break per te'
      if (vince(avv, tu)) return s.serve === 'avv' ? 'Palla game per lui' : 'Palla break per lui'
      return ''
    },
  }
}

// ---------- Tra un punto e l'altro ----------
// Le quattro fasi di Jim Loehr (la «cura dei 16 secondi»): reazione, recupero, preparazione, rituale
const ROUTINE = [
  { fino: 0.2, titolo: 'Reagisci bene', testo: 'Racchetta nell\u2019altra mano, spalle alte. Il punto è finito.' },
  { fino: 0.55, titolo: 'Respira', testo: 'Inspira in 4, espira in 6. Cammina piano.', respiro: true },
  { fino: 0.76, titolo: 'Scegli lo schema', idea: true },
  { fino: 1, titolo: 'Il tuo rituale', testo: 'Vai in posizione, occhi sulla palla.' },
]
const CAMBIO = [
  { fino: 0.35, titolo: 'Siediti e bevi', testo: 'Asciugati, sciogli le spalle.' },
  { fino: 0.6, titolo: 'Respira', testo: 'Inspira in 4, espira in 6.', respiro: true },
  { fino: 0.84, titolo: 'Fai il punto', testo: 'Cosa sta funzionando? Cosa cambi nei prossimi game?' },
  { fino: 1, titolo: 'Riattiva le gambe', testo: 'In piedi, saltelli e appoggi veloci.' },
]
const IDEE = {
  servi: { dx: ['Servizio esterno, poi attacca il lato libero.', 'Servizio al T, poi comanda di dritto.', 'Servizio al corpo, poi gioca profondo.'], sx: ['Servizio esterno, poi chiudi dall\u2019altra parte.', 'Servizio al T, poi dritto dal centro.', 'Servizio al corpo e avanti sulla palla corta.'] },
  rispondi: { dx: ['Rispondi profondo al centro.', 'Rispondi in diagonale e riprendi il campo.', 'Un passo avanti: togli tempo.'], sx: ['Rispondi profondo sul suo lato debole.', 'Rispondi in diagonale, poi cambia.', 'Alza la traiettoria e rientra nello scambio.'] },
}
const pesca = (a) => a[Math.floor(Math.random() * a.length)]

// Suoni di uno scambio, programmati un attimo prima sull'orologio audio
function suona(e, tra, superficie) {
  if (e.s === 'servizio') audio.suonoServizio(tra, e.chi === 'avv')
  else if (e.s === 'colpo') audio.suonoColpo(tra, e.v ?? 1, e.chi === 'avv')
  else audio.suonoRimbalzo(tra, e.v ?? 1, superficie)
}

/* conf comune: { tipo: 'partita' | 'esercizio', livello, superficie, mano, aiuto, mostraColpo, suoni, voce, countdown }
   partita: { game, primo, killer, recupero, cambio, scambi: 'partita' | 'corti' | 'lunghi', routine }
   esercizio: { schema, palle: [min, max], scambi, serie, recScambio, recSerie, ritmo, inizio, partenza, giocatori } */
export function creaPartita(conf, aggiorna) {
  const mondo = {
    scambio: null, segni: [], superficie: conf.superficie, mano: conf.mano, manoAvv: 'dx',
    aiuto: conf.aiuto || 'subito', mostraColpo: conf.mostraColpo !== false, mostraTu: true, fermi: {}, posto: null,
  }
  let vista = { fase: 'pronto' }
  const mostra = (p) => { vista = { ...vista, ...p }; aggiorna(vista) }
  let inizio = 0, iSuono = 0, iSegno = 0, disegna = null
  let correzione = false, salta = false
  const punti = []
  const t0 = performance.now()
  let riposoTot = 0

  const orol = creaOrologio((t, inPausa) => {
    const ts = t - inizio
    const s = mondo.scambio
    if (s && !inPausa) {
      if (conf.suoni !== false) while (iSuono < s.suoni.length && s.suoni[iSuono].t - ts < 90) { const e = s.suoni[iSuono++]; suona(e, Math.max(0, (e.t - ts) / 1000), conf.superficie) }
      const rim = s.legs.filter((l) => l.B)
      while (iSegno < rim.length && rim[iSegno].tb <= ts) { const l = rim[iSegno++]; mondo.segni.push([l.B[0], l.B[2]]); if (mondo.segni.length > 60) mondo.segni.shift() }
    }
    if (disegna) disegna(mondo, s ? ts : t)
  })

  async function gioca(s) {
    mondo.posto = null
    mondo.scambio = s
    inizio = orol.t; iSuono = 0; iSegno = 0
    await orol.attendi(s.durata)
    mondo.fermi = { tu: posizione(s.tu, s.durata), avv: posizione(s.avv, s.durata) }
    mondo.scambio = null
  }

  // porta le figure al posto giusto per il prossimo punto
  function prepara(inizioP, lato) {
    const l = lato === 'dx' ? 1 : -1
    if (inizioP === 'servi') { mondo.fermi = { tu: { x: 0.75 * l, z: -12.15 }, avv: { x: -l * 3.2, z: 12.6 } } }
    else if (inizioP === 'rispondi') { mondo.fermi = { tu: { x: l * 3.3, z: -12.7 }, avv: { x: -l * 0.7, z: 12.15 } } }
    else mondo.fermi = { tu: { x: 0, z: conf.partenza === 'rete' ? -3.7 : -12.6 }, avv: { x: 0, z: conf.ritmo === 'cesto' ? 8.2 : 12.6 } }
    mondo.posto = [mondo.fermi.tu.x, mondo.fermi.tu.z]
  }

  async function conto() {
    salta = false
    for (let n = conf.countdown ?? 3; n >= 1 && !salta; n--) {
      mostra({ fase: 'conto', valore: n })
      if (conf.suoni !== false && n <= 3) audio.bipConto(n === 1)
      for (let q = 0; q < 5 && !salta; q++) await orol.attendi(200)
    }
    if (salta) { salta = false; await orol.attendi(500) }
  }

  function registra(s, extra) {
    const ultimo = s.colpi.length ? s.colpi[s.colpi.length - 1].t : s.legs[s.legs.length - 1].t1
    punti.push({ colpi: s.colpi, gioco: Math.max(ultimo, s.legs[s.legs.length - 1].tb || 0) - s.inizioGioco, metri: s.metri, ...extra })
  }

  // ---------- Partita ----------
  async function partita() {
    const score = creaPunteggio({ primo: conf.primo, game: conf.game, killer: conf.killer })
    const stato = () => ({ serve: score.serve, punti: score.testo(), game: { ...score.game }, momento: score.momento() })
    const inizioP = () => (score.serve === 'tu' ? 'servi' : 'rispondi')
    prepara(inizioP(), score.lato)
    mostra({ ...stato(), lato: score.lato, inizioP: inizioP() })
    await conto()
    while (!score.finita()) {
      const comincia = inizioP()
      const lato = score.lato
      const esito = Math.random() < (score.serve === 'tu' ? 0.58 : 0.44) ? 'tu' : 'avv'
      const n = lunghezzaScambio(conf.scambi, conf.superficie)
      // in risposta la prima palla è il suo servizio, poi lo scambio parte da fondo campo
      const palle = comincia === 'rispondi'
        ? [{ tipo: 'servizio', dir: pesca(['esterno', 'T', 'corpo', 'esterno', 'T']) }, ...SCHEMI.partita(n - 1, Math.random, conf.superficie)]
        : SCHEMI.partita(n, Math.random, conf.superficie)
      if (esito === 'avv') {
        // chiude lui: l'ultima palla è un vincente lontano da te
        if (palle.length < 2 && comincia === 'rispondi') palle.push({ tipo: 'profonda', lato: pesca(['sx', 'dx']), vincente: true })
        else palle[palle.length - 1] = { tipo: 'profonda', lato: pesca(['sx', 'dx']), vincente: true }
      }
      const s = creaScambio({ livello: conf.livello, superficie: conf.superficie, mano: conf.mano, ritmo: 'partita', inizio: comincia, latoServizio: lato, palle, esito })
      mostra({ fase: 'punto', ...stato(), lato, inizioP: comincia, valore: null, passo: null })
      await gioca(s)
      const prima = score.copia()
      let r = score.assegna(esito)
      registra(s, { esito })
      if (score.finita()) { mostra({ fase: 'esito', chi: esito, fineGame: true, ...stato() }); if (conf.voce) audio.parla(`Gioco ${esito === 'tu' ? 'tuo' : 'avversario'}. Partita finita.`); await orol.attendi(2600); break }
      // riposo
      correzione = false; salta = false
      let chi = esito
      const annuncia = () => {
        if (!conf.voce) return
        const g = score.game
        if (r.game) audio.parla(`Gioco ${r.chi === 'tu' ? 'tuo' : 'avversario'}. ${g.tu} a ${g.avv}.${cambio() ? ' Cambio campo.' : ''}`)
        else audio.parla(score.voce())
      }
      const cambio = () => r.game && score.giocati() % 2 === 1
      const seduti = () => cambio() && score.giocati() > 1 // dopo il primo game si cambia campo senza pausa (regola 29)
      const durata = () => (seduti() ? conf.cambio : conf.recupero)
      prepara(inizioP(), score.lato)
      const idea = () => pesca(IDEE[inizioP()][score.lato])
      let id = idea()
      const tr = orol.t
      let annunciato = false
      for (let sec = 0; sec < durata() && !salta; sec++) {
        if (correzione) {
          correzione = false
          score.ripristina(prima); chi = chi === 'tu' ? 'avv' : 'tu'; r = score.assegna(chi)
          punti[punti.length - 1].esito = chi
          if (score.finita()) break
          prepara(inizioP(), score.lato); id = idea(); annuncia()
        }
        if (!annunciato && sec === 1) { annuncia(); annunciato = true }
        const u = (sec + 0.01) / durata()
        const passi = seduti() ? CAMBIO : ROUTINE
        const i = passi.findIndex((x) => u < x.fino)
        const p = passi[i < 0 ? passi.length - 1 : i]
        const resta = Math.ceil(durata() - sec)
        mostra({
          fase: sec < 2 ? 'esito' : 'riposo', chi, fineGame: r.game, cambio: cambio(), seduti: seduti(), valore: resta, ...stato(), lato: score.lato, inizioP: inizioP(),
          passo: conf.routine === false ? null : { ...p, testo: p.idea ? id : p.testo, i: i < 0 ? passi.length - 1 : i, tot: passi.length },
        })
        if (resta <= 3 && conf.suoni !== false) audio.bipConto(resta === 1)
        // un secondo alla volta, per reagire subito a «Salta» e «Correggi»
        for (let q = 0; q < 5 && !salta && !correzione; q++) await orol.attendi(200)
      }
      riposoTot += orol.t - tr
      if (score.finita()) break
    }
    return { game: { ...score.game } }
  }

  // ---------- Esercizio a schema ----------
  async function esercizio() {
    const tot = conf.scambi
    const g = Math.max(1, conf.giocatori || 1)
    let turno = 0
    const latoDi = (k) => (k % 2 === 0 ? 'dx' : 'sx')
    prepara(conf.inizio, 'dx')
    mostra({ serie: 1, scambio: 1, totScambi: tot, giocatore: g > 1 ? 1 : null })
    await conto()
    for (let se = 1; se <= conf.serie; se++) {
      for (let k = 0; k < tot; k++) {
        const [a, b] = conf.palle
        const n = a + Math.floor(Math.random() * (b - a + 1))
        const s = creaScambio({ livello: conf.livello, superficie: conf.superficie, mano: conf.mano, ritmo: conf.ritmo, inizio: conf.inizio, partenza: conf.partenza, latoServizio: latoDi(k), palle: SCHEMI[conf.schema](n, Math.random, conf.superficie), esito: null })
        mostra({ fase: 'punto', serie: se, scambio: k + 1, valore: null, giocatore: g > 1 ? (turno % g) + 1 : null, posto: null })
        await gioca(s)
        registra(s, { serie: se, giocatore: (turno % g) + 1 })
        turno++
        if (k === tot - 1) break
        salta = false
        const rec = g > 1 ? conf.recCambio ?? 6 : conf.recScambio
        prepara(conf.inizio, latoDi(k + 1))
        const tr = orol.t
        if (g > 1 && conf.suoni !== false) audio.parla(`Tocca al ${(turno % g) + 1}`)
        for (let sec = rec; sec >= 1 && !salta; sec--) {
          mostra({ fase: 'riposo', valore: sec, scambio: k + 2, giocatore: g > 1 ? (turno % g) + 1 : null, passo: null })
          if (sec <= 3 && conf.suoni !== false) audio.bipConto(sec === 1)
          for (let q = 0; q < 5 && !salta; q++) await orol.attendi(200)
        }
        riposoTot += orol.t - tr
      }
      if (conf.suoni !== false) audio.fischio()
      if (se < conf.serie) {
        salta = false
        prepara(conf.inizio, 'dx')
        const tr = orol.t
        if (g > 1 && conf.suoni !== false) audio.parla(`Recupero. Poi tocca al ${(turno % g) + 1}`)
        for (let sec = conf.recSerie; sec >= 1 && !salta; sec--) {
          mostra({ fase: 'recupero', valore: sec, serie: se + 1, scambio: 1, giocatore: g > 1 ? (turno % g) + 1 : null })
          if (sec <= 3 && conf.suoni !== false) audio.bipConto(sec === 1)
          for (let q = 0; q < 5 && !salta; q++) await orol.attendi(200)
        }
        riposoTot += orol.t - tr
      }
    }
    return {}
  }

  async function avvia() {
    let completato = true, extra = {}
    try { extra = conf.tipo === 'partita' ? await partita() : await esercizio() } catch (e) { if (e.message !== 'stop') throw e; completato = false }
    orol.ferma()
    audio.zittisci()
    const gioco = punti.reduce((a, p) => a + p.gioco, 0)
    return { completato, conf, punti, segni: mondo.segni.filter((s) => s[1] < 0), gioco, riposo: riposoTot, durataMs: performance.now() - t0, ...extra }
  }

  return {
    avvia, mondo,
    aggancia: (f) => { disegna = f },
    ferma: () => orol.ferma(),
    pausa: () => { orol.pausa = true; audio.zittisci(); mostra({ inPausa: true }) },
    riprendi: () => { audio.riprendiAudio(); orol.pausa = false; mostra({ inPausa: false }) },
    salta: () => { salta = true },
    correggi: () => { correzione = true },
  }
}
