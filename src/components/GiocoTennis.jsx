// I quattro giochi da tennista: istruzioni, gioco e risultato. Tutto resta in memoria.
import { useEffect, useRef, useState } from 'react'
import { creaScala, provaDentro, provaServizio, ORDINE_SERVIZIO, NOMI_SERVIZIO, VISIBILE, eventoPunto, risposte4, nuovoPunteggio, riassumi, conUnita, PROVE_NOME } from '../giochiTennis.js'
import { SUPERFICI, creaCamera, preparaTraiettoria, posPalla, disegnaCampo, disegnaRete, disegnaPalla, disegnaOmbra, rettangolo, CT } from '../scena/campo3d.js'
import { posaGesto, disegnaGiocatore } from '../scena/giocatore.js'
import { creaScambio, LIVELLI } from '../scena/scambi.js'
import { creaScena } from '../scena/scena.js'
import { VignettaGioco, Firma } from './Pezzi.jsx'
import * as audio from '../audio.js'

const virgola = (v, d = 0) => v.toFixed(d).replace('.', ',')
const DPR = () => Math.min(2, window.devicePixelRatio || 1)

// ---------- Dentro o fuori: la riga vista da vicino ----------
const SEGNO = { a: 0.042, b: 0.027 } // mezza lunghezza e mezza larghezza del segno sulla terra, in metri
function geometriaRiga(p) {
  const s = Math.sin(p.ang), c = Math.cos(p.ang)
  if (p.riga === 'fondo') {
    const e = Math.hypot(SEGNO.a * c, SEGNO.b * s)
    return { C: [p.x, -p.d / 100 - e], dir: [s, -c] }
  }
  const m = p.riga === 'destra' ? 1 : -1
  const e = Math.hypot(SEGNO.a * s, SEGNO.b * c)
  return { C: [m * (p.d / 100 + e), p.x * 0.6], dir: [s, -c] }
}
// Fuori dal campo il colore cambia del tutto (non una sfumatura): dentro e fuori si distinguono al volo
const FUORI = { terra: '#1D6A49', cemento: '#23805A', erba: '#8A4F2B' }
// le due parti hanno anche il nome scritto a terra, lontano da dove rimbalza la palla
function scriviParti(x, W, H, riga, grande = false) {
  const px = Math.round(Math.min(38, W * 0.095))
  x.save(); x.font = `800 ${px}px "Barlow Condensed", sans-serif`; x.fillStyle = 'rgba(255,255,255,.88)'; x.textBaseline = 'alphabetic'
  const metti = (t, dx, y) => { x.textAlign = dx ? 'right' : 'left'; x.fillText(t, dx ? W - 14 : 14, y) }
  if (riga === 'fondo') { metti('Dentro', false, H * (grande ? 0.275 : 0.34)); metti('Fuori', false, H - 16) } else {
    const d = riga === 'destra'
    metti('Dentro', !d, H - 16); metti('Fuori', d, grande ? H - 16 : H * 0.36)
  }
  x.restore()
}
const LARGA = { fondo: 0.1, destra: 0.05, sinistra: 0.05 } // larghezza della riga
function cameraRiga(p, W, H) {
  const m = p.riga === 'destra' ? -1 : p.riga === 'sinistra' ? 1 : 0
  const cam = creaCamera([m * 0.8, 1.5, -2.5], [m * 0.12, 0, 0.45])
  cam.F = Math.min((W / 1.3) * 3, H * 2.4); cam.cx = W / 2; cam.cy = H * 0.56
  return cam
}
function sfondoRiga(p, W, H, superficie) {
  const c = document.createElement('canvas'); const d = DPR(); c.width = W * d; c.height = H * d
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0)
  const S = SUPERFICI[superficie]
  const cam = cameraRiga(p, W, H)
  x.fillStyle = S.campo; x.fillRect(0, 0, W, H)
  const L = LARGA[p.riga]
  if (p.riga === 'fondo') { rettangolo(x, cam, -9, 9, -2, 0, FUORI[superficie]); rettangolo(x, cam, -9, 9, 0, L, '#FFFFFF') } else {
    const m = p.riga === 'destra' ? 1 : -1
    const q = (a, b) => [Math.min(m * a, m * b), Math.max(m * a, m * b)]
    rettangolo(x, cam, ...q(0, 90), -1.9, 400, FUORI[superficie]); rettangolo(x, cam, ...q(-L, 0), -1.9, 400, '#FFFFFF')
  }
  // grana del terreno, più fitta lontano
  for (let i = 0; i < 2600; i++) {
    const z = -1.7 + Math.pow(Math.random(), 1.7) * 9, X = (Math.random() - 0.5) * (3 + z)
    const q = cam.p(X, 0, z)
    if (q.x < 0 || q.x > W || q.y < 0 || q.y > H) continue
    x.fillStyle = Math.random() < 0.5 ? 'rgba(255,225,205,.13)' : 'rgba(40,10,0,.13)'
    const r = Math.max(0.5, q.s * (0.002 + Math.random() * 0.005)); x.fillRect(q.x, q.y, r * 1.6, r)
  }
  scriviParti(x, W, H, p.riga)
  return { c, cam }
}
function pallaRiga(p, g, t) {
  // t in secondi, 0 = rimbalzo
  const v = t < 0 ? p.v : p.v * 0.72
  const k = v * t
  const y = 0.0335 + (t < 0 ? 6.2 * -t - 4.9 * t * t : 4.4 * t - 4.9 * t * t)
  return [g.C[0] + g.dir[0] * k, Math.max(0.0335, y), g.C[1] + g.dir[1] * k]
}
// il segno visto dall'alto, in grande, con la misura
function disegnaSegnoGrande(x, W, H, p, superficie, u) {
  const S = SUPERFICI[superficie]
  const g = geometriaRiga(p)
  const M = Math.min(W, H) / 0.36 // pixel per metro
  const orizz = p.riga === 'fondo'
  const m = p.riga === 'destra' ? 1 : -1
  const X = (a) => W / 2 + (a - (orizz ? g.C[0] : 0)) * M
  const Y = (b) => H * 0.5 - (b - (orizz ? 0 : g.C[1])) * M
  x.save(); x.globalAlpha = Math.min(1, u * 1.6)
  x.fillStyle = S.campo; x.fillRect(0, 0, W, H)
  const L = LARGA[p.riga]
  x.fillStyle = FUORI[superficie]
  if (orizz) x.fillRect(0, Y(0), W, H); else x.fillRect(m > 0 ? X(0) : 0, 0, m > 0 ? W : X(0), H)
  x.fillStyle = '#fff'
  if (orizz) x.fillRect(0, Y(L), W, L * M); else x.fillRect(m > 0 ? X(-L) : X(0), 0, L * M, H)
  scriviParti(x, W, H, p.riga, true)
  // segno: ellisse nella direzione della palla
  const a = Math.atan2(-g.dir[1], g.dir[0])
  const cx = X(g.C[0]), cy = Y(g.C[1])
  x.beginPath(); x.ellipse(cx, cy, SEGNO.a * M, SEGNO.b * M, a, 0, 7)
  x.fillStyle = superficie === 'terra' ? 'rgba(96,36,14,.82)' : 'rgba(8,24,40,.66)'; x.fill()
  x.lineWidth = 2.5; x.strokeStyle = superficie === 'terra' ? 'rgba(255,205,175,.85)' : 'rgba(255,255,255,.7)'; x.stroke()
  // misura tra il bordo del segno e il bordo esterno della riga
  const d = p.d / 100
  x.strokeStyle = x.fillStyle = '#EEE300'; x.lineWidth = 4
  const tacca = (x1, y1, x2, y2) => { x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke() }
  if (orizz) {
    const q = cx + SEGNO.a * M + 26
    tacca(q, Y(0), q, Y(-d)); tacca(q - 9, Y(0), q + 9, Y(0)); tacca(q - 9, Y(-d), q + 9, Y(-d))
  } else {
    const q = cy + SEGNO.a * M + 26
    tacca(X(0), q, X(m * d), q); tacca(X(0), q - 9, X(0), q + 9); tacca(X(m * d), q - 9, X(m * d), q + 9)
  }
  x.restore()
}

