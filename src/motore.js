import { COL, DIR, FOR, LETTERE, cicloMemoria } from './data.js'
import * as audio from './audio.js'

const caso = (a, b) => a + Math.random() * (b - a)

function scegli(arr, evita, noRip) {
  let pool = arr
  if (noRip && arr.length > 1 && evita != null) pool = arr.filter((x) => x !== evita)
  return pool[Math.floor(Math.random() * pool.length)]
}

function posizione(imp) {
  if (imp.posizione !== 'casuale') return { x: 50, y: 50 }
  return { x: caso(22, 78), y: caso(24, 76) }
}

function posPeriferica(evita) {
  const lati = ['alto', 'basso', 'sinistra', 'destra'].filter((l) => l !== evita)
  const lato = lati[Math.floor(Math.random() * lati.length)]
  const t = caso(10, 90)
  const m = 7
  const p = { alto: { x: t, y: m + 4 }, basso: { x: t, y: 100 - m }, sinistra: { x: m, y: t }, destra: { x: 100 - m, y: t } }[lato]
  return { lato, ...p }
}

// Elementi selezionati per una "fonte" (usata da memoria e audio)
export function elementiFonte(imp, fonte) {
  switch (fonte) {
    case 'colori': return imp.colori
    case 'frecce': return imp.direzioni
    case 'zone': return imp.zone
    case 'simboli':
      if (imp.simboliTipo === 'numeri') return Array.from({ length: imp.numMax }, (_, i) => String(i + 1))
      if (imp.simboliTipo === 'lettere') return LETTERE.slice(0, imp.lettereNum)
      return imp.forme
    default: return []
  }
}

function base(imp, fonte, prec) {
  const k = prec?.key
  const noRip = imp.noRipetizioni
  switch (fonte) {
    case 'colori': {
      const id = scegli(imp.colori, k, noRip)
      const c = COL[id]
      return { key: id, tipo: 'colore', colore: c, nome: c.nome, azione: imp.azioni[id] || '', parlato: imp.azioni[id] || c.nome, tono: imp.colori.indexOf(id), pos: posizione(imp), breve: c.nome }
    }
    case 'frecce': {
      const id = scegli(imp.direzioni, k, noRip)
      const d = DIR[id]
      const cid = imp.frecciaColori[Math.floor(Math.random() * imp.frecciaColori.length)] || 'giallo'
      return { key: id, tipo: 'freccia', dir: d, colore: COL[cid], nome: d.nome, parlato: d.nome, tono: imp.direzioni.indexOf(id), pos: posizione(imp), breve: d.nome }
    }
    case 'zone': {
      const z = scegli(imp.zone, k, noRip)
      return { key: z, tipo: 'zona', zona: z, colore: COL[imp.zonaColore], nome: `Zona ${z}`, parlato: `zona ${z}`, tono: imp.zone.indexOf(z), breve: `Z${z}` }
    }
    case 'simboli': {
      const el = elementiFonte(imp, 'simboli')
      const v = scegli(el, k, noRip)
      const cid = imp.simboloColori[Math.floor(Math.random() * imp.simboloColori.length)] || 'bianco'
      const forma = imp.simboliTipo === 'forme'
      const nome = forma ? FOR[v].nome : v
      return { key: v, tipo: 'simbolo', forma: forma ? v : null, testo: forma ? null : v, colore: COL[cid], nome, parlato: nome, tono: el.indexOf(v), pos: posizione(imp), breve: nome }
    }
    default: return null
  }
}

function parlatoDi(imp, fonte, v) {
  switch (fonte) {
    case 'colori': return imp.azioni[v] || COL[v].nome
    case 'frecce': return DIR[v].nome
    case 'zone': return `zona ${v}`
    case 'simboli': return imp.simboliTipo === 'forme' ? FOR[v].nome : v
    default: return ''
  }
}

