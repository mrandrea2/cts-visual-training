// Suoni con Web Audio API e voce con la sintesi vocale del telefono.
let ctx = null
let master = null
let volume = 0.8
let voceIt = null
let rumore = null

export function impostaVolume(v) {
  volume = v
  if (master) master.gain.value = v
}

// Va chiamata al tocco di "Avvia": i telefoni sbloccano l'audio solo dopo un gesto.
// Audio "di sottofondo" muto: sui telefoni (soprattutto con l'app installata e con l'interruttore
// silenzioso) tiene aperta la sessione audio, così i suoni del metronomo escono sempre.
let muto = null
function wavMuto() {
  const n = 8000
  const buf = new ArrayBuffer(44 + n)
  const v = new DataView(buf)
  const w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)) }
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true)
  v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true)
  w(36, 'data'); v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128)
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}
function avviaMuto() {
  try {
    if (!muto) {
      muto = new Audio(wavMuto())
      muto.loop = true
      muto.setAttribute('playsinline', '')
      muto.volume = 0.01
    }
    const p = muto.play()
    if (p && p.catch) p.catch(() => {})
  } catch (e) { /* niente */ }
}
export function fermaSottofondo() {
  try { muto?.pause() } catch (e) { /* niente */ }
}

export function riprendiAudio() {
  try { if (ctx && ctx.state !== 'running') ctx.resume() } catch (e) { /* niente */ }
}

// Va chiamata al tocco di "Avvia": i telefoni sbloccano l'audio solo dopo un gesto.
export function sbloccaAudio() {
  try {
    // iPhone: suona anche con l'interruttore silenzioso e nell'app installata
    if (navigator.audioSession) navigator.audioSession.type = 'playback'
  } catch (e) { /* niente */ }
  avviaMuto()
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    // un contesto chiuso o rimasto bloccato dopo che l'app è andata in background si ricrea
    if (ctx && ctx.state === 'closed') ctx = null
    if (!ctx) {
      ctx = new AC({ latencyHint: 'interactive' })
      master = ctx.createGain()
      master.gain.value = volume
      // compressore: suoni pieni sull'altoparlante del telefono, senza gracchiare quando si sommano
      const comp = ctx.createDynamicsCompressor()
      comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = 0.002; comp.release.value = 0.12
      master.connect(comp)
      comp.connect(ctx.destination)
      rumore = null
    }
    if (ctx.state !== 'running') ctx.resume()
    // buffer muto per sbloccare iOS
    const b = ctx.createBuffer(1, 1, 22050)
    const s = ctx.createBufferSource()
    s.buffer = b
    s.connect(master)
    s.start(0)
  } catch (e) { /* audio non disponibile */ }
  preparaVoce()
}

