import { ZONE_GRIGLIA } from '../data.js'

const DIM = { S: 34, M: 50, L: 68 }

export function Forma({ id, colore, size = 100 }) {
  const c = colore
  const p = {
    cerchio: <circle cx="50" cy="50" r="44" fill={c} />,
    quadrato: <rect x="8" y="8" width="84" height="84" rx="6" fill={c} />,
    triangolo: <polygon points="50,6 95,90 5,90" fill={c} />,
    stella: <polygon points="50,4 61,37 96,37 68,58 79,92 50,71 21,92 32,58 4,37 39,37" fill={c} />,
    rombo: <polygon points="50,3 96,50 50,97 4,50" fill={c} />,
    croce: <polygon points="36,4 64,4 64,36 96,36 96,64 64,64 64,96 36,96 36,64 4,64 4,36 36,36" fill={c} />,
  }[id]
  return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">{p}</svg>
}

// Freccia a tutto schermo: si allunga lungo la sua direzione per riempire lo schermo del telefono
export function FrecciaGrande({ ang, colore }) {
  const W = window.innerWidth
  const H = window.innerHeight
  const bw = W * 0.94
  const bh = (H - 70) * 0.94 // lascia libera la fascia dei contatori in alto
  const a = (ang * Math.PI) / 180
  const sn = Math.abs(Math.sin(a))
  const cs = Math.abs(Math.cos(a))
  let larg = 0.92 * Math.min(bw, bh)
  // lunghezza massima che sta nello schermo con questa larghezza
  const lung = (w) => Math.min(sn > 1e-6 ? (bw - w * cs) / sn : Infinity, cs > 1e-6 ? (bh - w * sn) / cs : Infinity)
  // freccia spessa: al massimo 1,5 volte la sua larghezza
  let L = Math.min(lung(larg), 1.5 * larg)
  if (L < 1.25 * larg) {
    // diagonali e frecce laterali: si riduce la larghezza per tenere la forma di freccia
    const r = 1.25
    larg = Math.min(bw / (r * sn + cs), bh / (r * cs + sn))
    L = r * larg
  }
  const testa = 0.5 * larg
  const g = larg * 0.33 // gambo molto spesso: due terzi della larghezza della punta
  const y0 = -L / 2, y1 = y0 + testa, y2 = L / 2
  const punti = [[0, y0], [larg / 2, y1], [g, y1], [g, y2], [-g, y2], [-g, y1], [-larg / 2, y1]].map((p) => p.join(',')).join(' ')
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <polygon points={punti} fill={colore} transform={`translate(${W / 2} ${70 + (H - 70) / 2}) rotate(${ang})`} />
    </svg>
  )
}

export function Freccia({ ang, colore, size = 100 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: `rotate(${ang}deg)` }} aria-hidden="true">
      <polygon points="50,4 92,48 64,48 64,96 36,96 36,48 8,48" fill={colore} />
    </svg>
  )
}