export function generaStimolo(imp, prec) {
  let st
  switch (imp.modo) {
    case 'frecce':
      if (imp.misti && imp.colori.length && Math.random() < 0.5) {
        st = base(imp, 'colori', prec)
        break
      }
      st = base(imp, 'frecce', prec?.tipo === 'freccia' ? prec : null)
      if (imp.inversoPerc > 0) {
        if (Math.random() * 100 < imp.inversoPerc) {
          st.colore = COL.rosso
          st.inverso = true
          st.nome = `${st.nome} · al contrario`
          st.parlato = `contrario, ${st.parlato}`
          st.breve = `${st.breve} (contrario)`
        } else {
          st.colore = COL.verde
        }
      }
      break
    case 'colori': case 'zone': case 'simboli':
      st = base(imp, imp.modo, prec)
      break
    case 'gonogo': {
      const nogo = Math.random() * 100 < imp.nogoPerc
      const lista = nogo ? imp.nogoColori : imp.goColori
      const id = lista[Math.floor(Math.random() * lista.length)]
      const c = COL[id]
      st = { key: id, tipo: 'colore', colore: c, nogo, nome: c.nome, azione: imp.azioni[id] || '', parlato: imp.azioni[id] || c.nome, tono: nogo ? 0 : 3, pos: posizione(imp), breve: c.nome }
      break
    }
    case 'stroop': {
      const arr = imp.stroopColori
      const parola = scegli(arr, prec?.parola, imp.noRipetizioni)
      const congr = Math.random() * 100 < imp.stroopCongruenti
      const inchiostro = congr ? parola : scegli(arr.filter((x) => x !== parola), null, false)
      st = { key: parola + inchiostro, tipo: 'stroop', parola, parolaTesto: COL[parola].nome.toUpperCase(), colore: COL[inchiostro], nome: `${COL[parola].nome} in ${COL[inchiostro].nome.toLowerCase()}`, parlato: COL[inchiostro].nome, tono: arr.indexOf(inchiostro), pos: posizione(imp), breve: COL[inchiostro].nome }
      break
    }
    case 'periferica': {
      const id = scegli(imp.perifColori, null, false)
      const p = posPeriferica(imp.noRipetizioni ? prec?.lato : null)
      st = { key: p.lato, lato: p.lato, tipo: 'periferica', colore: COL[id], pos: p, nome: `${COL[id].nome} ${p.lato}`, parlato: p.lato, tono: imp.perifColori.indexOf(id), breve: p.lato }
      break
    }
    case 'memoria':
      st = base(imp, imp.memoriaFonte, prec)
      break
    case 'audio':
      st = base(imp, imp.audioFonte, prec)
      st.soloAudio = true
      break
    case 'misto': {
      // a ogni stimolo si pesca uno dei tipi scelti, con le sue impostazioni
      const tipi = imp.mix.length ? imp.mix : ['colori']
      const tipo = tipi[Math.floor(Math.random() * tipi.length)]
      st = generaStimolo({ ...imp, modo: tipo }, prec && prec.modoMix === tipo ? prec : null)
      if (st) st.modoMix = tipo
      break
    }
    default:
      st = null
  }
  // Voce in conflitto: dice un altro elemento dello stesso gruppo (doppio compito)
  if (st && imp.conflitto > 0 && ['colori', 'frecce', 'zone', 'simboli'].includes(imp.modo) && imp.suono.startsWith('voce')) {
    if (Math.random() * 100 < imp.conflitto) {
      const el = elementiFonte(imp, imp.modo).filter((x) => x !== st.key)
      if (el.length) {
        const pick = el[Math.floor(Math.random() * el.length)]
        st.parlato = parlatoDi(imp, imp.modo, pick)
        st.conflitto = true
      }
    }
  }
  return st
}

// Istanti (ms dall'inizio della serie) in cui compare ogni stimolo:
// lo stimolo resta visibile per "durata", poi passa un intervallo casuale tra minimo e massimo.
function programma(imp) {
  const D = imp.durataSerie * 1000
  const evento = (imp.modo === 'memoria' ? cicloMemoria(imp) : imp.durata) * 1000
  const tempi = []
  let t = 300
  while (t + (imp.modo === 'memoria' ? evento : 200) <= D) {
    tempi.push(t)
    t += evento + caso(imp.intMin, imp.intMax) * 1000
  }
  return tempi
}