if (typeof document !== 'undefined') {
  // tornando nell'app (dopo blocco schermo o un'altra app) l'audio riparte
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') riprendiAudio() })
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
// livello: alto (il suono scelto: click, beep, legno o racchetta), diverso (battito di mani, di natura diversa), muto.
const SUONI_METRO = {
  click: { f: 2700, d: 0.05, tipo: 'square', g: 0.55 },
  beep: { f: 1280, d: 0.1, tipo: 'sine', g: 1 },
  legno: { f: 1600, d: 0.07, tipo: 'triangle', g: 1 },
}
function tonoMetro(t, s) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = s.tipo
  o.frequency.setValueAtTime(s.f, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(s.g, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + s.d)
  o.connect(g)
  g.connect(master)
  o.start(t)
  o.stop(t + s.d + 0.02)
}
function sorgenteRumore() {
  if (!rumore) {
    const n = Math.floor(ctx.sampleRate * 0.25)
    rumore = ctx.createBuffer(1, n, ctx.sampleRate)
    const d = rumore.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
  }
  const src = ctx.createBufferSource()
  src.buffer = rumore
  return src
}
function battitoMani(t) {
  const src = sorgenteRumore()
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 1600
  bp.Q.value = 0.8
  const g = ctx.createGain()
  // tre schiocchi ravvicinati e una coda: il classico "clap"
  g.gain.setValueAtTime(0.0001, t)
  ;[0, 0.011, 0.022].forEach((o) => {
    g.gain.setValueAtTime(1.9, t + o)
    g.gain.exponentialRampToValueAtTime(0.25, t + o + 0.009)
  })
  g.gain.setValueAtTime(1.9, t + 0.033)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
  src.connect(bp)
  bp.connect(g)
  g.connect(master)
  src.start(t)
  src.stop(t + 0.22)
  // un colpo grave sotto, per sentirlo anche all'aperto
  const o = ctx.createOscillator()
  const g2 = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(180, t)
  o.frequency.exponentialRampToValueAtTime(70, t + 0.12)
  g2.gain.setValueAtTime(0.0001, t)
  g2.gain.exponentialRampToValueAtTime(0.7, t + 0.005)
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
  o.connect(g2)
  g2.connect(master)
  o.start(t)
  o.stop(t + 0.16)
}
export function colpoMetronomo(tra, livello = 'alto', tipo = 'click') {
  if (!ctx || !master || tipo === 'off' || livello === 'muto') return
  if (ctx.state !== 'running') riprendiAudio()
  const t = ctx.currentTime + Math.max(0, tra)
  if (livello === 'diverso') return battitoMani(t)
  if (tipo === 'racchetta') return suonoColpo(tra, 1)
  tonoMetro(t, SUONI_METRO[tipo] || SUONI_METRO.click)
}

// ---------- Suoni del campo ----------
// Impatto della palla sulle corde e rimbalzo, sintetizzati: niente file da scaricare. "tra" = secondi da adesso.
function schiocco(t, f, q, d, g) {
  const src = sorgenteRumore()
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q
  const a = ctx.createGain()
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d)
  src.connect(bp); bp.connect(a); a.connect(master)
  src.start(t); src.stop(t + d + 0.02)
}
function tonfo(t, f0, f1, d, g, tipo = 'sine') {
  const o = ctx.createOscillator(); const a = ctx.createGain()
  o.type = tipo
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d)
  a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.003); a.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(a); a.connect(master)
  o.start(t); o.stop(t + d + 0.02)
}
const pronto = () => { if (!ctx || !master) return false; if (ctx.state !== 'running') riprendiAudio(); return true }

// Il corpo del suono sta sopra i 500 Hz: sotto, l'altoparlante di un telefono quasi non si sente.
// v = forza 0..1; lontano = colpo dell'avversario (più cupo e un po' più piano)
export function suonoColpo(tra, v = 1, lontano = false) {
  if (!pronto()) return
  const t = ctx.currentTime + Math.max(0, tra)
  const k = lontano ? 0.85 : 1
  schiocco(t, lontano ? 1500 : 2000, 0.9, 0.04 + 0.02 * v, 2 * v * k)
  tonfo(t, lontano ? 690 : 860, lontano ? 430 : 520, 0.085, 0.95 * v * k)
  tonfo(t, 300, 140, 0.06, 0.45 * v * k)
}
export function suonoServizio(tra, lontano = false) {
  if (!pronto()) return
  const t = ctx.currentTime + Math.max(0, tra)
  const k = lontano ? 0.9 : 1
  schiocco(t, lontano ? 2000 : 2500, 0.7, 0.08, 2.6 * k)
  tonfo(t, lontano ? 900 : 1080, lontano ? 520 : 600, 0.11, 0.9 * k)
  tonfo(t, 340, 150, 0.08, 0.5 * k)
}
// terra: rimbalzo sordo e sabbioso; cemento: secco e più acuto; erba: attutito
const RIMBALZI = { terra: [1250, 0.045, 1.5, 620, 330, 0.6], cemento: [2100, 0.03, 1.5, 980, 560, 0.7], erba: [950, 0.04, 1.1, 540, 300, 0.5] }
export function suonoRimbalzo(tra, v = 1, superficie = 'terra') {
  if (!pronto()) return
  const t = ctx.currentTime + Math.max(0, tra)
  const [f, d, g, a, b, h] = RIMBALZI[superficie] || RIMBALZI.terra
  schiocco(t, f, 0.8, d, g * v)
  tonfo(t, a, b, 0.05, h * v)
  tonfo(t, 190, 95, 0.06, 0.4 * v)
}
// istante audio -> performance.now(): serve a sapere quando un suono esce davvero dal telefono
export function istanteAudio(tra) {
  if (!ctx) return performance.now() + tra * 1000
  const lat = (ctx.outputLatency || ctx.baseLatency || 0) * 1000
  return performance.now() + tra * 1000 + lat
}