// ---------- Dove va il servizio: gli occhi di chi risponde ----------
function cameraRisposta(lato, W, H) {
  const m = lato === 'dx' ? 1 : -1
  // un po' più in alto degli occhi: si vedono bene sia chi serve sia il quadrato di servizio
  const cam = creaCamera([m * 2.9, 3.1, -15.4], [m * 0.1, 0.5, 3])
  cam.F = Math.min(W / 0.56, H * 1.7); cam.cx = W / 2; cam.cy = H * 0.4
  return cam
}
function sfondoRisposta(lato, W, H, superficie) {
  const d = DPR(); const cam = cameraRisposta(lato, W, H)
  const c = document.createElement('canvas'); c.width = W * d; c.height = H * d
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0)
  disegnaCampo(x, cam, W, H, superficie, { scritta: false })
  const r = document.createElement('canvas'); r.width = W * d; r.height = H * d
  const y = r.getContext('2d'); y.setTransform(d, 0, 0, d, 0, 0); disegnaRete(y, cam)
  return { c, r, cam }
}
// la tua racchetta in primo piano: aspetta al centro e va dalla parte che hai scelto
function disegnaRacchetta(x, W, H, dx, u) {
  const R = Math.min(W * 0.2, H * 0.2), X = W / 2 + dx * u * W * 0.27, Y = H - R * 0.78, a = dx * u * 0.42
  x.save(); x.translate(X, Y); x.rotate(a)
  x.beginPath(); x.moveTo(-R * 0.16, R * 1.5); x.lineTo(-R * 0.13, R * 1.12); x.moveTo(R * 0.16, R * 1.5); x.lineTo(R * 0.13, R * 1.12)
  x.strokeStyle = '#06281A'; x.lineWidth = R * 0.17; x.stroke()
  x.beginPath(); x.ellipse(0, 0, R * 0.86, R * 1.1, 0, 0, 7); x.save(); x.clip()
  x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(-R * 1.2, -R * 1.3, R * 2.4, R * 2.6)
  x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1.2; x.beginPath()
  for (let q = -8; q <= 8; q++) { x.moveTo(q * R * 0.115, -R * 1.2); x.lineTo(q * R * 0.115, R * 1.2); x.moveTo(-R, q * R * 0.14); x.lineTo(R, q * R * 0.14) }
  x.stroke(); x.restore()
  x.beginPath(); x.ellipse(0, 0, R * 0.86, R * 1.1, 0, 0, 7); x.lineWidth = R * 0.2; x.strokeStyle = '#06281A'; x.stroke()
  x.lineWidth = R * 0.12; x.strokeStyle = '#EEE300'; x.stroke()
  x.restore()
}
const ZONA_S = { T: [0, 1.37], corpo: [1.37, 2.74], esterno: [2.74, CT.singolo] }

