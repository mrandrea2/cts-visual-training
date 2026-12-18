// Suoni con Web Audio API e voce con la sintesi vocale del telefono.
let ctx = null
let master = null
let volume = 0.8
let voceIt = null

export function impostaVolume(v) {
  volume = v
  if (master) master.gain.value = v
}

// Va chiamata al tocco di "Avvia": i telefoni sbloccano l'audio solo dopo un gesto.
export function sbloccaAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = volume
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume()
    // buffer muto per sbloccare iOS
    const b = ctx.createBuffer(1, 1, 22050)
    const s = ctx.createBufferSource()
    s.buffer = b
    s.connect(master)
    s.start(0)
  } catch (e) { /* audio non disponibile */ }
  preparaVoce()
}

function scegliVoce() {
  if (!('speechSynthesis' in window)) return
  const voci = window.speechSynthesis.getVoices()
  voceIt = voci.find((v) => v.lang === 'it-IT') || voci.find((v) => v.lang && v.lang.toLowerCase().startsWith('it')) || null
}

export function preparaVoce() {
  if (!('speechSynthesis' in window)) return
  scegliVoce()
  window.speechSynthesis.onvoiceschanged = scegliVoce
  try {
    const u = new SpeechSynthesisUtterance(' ')
    u.volume = 0
    u.lang = 'it-IT'
    window.speechSynthesis.speak(u)
  } catch (e) { /* niente */ }
}

export function voceDisponibile() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function tono(freq, durata = 0.15, tipo = 'sine', guadagno = 0.9) {
  if (!ctx || !master) return
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = tipo
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(guadagno, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata)
  o.connect(g)
  g.connect(master)
  o.start(t)
  o.stop(t + durata + 0.02)
}

export const bip = () => tono(1050, 0.12, 'square', 0.35)
export const tick = () => tono(1800, 0.04, 'square', 0.2)
export const bipConto = (ultimo) => tono(ultimo ? 1320 : 880, ultimo ? 0.3 : 0.12, 'sine', 0.8)
export const via = () => { tono(880, 0.1, 'square', 0.4); setTimeout(() => tono(1320, 0.25, 'square', 0.4), 120) }

// Fischietto: tono acuto con vibrato veloce
export function fischio() {
  if (!ctx || !master) return
  const t = ctx.currentTime
  ;[0, 0.35].forEach((off, i) => {
    const o = ctx.createOscillator()
    const lfo = ctx.createOscillator()
    const lfoG = ctx.createGain()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = 2600
    lfo.frequency.value = 28
    lfoG.gain.value = 180
    lfo.connect(lfoG)
    lfoG.connect(o.frequency)
    const d = i === 0 ? 0.25 : 0.5
    g.gain.setValueAtTime(0.0001, t + off)
    g.gain.exponentialRampToValueAtTime(0.5, t + off + 0.02)
    g.gain.setValueAtTime(0.5, t + off + d - 0.05)
    g.gain.exponentialRampToValueAtTime(0.0001, t + off + d)
    o.connect(g)
    g.connect(master)
    o.start(t + off); lfo.start(t + off)
    o.stop(t + off + d + 0.05); lfo.stop(t + off + d + 0.05)
  })
}

const FREQ = [392, 523, 659, 784, 988, 1175, 1397, 1568, 1760]
export function tonoIndice(i) {
  tono(FREQ[i % FREQ.length], 0.28, 'triangle', 0.9)
}

export function parla(testo, velocita = 1.15) {
  if (!voceDisponibile() || !testo) return
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(testo)
    u.lang = 'it-IT'
    if (voceIt) u.voice = voceIt
    u.rate = velocita
    u.volume = Math.max(0, Math.min(1, volume))
    window.speechSynthesis.speak(u)
  } catch (e) { /* niente */ }
}

export function zittisci() {
  if (voceDisponibile()) window.speechSynthesis.cancel()
}

export function suonaStimolo(st, suono) {
  switch (suono) {
    case 'beep': bip(); break
    case 'toni': tonoIndice(st.tono || 0); break
    case 'voce': parla(st.parlato); break
    case 'voce_beep': bip(); setTimeout(() => parla(st.parlato), 90); break
    default: break
  }
}

// ---------- Metronomo ----------
// Colpo programmato con il clock audio (preciso anche se lo schermo rallenta). "tra" = secondi da adesso.
// livello: alto (acuto e forte), medio, basso (grave), doppio (due colpi ravvicinati), muto.
const SUONI_METRO = {
  click: { f: 1900, d: 0.035, tipo: 'square', g: 0.45 },
  beep: { f: 880, d: 0.08, tipo: 'sine', g: 0.9 },
  legno: { f: 1050, d: 0.055, tipo: 'triangle', g: 1 },
}
const LIVELLI = { alto: { k: 1.45, g: 1.3, d: 1.4 }, medio: { k: 1, g: 1, d: 1 }, basso: { k: 0.55, g: 1.15, d: 1.5 } }
function colpo(t, s, l) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  const d = s.d * l.d
  o.type = s.tipo
  o.frequency.setValueAtTime(s.f * l.k, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.min(1, s.g * l.g), t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g)
  g.connect(master)
  o.start(t)
  o.stop(t + d + 0.02)
}
export function colpoMetronomo(tra, livello = 'medio', tipo = 'click') {
  if (!ctx || !master || tipo === 'off' || livello === 'muto') return
  const s = SUONI_METRO[tipo] || SUONI_METRO.click
  const t = ctx.currentTime + Math.max(0, tra)
  if (livello === 'doppio') {
    colpo(t, s, LIVELLI.alto)
    colpo(t + 0.075, s, LIVELLI.alto)
    return
  }
  colpo(t, s, LIVELLI[livello] || LIVELLI.medio)
}

// Parola breve detta a ritmo (non interrompe la parola precedente se è ancora in corso)
export function diciBreve(testo) {
  if (!voceDisponibile() || !testo) return
  try {
    const u = new SpeechSynthesisUtterance(testo)
    u.lang = 'it-IT'
    if (voceIt) u.voice = voceIt
    u.rate = 1.35
    u.volume = Math.max(0, Math.min(1, volume))
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
  } catch (e) { /* niente */ }
}
