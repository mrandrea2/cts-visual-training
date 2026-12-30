import * as audio from './audio.js'

// Motore del metronomo: conto alla rovescia, serie a tempo (o libere), recupero, aumento dei BPM a ogni serie.
// I colpi sono programmati in anticipo sul clock audio; lo schermo segue il battito. Nulla viene salvato.
export function creaMetronomo(imp, aggiorna) {
  let stop = false
  let pausa = false
  let bpm = imp.bpm
  let doppio = !!imp.doppio
  let orologio = 0
  let vista = { fase: 'pronto', serie: 1, battito: 0, n: 0, bpm, doppio }
  const battiti = []
  const inizio = performance.now()
  const libero = !imp.durataSerie
  const suono = imp.suonoM
  const gruppo = Math.max(1, imp.gruppo || 1)

  const mostra = (patch) => { vista = { ...vista, ...patch }; aggiorna(vista) }

  function attendi(ms) {
    return new Promise((res, rej) => {
      let rimasto = ms
      let ultimo = performance.now()
      const giro = () => {
        if (stop) return rej(new Error('stop'))
        const ora = performance.now()
        if (!pausa) rimasto -= ora - ultimo
        ultimo = ora
        if (rimasto <= 0) return res()
        setTimeout(giro, Math.min(rimasto, 20))
      }
      setTimeout(giro, Math.min(Math.max(ms, 0), 20))
    })
  }

  // Una serie di lavoro: restituisce quanti battiti sono stati dati
  function lavoro() {
    const D = libero ? Infinity : imp.durataSerie * 1000
    return new Promise((res, rej) => {
      let ultimo = performance.now()
      let prossimo = 0
      let programmato = -1
      let k = 0 // colpi, compresi quelli a metà battito
      let meta = false // il prossimo colpo cade a metà battito (doppio tempo)
      let n = 0
      let ultimoSec = null
      orologio = 0
      const giro = () => {
        if (stop) return rej(new Error('stop'))
        const ora = performance.now()
        if (!pausa) {
          orologio += ora - ultimo
          // doppio tempo spento mentre suona: il colpo a metà si salta e si aspetta il battito
          if (meta && !doppio && programmato < k) { meta = false; prossimo += 30000 / bpm }
          const pos = n % gruppo
          // a metà battito sempre il suono normale: quello diverso resta solo sul battito scelto
          const b = meta ? { s: 'alto' } : imp.pattern[pos] || { s: 'alto' }
          // programma il suono del prossimo battito con un po' di anticipo
          if (programmato < k && prossimo < D && prossimo - orologio < 120) {
            audio.colpoMetronomo((prossimo - orologio) / 1000, b.s, suono)
            programmato = k
          }
          if (orologio >= prossimo && prossimo < D) {
            k++
            if (meta) mostra({ mezzo: true, colpo: k })
            else {
              n++
              mostra({ fase: 'lavoro', battito: gruppo > 1 ? pos + 1 : n, n, livello: b.s, parola: b.p || '', mezzo: false, colpo: k })
            }
            if (imp.vibrazione && navigator.vibrate && b.s !== 'muto') navigator.vibrate(b.s === 'diverso' ? 70 : meta ? 15 : 30)
            meta = doppio && !meta
            prossimo += (meta || vista.mezzo ? 30000 : 60000) / bpm
          }
          const sec = libero ? Math.floor(orologio / 1000) : Math.max(0, Math.ceil((D - orologio) / 1000))
          if (sec !== ultimoSec) { ultimoSec = sec; mostra({ restante: sec }) }
          if (orologio >= D) return res(n)
        }
        ultimo = ora
        setTimeout(giro, 4)
      }
      giro()
    })
  }

  async function avvia() {
    try {
      if (imp.countdown > 0) {
        for (let k = imp.countdown; k >= 1; k--) {
          mostra({ fase: 'conto', valore: k })
          if (suono !== 'off') audio.bipConto(k === 1)
          await attendi(1000)
        }
      }
      const serie = libero ? 1 : imp.serie
      for (let s = 1; s <= serie; s++) {
        bpm = Math.min(300, imp.bpm + (s - 1) * imp.aumento + (vista.correzione || 0))
        mostra({ fase: 'lavoro', serie: s, battito: 0, n: 0, bpm, colpo: 0, restante: libero ? 0 : imp.durataSerie })
        const n = await lavoro()
        battiti.push({ serie: s, bpm, n })
        if (suono !== 'off') audio.fischio()
        if (s < serie && imp.recupero > 0) {
          for (let t = imp.recupero; t >= 1; t--) {
            mostra({ fase: 'recupero', valore: t, prossima: s + 1, prossimiBpm: Math.min(300, imp.bpm + s * imp.aumento + (vista.correzione || 0)) })
            if (t <= 3 && suono !== 'off') audio.bipConto(t === 1)
            await attendi(1000)
          }
        } else if (s < serie) {
          await attendi(800)
        }
      }
      return fine(true)
    } catch (e) {
      if (vista.fase === 'lavoro' && vista.n > 0) battiti.push({ serie: vista.serie, bpm, n: vista.n })
      return fine(false)
    }
  }

  function fine(completato) {
    audio.zittisci()
    return { completato, durataMs: performance.now() - inizio, battiti, imp }
  }

  return {
    avvia,
    ferma: () => { stop = true },
    pausa: () => { pausa = true; mostra({ inPausa: true }) },
    riprendi: () => { audio.riprendiAudio(); pausa = false; mostra({ inPausa: false }) },
    // accende o spegne il doppio tempo mentre suona
    raddoppia: () => { doppio = !doppio; mostra({ doppio }) },
    // cambia i BPM durante l'esercizio (vale anche per le serie successive)
    cambia: (delta) => {
      const nuovo = Math.max(30, Math.min(300, bpm + delta))
      const corr = (vista.correzione || 0) + (nuovo - bpm)
      bpm = nuovo
      mostra({ bpm, correzione: corr })
    },
  }
}