// Motore della seduta: tempi, suoni, risposte al tocco. Restituisce i risultati solo in memoria.
export function creaMotore(imp, aggiorna) {
  let stop = false
  let pausa = false
  let vista = { fase: 'pronto', serie: 1, indice: 0, stimolo: null }
  const registro = []
  let anticipi = 0
  let corrente = null
  let orologio = 0 // ms passati nella serie (fermo in pausa)
  let fineSerie = 0
  let ultimoSec = null
  const inizio = performance.now()
  const tocco = imp.risposta === 'tocco' && imp.modo !== 'memoria'

  const mostra = (patch) => { vista = { ...vista, ...patch }; aggiorna(vista) }

  function attendi(ms) {
    return new Promise((res, rej) => {
      let rimasto = ms
      let ultimo = performance.now()
      const giro = () => {
        if (stop) return rej(new Error('stop'))
        const ora = performance.now()
        if (!pausa) {
          rimasto -= ora - ultimo
          orologio += ora - ultimo
          if (fineSerie) {
            const sec = Math.max(0, Math.ceil((fineSerie - orologio) / 1000))
            if (sec !== ultimoSec) { ultimoSec = sec; mostra({ restante: sec }) }
          }
        }
        ultimo = ora
        if (rimasto <= 0) return res()
        setTimeout(giro, Math.min(rimasto, 20))
      }
      setTimeout(giro, Math.min(Math.max(ms, 0), 20))
    })
  }

  function chiudiCorrente() {
    if (!corrente) return
    if (!corrente.esito) corrente.esito = corrente.nogo ? 'ok' : (tocco ? 'mancata' : 'nessuna')
    registro.push(corrente)
    corrente = null
  }

  function vibra() {
    if (imp.vibrazione && navigator.vibrate) navigator.vibrate(90)
  }

  async function avvia() {
    try {
      if (imp.countdown > 0) {
        for (let n = imp.countdown; n >= 1; n--) {
          mostra({ fase: 'conto', valore: n })
          if (imp.conteggio && imp.suono !== 'off') audio.bipConto(n === 1)
          await attendi(1000)
        }
      }
      let prec = null
      for (let s = 1; s <= imp.serie; s++) {
        orologio = 0
        ultimoSec = null
        fineSerie = imp.durataSerie * 1000
        mostra({ serie: s, indice: 0, fase: 'attesa', stimolo: null, feedback: null, restante: imp.durataSerie })
        const tempi = programma(imp)
        for (let i = 1; i <= tempi.length; i++) {
          const intervallo = Math.max(0, tempi[i - 1] - orologio)
          if (imp.preavviso && intervallo > 600) {
            await attendi(intervallo - 400)
            if (imp.suono !== 'off') audio.tick()
            await attendi(400)
          } else {
            await attendi(intervallo)
          }
          chiudiCorrente()

          if (imp.modo === 'memoria') {
            const seq = []
            let p = prec
            for (let q = 0; q < imp.memoriaLung; q++) { const st = generaStimolo(imp, p); seq.push(st); p = st }
            prec = p
            for (let q = 0; q < seq.length; q++) {
              mostra({ fase: 'stimolo', stimolo: seq[q], indice: i, sequenza: { k: q + 1, tot: seq.length } })
              audio.suonaStimolo(seq[q], imp.suono)
              vibra()
              await attendi((imp.durata > 0 ? imp.durata : 1) * 1000)
              mostra({ fase: 'attesa', stimolo: null })
              await attendi(300)
            }
            mostra({ fase: 'esegui', valore: imp.esecuzione, sequenza: null, ripasso: seq })
            if (imp.suono !== 'off') audio.via()
            for (let t = imp.esecuzione; t >= 1; t--) {
              mostra({ valore: t })
              if (t <= 3 && imp.suono !== 'off' && imp.conteggio) audio.tick()
              await attendi(1000)
            }
            registro.push({ serie: s, indice: i, nome: seq.map((x) => x.breve).join(' → '), esito: 'nessuna' })
            mostra({ fase: 'attesa', ripasso: null })
          } else {
            const st = generaStimolo(imp, prec)
            prec = st
            corrente = { serie: s, indice: i, nome: st.nome, tipoMix: st.modoMix, nogo: !!st.nogo, conflitto: !!st.conflitto, t0: performance.now(), esito: null }
            const rif = corrente
            mostra({ fase: 'stimolo', stimolo: st, indice: i, feedback: null })
            requestAnimationFrame(() => { rif.t0 = performance.now() })
            // nel Mix gli stimoli «solo voce» si dicono sempre a voce, qualunque sia il suono scelto
            audio.suonaStimolo(st, st.soloAudio && imp.modo === 'misto' ? (imp.suono === 'voce_beep' ? 'voce_beep' : 'voce') : imp.suono)
            vibra()
            // resta visibile per la sua durata; se la durata arriva al prossimo stimolo, resta fino a lì
            const prossimo = i < tempi.length ? tempi[i] : fineSerie
            const visibile = st.nogo && imp.durataNogo > 0 ? imp.durataNogo : imp.durata
            if (visibile > 0 && visibile * 1000 < prossimo - orologio - 40) {
              await attendi(visibile * 1000)
              mostra({ fase: 'attesa', stimolo: null })
            }
          }
        }
        await attendi(Math.max(0, fineSerie - orologio))
        fineSerie = 0
        chiudiCorrente()
        mostra({ fase: 'attesa', stimolo: null, feedback: null })
        if (imp.fischio && imp.suono !== 'off') audio.fischio()
        if (s < imp.serie && imp.recupero > 0) {
          for (let t = imp.recupero; t >= 1; t--) {
            mostra({ fase: 'recupero', valore: t, prossima: s + 1 })
            if (t <= 3 && imp.conteggio && imp.suono !== 'off') audio.bipConto(t === 1)
            await attendi(1000)
          }
        } else if (s < imp.serie) {
          await attendi(800)
        }
      }
      return fine(true)
    } catch (e) {
      chiudiCorrente()
      return fine(false)
    }
  }

  function fine(completato) {
    audio.zittisci()
    return { completato, durataMs: performance.now() - inizio, registro, anticipi, tocco, imp }
  }

  return {
    avvia,
    ferma: () => { stop = true },
    pausa: () => { pausa = true; audio.zittisci(); mostra({ inPausa: true }) },
    riprendi: () => { audio.riprendiAudio(); pausa = false; mostra({ inPausa: false }) },
    tocca: () => {
      if (!tocco || pausa) return
      const ora = performance.now()
      if (corrente && !corrente.esito) {
        corrente.rt = Math.round(ora - corrente.t0)
        corrente.esito = corrente.nogo ? 'errore' : 'ok'
        mostra({ feedback: { esito: corrente.esito, rt: corrente.rt, n: registro.length + 1 } })
      } else {
        anticipi++
        mostra({ feedback: { esito: 'anticipo', n: registro.length + 1 + anticipi * 1000 } })
      }
    },
  }
}