// ---------- Istruzioni ----------
function Intro({ gioco, n, setN, livello, setLivello, record, onInizia, onEsci }) {
  return (
    <div className="pagina">
      <header className="barra">
        <button type="button" className="indietro" onClick={onEsci} aria-label="Indietro">‹</button>
        <div>
          <div className="barra-sopra">{gioco.funzione}</div>
          <h1 className="barra-titolo">{gioco.nome}</h1>
        </div>
      </header>
      <div style={{ border: '3px solid #fff' }}><div style={{ display: 'flex' }}><VignettaGioco id={gioco.id} /></div></div>
      <div className="spiega" style={{ marginTop: 14 }}>
        <p><b>In campo:</b> {gioco.campo}</p>
      </div>
      <section className="sezione">
        <h2>Come si gioca</h2>
        <div className="sezione-corpo">
          <ol className="regole">{gioco.regole.map((r, i) => <li key={i}>{r}</li>)}</ol>
          {gioco.nota && <p className="nota">{gioco.nota}</p>}
        </div>
      </section>
      <section className="sezione">
        <h2>Durata</h2>
        <div className="sezione-corpo">
          <div className="segmenti">
            {gioco.prove.map((k) => <button key={k} type="button" className={n === k ? 'attivo' : ''} onClick={() => setN(k)}>{k} {PROVE_NOME[gioco.id]}</button>)}
          </div>
          {gioco.livelli && (
            <div className="riga">
              <div className="riga-testo"><span className="riga-etichetta">Livello</span><span className="riga-aiuto">{gioco.livelli.find((l) => l.id === livello).aiuto}</span></div>
              <div className="riga-controllo"><div className="segmenti">
                {gioco.livelli.map((l) => <button key={l.id} type="button" className={livello === l.id ? 'attivo' : ''} onClick={() => setLivello(l.id)}>{l.nome}</button>)}
              </div></div>
            </div>
          )}
          <p className="nota">Basato su: {gioco.base}. Versione breve per allenamento, non è un test diagnostico.</p>
        </div>
      </section>
      {record != null && <p className="record">Record di oggi: <b>{conUnita(gioco, record)}</b></p>}
      <Firma />
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="stima">{n} {PROVE_NOME[gioco.id]}<br />circa {Math.max(1, Math.round((n * { dentro: 3.6, servizio: 4, impatto: 3.8, punteggio: 11 }[gioco.id]) / 60))} min</div>
        <button type="button" className="btn-avvia" onClick={onInizia}>Gioca</button>
      </div>
    </div>
  )
}