export function Campo({ accesa, colore, mini = false }) {
  // Mezzo campo da tennis visto da dietro la linea di fondo: rete in alto.
  // Corridoi del doppio ai lati, linea del servizio, linea centrale. Zone sul campo del singolo:
  // prima fila (dalla rete alla linea del servizio) 1-2-3, seconda fila (fino al fondo) 4-5-6.
  const X0 = 10, X1 = 310, Y0 = 22, Y1 = 322
  const corr = 37.5 // corridoio del doppio: 1,37 m su 10,97 m
  const sx = X0 + corr, dx = X1 - corr
  const servizio = Y0 + 300 * (6.4 / 11.885)
  const larg = (dx - sx) / 3
  const celle = ZONE_GRIGLIA.map((z, i) => {
    const col = i % 3
    const riga = Math.floor(i / 3)
    const x = sx + col * larg
    const y = riga === 0 ? Y0 : servizio
    const h = riga === 0 ? servizio - Y0 : Y1 - servizio
    const on = accesa === z
    return (
      <g key={z}>
        <rect x={x} y={y} width={larg} height={h} fill={on ? colore : 'rgba(255,255,255,0.04)'} />
        <text x={x + larg / 2} y={y + h / 2} textAnchor="middle" dominantBaseline="central"
          fontSize={on ? 72 : 32} fontWeight="800" fill={on ? 'rgba(6,40,26,0.9)' : 'rgba(255,255,255,0.3)'}
          fontFamily="inherit">{z}</text>
      </g>
    )
  })
  const linea = { stroke: '#fff', strokeWidth: 3 }
  return (
    <svg viewBox="0 0 320 332" className={mini ? 'campo mini' : 'campo'} aria-label={accesa ? `Zona ${accesa}` : 'Campo'}>
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#C9652B" opacity="0.45" />
      {celle}
      <line x1={sx + larg} y1={Y0} x2={sx + larg} y2={Y1} stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeDasharray="6 6" />
      <line x1={sx + 2 * larg} y1={Y0} x2={sx + 2 * larg} y2={Y1} stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeDasharray="6 6" />
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="none" stroke="#fff" strokeWidth="4" />
      <line x1={sx} y1={Y0} x2={sx} y2={Y1} {...linea} />
      <line x1={dx} y1={Y0} x2={dx} y2={Y1} {...linea} />
      <line x1={sx} y1={servizio} x2={dx} y2={servizio} {...linea} />
      <line x1="160" y1={Y0} x2="160" y2={servizio} {...linea} />
      <line x1="160" y1={Y1 - 9} x2="160" y2={Y1} stroke="#fff" strokeWidth="4" />
      <rect x="0" y="12" width="320" height="8" fill="#fff" />
      <text x="160" y="9" textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.7)" fontFamily="inherit" letterSpacing="2">RETE</text>
    </svg>
  )
}

// Disegna lo stimolo corrente. Restituisce anche lo sfondo (per il colore pieno).
export function sfondoStimolo(st, imp) {
  if (!st) return null
  if (st.tipo === 'colore' && imp.visual === 'pieno' && !st.soloAudio) return st.colore.hex
  return null
}

export default function Stimolo({ st, imp }) {
  if (!st) return null
  const vmin = DIM[imp.dimensione] || 50
  const size = `${vmin}vmin`
  const stilePos = { left: `${st.pos?.x ?? 50}%`, top: `${st.pos?.y ?? 50}%` }

  if (st.soloAudio && !imp.audioMostra) {
    return (
      <div className="stim-audio" aria-live="polite">
        <svg viewBox="0 0 24 24" width="80" height="80" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>
      </div>
    )
  }

  switch (st.tipo) {
    case 'colore':
      if (imp.visual === 'pieno') {
        return (imp.mostraAzione && st.azione)
          ? <div className="stim-azione" style={{ color: st.colore.testo }}>{st.azione}</div>
          : null
      }
      return (
        <div className="stim-pos" style={stilePos}>
          <div className="stim-cerchio" style={{ width: size, height: size, background: st.colore.hex }} />
          {imp.mostraAzione && st.azione && <div className="stim-etichetta">{st.azione}</div>}
        </div>
      )
    case 'freccia':
      return (
        <div className="stim-freccia">
          <FrecciaGrande ang={st.dir.ang} colore={st.colore.hex} />
          {imp.mostraTesto && <div className="stim-etichetta">{st.dir.nome}</div>}
        </div>
      )
    case 'zona':
      return <div className="stim-campo"><Campo accesa={st.zona} colore={st.colore.hex} /></div>
    case 'simbolo':
      return (
        <div className="stim-pos" style={stilePos}>
          {st.forma
            ? <Forma id={st.forma} colore={st.colore.hex} size={size} />
            : <div className="stim-testo" style={{ color: st.colore.hex, fontSize: `${vmin * 0.9}vmin` }}>{st.testo}</div>}
        </div>
      )
    case 'stroop':
      return (
        <div className="stim-pos" style={stilePos}>
          <div className="stim-parola" style={{ color: st.colore.hex, fontSize: `${vmin * 0.32}vmin` }}>{st.parolaTesto}</div>
        </div>
      )
    case 'periferica': {
      const d = { S: 9, M: 14, L: 20 }[imp.perifDim] || 14
      return (
        <div className="stim-pos" style={{ left: `${st.pos.x}%`, top: `${st.pos.y}%` }}>
          <div className="stim-cerchio" style={{ width: `${d}vmin`, height: `${d}vmin`, background: st.colore.hex }} />
        </div>
      )
    }
    default:
      return null
  }
}