// ---------- Risultato ----------
function GraficoProve({ gioco, prove }) {
  if (prove.length < 6) return null
  const W = 340, H = 190, SX = 40, SB = 22, ST = 10
  const segno = gioco.id === 'impatto'
  const val = prove.map((p) => (segno ? p.err : gioco.id === 'dentro' ? Math.abs(p.d) : gioco.id === 'servizio' ? p.v : p.n))
  let a = segno ? Math.min(-60, ...val) : 0, b = Math.max(segno ? 60 : 1, ...val)
  if (segno) { const m = Math.min(400, Math.max(-a, b)); a = -m; b = m }
  b *= 1.08; if (segno) a *= 1.08
  const x = (i) => SX + (i / Math.max(1, prove.length - 1)) * (W - SX - 12)
  const y = (v) => ST + (1 - (Math.max(a, Math.min(b, v)) - a) / (b - a)) * (H - ST - SB)
  const tacche = segno ? [-Math.round(b / 1.6 / 10) * 10, 0, Math.round(b / 1.6 / 10) * 10] : [0, b / 2.16, b / 1.08]
  const f = (v) => (gioco.decimali && v < 10 ? virgola(v, 1) : String(Math.round(v)))
  const titolo = { dentro: 'Distanza dalla riga, palla dopo palla', servizio: 'Quanto hai visto la palla', impatto: 'In anticipo o in ritardo', punteggio: 'Punti da ricordare a ogni domanda' }[gioco.id]
  return (
    <section className="grafico-tempi">
      <h2>{titolo}</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={titolo}>
        {tacche.map((v, i) => (
          <g key={i}>
            <line x1={SX} x2={W - 8} y1={y(v)} y2={y(v)} stroke={segno && v === 0 ? '#fff' : 'rgba(255,255,255,.16)'} strokeWidth={segno && v === 0 ? 2 : 1} />
            <text x={SX - 6} y={y(v)} textAnchor="end" dominantBaseline="central" className="gt-asse">{segno && v > 0 ? '+' : ''}{f(v)}</text>
          </g>
        ))}
        <path d={val.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
        {prove.map((p, i) => (p.ok
          ? <circle key={i} cx={x(i)} cy={y(val[i])} r="5" fill="#EEE300" />
          : <path key={i} d={`M${x(i) - 4.5} ${y(val[i]) - 4.5}l9 9M${x(i) + 4.5} ${y(val[i]) - 4.5}l-9 9`} stroke="#FF7A73" strokeWidth="3" strokeLinecap="round" />))}
        <text x={x(0)} y={H - 6} className="gt-asse" textAnchor="middle">1</text>
        <text x={x(prove.length - 1)} y={H - 6} className="gt-asse" textAnchor="middle">{prove.length}</text>
      </svg>
      <div className="gt-legenda">
        <span><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#EEE300" /></svg>{segno ? 'entro 50 ms' : 'giusta'}</span>
        <span><svg width="12" height="12"><path d="M2 2l8 8M10 2l-8 8" stroke="#FF7A73" strokeWidth="2.6" strokeLinecap="round" /></svg>{segno ? 'oltre 50 ms' : 'sbagliata'}</span>
      </div>
      <p className="gt-nota">{{ dentro: 'In centimetri: più in basso, più era difficile.', servizio: 'In millisecondi di volo visibile: più in basso, più era difficile.', impatto: 'In millisecondi: sopra la riga bianca tardi, sotto presto.', punteggio: 'Quanti punti di fila dovevi tenere a mente.' }[gioco.id]}</p>
    </section>
  )
}

function Fine({ gioco, ris, prove, record, nuovo, onRigioca, onIntro, onEsci }) {
  return (
    <div className="pagina fine-gioco">
      <h1 className="barra-titolo">{gioco.nome}</h1>
      <div className="fine-punti">{virgola(ris.valore, gioco.decimali)}<span style={{ fontSize: '.42em' }}> {gioco.unita}</span></div>
      <div className="fine-etichetta">{gioco.etichetta}</div>
      <div className="stelle" aria-label={`${ris.stelle} stelle su 3`}>{[1, 2, 3].map((k) => <span key={k} className={k <= ris.stelle ? 'on' : ''}>★</span>)}</div>
      {nuovo ? <p className="record centro">Nuovo record di oggi!</p> : record != null && record !== ris.valore && <p className="record centro">Record di oggi: <b>{conUnita(gioco, record)}</b></p>}
      <p className="verdetto">{ris.verdetto}</p>
      <div className="tabella">
        {ris.voci.map((v) => <div key={v.nome} className="tab-riga"><span>{v.nome}</span><span className="esito" style={{ whiteSpace: 'normal', textAlign: 'right' }}>{v.valore}</span></div>)}
      </div>
      <GraficoProve gioco={gioco} prove={prove} />
      <p className="nota centro">Il risultato non viene salvato: chiudendo l'app si cancella.</p>
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRigioca}>Rigioca</button>
        <button type="button" className="btn-secondario" onClick={onIntro}>Istruzioni e durata</button>
        <button type="button" className="btn-testo" onClick={onEsci}>Home</button>
      </div>
      <Firma />
    </div>
  )
}

// ---------- Gioco ----------
export default function GiocoTennis({ gioco, profilo, record, onRecord, onEsci }) {
  const [fase, setFase] = useState('intro')
  const [n, setN] = useState(gioco.n)
  const [livello, setLivello] = useState(gioco.livello || 1)
  const [conto, setConto] = useState(3)
  const [hud, setHud] = useState({ i: 0, giuste: 0 })
  const [vista, setVista] = useState(null) // { tasti, messaggio, buono, piccolo, domanda, opzioni, scelta, giusta, punto }
  const [fine, setFine] = useState(null)
  const tela = useRef(null)
  const quadro = useRef(null)
  const attesa = useRef(null)
  const giro = useRef(0)
  const wake = useRef(null)

  useEffect(() => { window.scrollTo(0, 0) }, [fase])
  useEffect(() => () => { giro.current = -1; audio.fermaSottofondo() }, [])

  // una tela sola, ridisegnata a ogni fotogramma dal gioco in corso
  const conTela = gioco.id !== 'punteggio'
  const attiva = fase === 'gioco' || fase === 'conto'
  useEffect(() => {
    if (!conTela || !attiva) return undefined
    const c = tela.current
    let vivo = true, W = 0, H = 0
    const misura = () => { const r = c.parentElement.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); if (gioco.id !== 'impatto') { c.width = W * DPR(); c.height = H * DPR() } }
    misura()
    const o = new ResizeObserver(misura); o.observe(c.parentElement)
    const x = c.getContext('2d')
    const passo = () => {
      if (!vivo) return
      if (quadro.current) {
        if (gioco.id !== 'impatto') x.setTransform(DPR(), 0, 0, DPR(), 0, 0)
        quadro.current(x, W, H, performance.now(), c)
      }
      requestAnimationFrame(passo)
    }
    requestAnimationFrame(passo)
    return () => { vivo = false; o.disconnect() }
  }, [conTela, attiva, gioco.id])

  const rispondi = (v) => { attesa.current?.(v, performance.now()) }
  const aspetta = (ms) => new Promise((ok) => {
    const to = setTimeout(() => { attesa.current = null; ok(null) }, ms)
    attesa.current = (v, t) => { clearTimeout(to); attesa.current = null; ok({ v, t }) }
  })

  async function inizia() {
    audio.impostaVolume(0.9)
    audio.sbloccaAudio()
    try { if ('wakeLock' in navigator) wake.current = await navigator.wakeLock.request('screen') } catch (e) { /* niente */ }
    const mio = ++giro.current
    const vivo = () => mio === giro.current
    const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms))
    setHud({ i: 0, giuste: 0 }); setVista(null); setFine(null); setFase('conto')
    const S = profilo.superficie
    const prove = []
    let giuste = 0
    const segna = (p) => { prove.push(p); if (p.ok) giuste++; setHud({ i: prove.length, giuste }) }
    let extra = {}
    const g = { dentro, servizio, impatto, punteggio }[gioco.id]
    quadro.current = sfondoIniziale(S)
    for (let k = 3; k >= 1; k--) { if (!vivo()) return; setConto(k); audio.bipConto(k === 1); await dorme(1000) }
    if (!vivo()) return
    setFase('gioco')
    extra = await g({ S, vivo, dorme, segna, prove })
    if (!vivo()) return
    try { await wake.current?.release() } catch (e) { /* niente */ }
    audio.fermaSottofondo()
    const r = riassumi(gioco.id, prove, extra || {})
    const meglio = record == null || (gioco.meglio === 'basso' ? r.valore < record : r.valore > record)
    onRecord(gioco.id, r.valore, gioco.meglio)
    setFine({ ris: r, prove, nuovo: meglio && record != null, record: meglio ? r.valore : record })
    setFase('fine')
  }

  const sfondoIniziale = (S) => {
    if (gioco.id === 'dentro') { let b = null; return (x, W, H) => { if (!b || b.W !== W || b.H !== H) b = { ...sfondoRiga({ riga: 'fondo' }, W, H, S), W, H }; x.drawImage(b.c, 0, 0, W, H) } }
    if (gioco.id === 'servizio') { let b = null; return (x, W, H) => { if (!b || b.W !== W || b.H !== H) b = { ...sfondoRisposta('dx', W, H, S), W, H }; x.drawImage(b.c, 0, 0, W, H); x.drawImage(b.r, 0, 0, W, H); disegnaRacchetta(x, W, H, 0, 0) } }
    if (gioco.id === 'impatto') return scenaImpatto(S, () => ({ scambio: null, fermi: { avv: { x: 0, z: 8.2 } }, segni: [], superficie: S, mano: profilo.mano, mostraTu: false, aiuto: 'mai' }), () => 0)
    return null
  }

  // --- Dentro o fuori
  async function dentro({ S, vivo, dorme, segna, prove }) {
    const scala = creaScala({ inizio: 9, min: 0.4, max: 20, giu: 0.72, su: 1.45 })
    for (let i = 0; i < n; i++) {
      const p = provaDentro(scala.v, prove)
      const geo = geometriaRiga(p)
      let b = null, risposto = 0
      const via = performance.now() + 700 + Math.random() * 700 + 620
      let suonato = false
      quadro.current = (x, W, H, ora) => {
        if (!b || b.W !== W || b.H !== H) b = { ...sfondoRiga(p, W, H, S), W, H }
        x.drawImage(b.c, 0, 0, W, H)
        const t = (ora - via) / 1000
        if (!suonato && t > -0.02) { suonato = true; audio.suonoRimbalzo(0, 1, S) }
        if (!risposto && t > -0.62 && t < 0.4) {
          const q = pallaRiga(p, geo, t)
          if (q[2] > -1.9) { disegnaOmbra(x, b.cam, q[0], q[2], q[1], 1); disegnaPalla(x, b.cam, q, 2, 1) }
        }
        if (risposto) disegnaSegnoGrande(x, W, H, p, S, (ora - risposto) / 260)
      }
      setVista({ tasti: 'dentro', messaggio: null })
      // si può rispondere solo dopo il rimbalzo
      await dorme(Math.max(0, via - performance.now()))
      if (!vivo()) return null
      const r = await aspetta(3500)
      if (!vivo()) return null
      const ok = !!r && (r.v === 'fuori') === p.fuori
      risposto = performance.now()
      scala.esito(ok)
      segna({ ...p, ok, rt: r ? r.t - via : 3500 })
      if (!ok) audio.tono(170, 0.16, 'square', 0.3); else audio.tono(880, 0.09, 'sine', 0.5)
      setVista({ tasti: 'dentro', messaggio: `${p.fuori ? 'Fuori' : 'Dentro'} di ${virgola(Math.abs(p.d), 1)} cm`, buono: ok, piccolo: r ? (ok ? 'Chiamata giusta' : `Hai chiamato ${r.v}`) : 'Troppo tardi' })
      await dorme(ok ? 1350 : 1900)
      if (!vivo()) return null
    }
    return { soglia: scala.soglia() }
  }

  // --- Dove va il servizio
  async function servizio({ S, vivo, dorme, segna, prove }) {
    const Ts = LIVELLI[profilo.livello].serv * 1000 * SUPERFICI[S].ritmo
    const volo = Ts * 0.6
    const scala = creaScala({ inizio: 420, min: 50, max: 700, giu: 0.78, su: 1.35 })
    const sf = {}
    for (let i = 0; i < n; i++) {
      const p = { ...provaServizio(prove), v: Math.min(scala.v, volo * 0.95) }
      const m = p.lato === 'dx' ? 1 : -1
      const x0 = -m * 0.7 + p.dx
      const xb = { T: 0.62, corpo: 2.02, esterno: 3.4 }[p.dir] * m + p.dt * 0.7 * m
      const P0 = [x0 - 0.2, 2.65, 11.8]
      const zb = -5.3
      const f = (-12.5 - P0[2]) / (zb - P0[2])
      const l = preparaTraiettoria({ t0: 0, tb: volo, t1: Ts, P0, B: [xb, 0, zb], P1: [P0[0] + (xb - P0[0]) * f, 1.1, -12.5], margine: 0.12 })
      const via = performance.now() + 1150 + Math.random() * 500
      let suonato = false, esito = null
      quadro.current = (x, W, H, ora) => {
        const k = `${p.lato}${W}x${H}`
        const b = sf[k] || (sf[k] = sfondoRisposta(p.lato, W, H, S))
        const t = ora - via
        x.drawImage(b.c, 0, 0, W, H)
        if (esito) {
          for (const d of ['T', 'corpo', 'esterno']) {
            if (d !== p.dir && d !== esito.v) continue
            const z = ZONA_S[d].map((a) => a * m).sort((a, c) => a - c)
            rettangolo(x, b.cam, z[0], z[1], -CT.servizio, 0, d === p.dir ? 'rgba(238,227,0,.72)' : 'rgba(255,90,80,.5)')
          }
        }
        if (!suonato && t > -15) { suonato = true; audio.suonoServizio(0, true) }
        const c = b.cam.p(x0, 0, 12.15)
        x.beginPath(); x.ellipse(c.x, c.y, c.s * 0.7, c.s * 0.16, 0, 0, 7); x.fillStyle = 'rgba(20,8,2,.35)'; x.fill()
        const davanti = (q) => q[2] < 0
        const palle = []
        if (t > -620 && t < 0) { const u = (t + 620) / 620; palle.push([P0[0], 1.9 + 4 * 1.35 * u * (1 - u) + (P0[1] - 1.9) * u, P0[2]]) }
        if (t >= 0 && t <= p.v && !esito) palle.push(posPalla(l, t))
        if (esito) for (let q = 0; q <= Math.min(1, (ora - esito.t) / 420) * volo; q += volo / 16) palle.push(posPalla(l, q))
        disegnaGiocatore(x, c.x, c.y, c.s * 1.6, posaGesto('servizio', t), { specchio: true, maglia: '#008037', racDavanti: true })
        for (const q of palle) if (!davanti(q)) disegnaPalla(x, b.cam, q, 3.4, 5)
        x.drawImage(b.r, 0, 0, W, H)
        for (const q of palle) if (davanti(q)) disegnaPalla(x, b.cam, q, 3.4, 5)
        const verso = esito?.v ? ORDINE_SERVIZIO[p.lato].indexOf(esito.v) - 1 : 0
        const e = esito ? Math.min(1, (ora - esito.t) / 240) : 0
        disegnaRacchetta(x, W, H, verso, e * e * (3 - 2 * e))
      }
      const ordine = ORDINE_SERVIZIO[p.lato]
      setVista({ tasti: 'servizio', ordine, messaggio: null })
      await dorme(Math.max(0, via - performance.now()))
      if (!vivo()) return null
      const r = await aspetta(4000)
      if (!vivo()) return null
      const ok = !!r && r.v === p.dir
      esito = { v: r?.v, t: performance.now() }
      scala.esito(ok)
      segna({ ...p, ok, rt: r ? r.t - via : 4000 })
      audio.tono(ok ? 880 : 170, ok ? 0.09 : 0.16, ok ? 'sine' : 'square', ok ? 0.5 : 0.3)
      setVista({ tasti: 'servizio', ordine, messaggio: NOMI_SERVIZIO[p.dir], buono: ok, piccolo: r ? (ok ? `Ti è bastato ${Math.round(p.v)} ms di volo` : `Hai detto ${NOMI_SERVIZIO[r.v].toLowerCase()}`) : 'Troppo tardi', scelta: r?.v, giusta: p.dir })
      await dorme(ok ? 1200 : 1700)
      if (!vivo()) return null
    }
    return { soglia: scala.soglia(), volo }
  }

  // --- Tempo d'impatto
  function scenaImpatto(S, mondo, tempo) {
    let scena = null, tela0 = null
    return (x, W, H, ora, c) => {
      if (tela0 !== c) { tela0 = c; scena = creaScena(c) }
      scena.ridimensiona(W, H, S, Math.round(H * 0.16))
      scena.disegna(mondo(), tempo(ora))
    }
  }
  async function impatto({ S, vivo, dorme, segna }) {
    let g = 0, fila = 0
    const segni = []
    for (let i = 0; i < n; i++) {
      const vis = i < 3 ? 1 : VISIBILE[g]
      const lato = ['sx', 'ce', 'dx'][Math.floor(Math.random() * 3)]
      const k = [0.72, 0.86, 1, 1.16, 1.32][Math.floor(Math.random() * 5)]
      const s = creaScambio({ livello: profilo.livello, superficie: S, mano: profilo.mano, ritmo: 'cesto', inizio: 'scambio', latoServizio: 'dx', esito: 'tu', palle: [{ tipo: 'profonda', lato, k }] })
      const l = s.legs[0]
      const via = performance.now() - l.t0 + 700 + Math.random() * 600
      const mondo = { scambio: { ...s, legs: [l] }, segni, superficie: S, mano: profilo.mano, mostraTu: false, aiuto: 'mai', anello: l.P1, nascondi: vis < 1 ? l.t0 + (l.t1 - l.t0) * vis : null, mostraColpo: false }
      let stop = null
      const suoni = { colpo: false, rim: false }
      const base = scenaImpatto(S, () => mondo, (ora) => (stop != null ? stop : ora - via))
      quadro.current = (x, W, H, ora, c) => {
        const t = ora - via
        if (!suoni.colpo && t > l.t0 - 15) { suoni.colpo = true; audio.suonoColpo(0, 0.8, true) }
        // il rimbalzo si sente solo se si vede: altrimenti darebbe il tempo
        if (!suoni.rim && t > l.tb - 15) { suoni.rim = true; if (vis > 0.73) audio.suonoRimbalzo(0, 1, S) }
        base(x, W, H, ora, c)
      }
      setVista({ tasti: 'tocco', messaggio: null })
      await dorme(Math.max(0, via + l.t0 - performance.now()))
      if (!vivo()) return null
      const r = await aspetta(l.t1 - l.t0 + 900)
      if (!vivo()) return null
      const t = r ? r.t - via : l.t1 + 900
      const err = t - l.t1
      stop = Math.min(t, l.t1 + 900)
      const buono = Math.abs(err) <= 50
      mondo.fantasma = posPalla(l, Math.min(stop, l.t1 + 250)); mondo.nascondi = -1
      mondo.anelloColore = buono ? '#EEE300' : '#FF8A84'
      if (r) audio.suonoColpo(0, buono ? 1 : 0.5)
      segna({ ok: buono, err: Math.max(-1500, Math.min(900, err)), vis, k })
      setVista({ tasti: 'tocco', messaggio: !r ? 'Troppo tardi' : buono ? 'Al momento giusto' : err > 0 ? 'Tardi' : 'Presto', buono, piccolo: r ? `${err > 0 ? '+' : '−'}${Math.abs(Math.round(err))} ms${vis < 1 ? ', palla nascosta' : ''}` : '' })
      if (i >= 2) { if (Math.abs(err) <= 70) { if (++fila >= 2) { fila = 0; g = Math.min(VISIBILE.length - 1, g + 1) } } else { fila = 0; if (Math.abs(err) > 130) g = Math.max(0, g - 1) } }
      await dorme(1250)
      if (!vivo()) return null
    }
    return {}
  }

  // --- Punteggio a mente
  async function punteggio({ vivo, dorme, segna }) {
    const s = nuovoPunteggio()
    let k = 3, fila = 0, ultimo = ''
    for (let i = 0; i < n; i++) {
      const base = s.copia().p
      if (livello > 1 || i === 0 || (base.tu === 0 && base.avv === 0)) {
        setVista({ inizio: true, serve: s.serve, riparte: scrittaOra(base) })
        await dorme(i === 0 || livello > 1 ? 1700 : 1100)
        if (!vivo()) return null
      }
      const q = k + (Math.random() < 0.3 ? -1 : 0)
      let dati = 0
      for (let j = 0; j < Math.max(2, q); j++) {
        const chi = Math.random() < 0.5 ? 'tu' : 'avv'
        const testo = eventoPunto(chi, livello, { testo: ultimo, serve: s.serve })
        ultimo = testo
        const r = s.assegna(chi); dati++
        setVista({ punto: testo, chi: livello === 1 ? chi : null, chiave: `${i}.${j}` })
        audio.tick()
        await dorme(livello === 1 ? 1050 : 1350)
        if (!vivo()) return null
        setVista({ vuoto: true }); await dorme(260)
        if (!vivo()) return null
        if (r.game) { dati = 0; setVista({ gioco: r.chi, serve: s.serve }); await dorme(1500); if (!vivo()) return null; if (j >= q - 2) j = Math.max(0, q - 4) }
      }
      const p = s.copia().p
      const { giusta, opzioni } = risposte4(p.tu, p.avv, s.serve, livello)
      setVista({ domanda: true, opzioni })
      const t0 = performance.now()
      const r = await aspetta(12000)
      if (!vivo()) return null
      const ok = r?.v === giusta
      segna({ ok, n: dati, rt: r ? r.t - t0 : 12000, pari: p.tu >= 3 && p.avv >= 3 })
      audio.tono(ok ? 880 : 170, ok ? 0.09 : 0.16, ok ? 'sine' : 'square', ok ? 0.5 : 0.3)
      if (ok) { if (++fila >= 2) { fila = 0; k = Math.min(9, k + 1) } } else { fila = 0; k = Math.max(2, k - 1) }
      setVista({ domanda: true, opzioni, scelta: r?.v, giusta })
      await dorme(ok ? 900 : 1800)
      if (!vivo()) return null
    }
    return {}
  }
  const scrittaOra = (p) => (p.tu || p.avv ? null : '0-0')

  const esci = () => { giro.current++; attesa.current = null; quadro.current = null; audio.fermaSottofondo(); setFase('intro') }

  if (fase === 'intro') return <Intro gioco={gioco} n={n} setN={setN} livello={livello} setLivello={setLivello} record={record} onInizia={inizia} onEsci={onEsci} />
  if (fase === 'fine' && fine) return <Fine gioco={gioco} {...fine} onRigioca={inizia} onIntro={() => setFase('intro')} onEsci={onEsci} />

  const v = vista || {}
  const tocco = gioco.id === 'impatto' && fase === 'gioco'
  return (
    <div className="gioco" onPointerDown={tocco ? () => rispondi('tocco') : undefined}>
      <div className="g-testa" onPointerDown={(e) => e.stopPropagation()}>
        <div className="g-punti"><span>{Math.min(hud.i + (fase === 'gioco' ? 1 : 0), n) || 1}</span><small>di {n}</small></div>
        <button type="button" className="g-esci" onClick={esci}>Esci</button>
      </div>
      <div className="g-tempo"><span style={{ width: `${(hud.i / n) * 100}%` }} /></div>
      <div className="g-area">
        {conTela && <canvas ref={tela} aria-hidden="true" />}
        {fase === 'conto' && <div className="conto" key={conto} style={{ position: 'relative', textShadow: '0 5px 0 rgba(0,0,0,.35)' }}>{conto}</div>}
        {v.messaggio && <div className={`g-messaggio ${v.buono ? 'buono' : 'male'}`}>{v.messaggio}<small>{v.piccolo}</small></div>}
        {v.inizio && (
          <div className="domanda">{v.riparte ? 'Si parte da zero pari' : 'Continua da qui'}<small>{livello > 1 ? `Al servizio: ${v.serve === 'tu' ? 'tu' : 'lui'}` : 'Conta i punti a mente'}</small></div>
        )}
        {v.gioco && <div className="domanda">Game {v.gioco === 'tu' ? 'tuo' : 'suo'}<small>Si riparte da zero pari.{livello > 1 ? ` Ora serve ${v.serve === 'tu' ? 'tu' : 'lui'}.`.replace('serve tu', 'servi tu') : ''}</small></div>}
        {v.punto && <div className={`punto-mente ${v.chi === 'tu' ? 'tuo' : v.chi === 'avv' ? 'suo' : ''}`} key={v.chiave}>{v.chi && <i className="palla-mente" />}{v.punto}</div>}
        {v.domanda && <div className="domanda">Quanto stiamo?<small>{livello === 3 ? 'Come l\u2019arbitro: prima chi serve' : 'Il tuo punteggio per primo'}</small></div>}
      </div>
      <div className={`g-tasti ${gioco.id === 'impatto' ? 'bassi' : ''}`} style={conTela ? { minHeight: 0 } : undefined}>
        {gioco.id === 'dentro' && ['dentro', 'fuori'].map((k) => (
          <button key={k} type="button" className="g-tasto testo" onPointerDown={() => rispondi(k)}>{k === 'dentro' ? 'Dentro' : 'Fuori'}</button>
        ))}
        {gioco.id === 'servizio' && (v.ordine || ORDINE_SERVIZIO.dx).map((k) => (
          <button key={k} type="button" className="g-tasto testo" onPointerDown={() => rispondi(k)}>{{ T: 'T', corpo: 'Corpo', esterno: 'Esterno' }[k]}</button>
        ))}
        {gioco.id === 'impatto' && <div className="g-tocco" style={{ minHeight: 84 }}>Tocca ovunque</div>}
        {gioco.id === 'punteggio' && (
          <div className="g-scelte" style={{ visibility: v.domanda ? 'visible' : 'hidden' }}>
            {(v.opzioni || ['', '', '', '']).map((o, i) => (
              <button key={i} type="button" className={v.giusta ? (o === v.giusta ? 'giusta' : o === v.scelta ? 'sbagliata' : '') : ''} onPointerDown={() => rispondi(o)}>{o}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
