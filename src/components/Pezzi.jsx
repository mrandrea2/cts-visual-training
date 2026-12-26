// Pezzi grafici usati in più schermate: la pallina, la lavagna tattica, le piccole scene dei giochi.
import { CT } from '../scena/campo3d.js'

export const Firma = () => <footer className="firma">A cura dei preparatori del Circolo Tennis Scaligero</footer>

// La pallina è il tasto «parti» in tutta l'app
export function Palla({ piccola, className = '', segno = true }) {
  return (
    <svg viewBox="0 0 66 66" className={`palla-tasto ${piccola ? 'piccola' : ''} ${className}`} aria-hidden="true">
      <circle cx="33" cy="33" r="32" fill="#EEE300" />
      <path d="M8.5 12.5C20 20 20 46 8.5 53.5M57.5 12.5C46 20 46 46 57.5 53.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      {segno && <path d="M27.5 21.5v23L45 33z" fill="#06281A" transform="translate(-1.5 0)" />}
    </svg>
  )
}

// Lavagna tattica: il campo visto dall'alto, tu in basso. Bianco = la sua palla, giallo = la tua, tratteggio = la tua corsa.
export function Lavagna({ d }) {
  const k = 10
  const X = (x) => 64 + x * k * 0.98
  const Y = (z) => 140 - z * k
  const S = CT.singolo, D = CT.doppio, F = CT.fondo, V = CT.servizio
  const freccia = (x1, z1, x2, z2, col, w, tr) => {
    const a = Math.atan2(Y(z2) - Y(z1), X(x2) - X(x1))
    const L = Math.hypot(Y(z2) - Y(z1), X(x2) - X(x1))
    const p = 9
    const fx = X(x1) + Math.cos(a) * (L - p * 0.8), fy = Y(z1) + Math.sin(a) * (L - p * 0.8)
    const pt = (b) => `${X(x2) + Math.cos(a + b) * p},${Y(z2) + Math.sin(a + b) * p}`
    return (
      <g key={`${x1}${z1}${x2}${z2}${col}`}>
        <line x1={X(x1)} y1={Y(z1)} x2={fx} y2={fy} stroke={col} strokeWidth={w} strokeDasharray={tr} />
        <polygon points={`${X(x2)},${Y(z2)} ${pt(2.65)} ${pt(-2.65)}`} fill={col} />
      </g>
    )
  }
  const l = { stroke: '#fff', strokeWidth: 1.8 }
  return (
    <svg viewBox="0 0 128 280" aria-hidden="true">
      <rect x="0" y="0" width="128" height="280" fill="var(--ombra)" />
      <rect x={X(-D)} y={Y(F)} width={X(D) - X(-D)} height={Y(-F) - Y(F)} fill="var(--campo)" {...l} />
      {d.coperto != null && <rect x={d.coperto > 0 ? X(0) : X(-S)} y={Y(F)} width={X(S) - X(0)} height={Y(0) - Y(F)} fill="rgba(0,0,0,.28)" />}
      <path d={`M${X(-S)} ${Y(F)}V${Y(-F)}M${X(S)} ${Y(F)}V${Y(-F)}M${X(-S)} ${Y(V)}H${X(S)}M${X(-S)} ${Y(-V)}H${X(S)}M${X(0)} ${Y(V)}V${Y(-V)}M${X(0)} ${Y(F)}v5M${X(0)} ${Y(-F)}v-5`} fill="none" {...l} strokeWidth="1.4" />
      <line x1="4" y1={Y(0)} x2="124" y2={Y(0)} stroke="#fff" strokeWidth="3.4" />
      {d.corsa.map((c) => freccia(...c, '#fff', 2.4, '3 3.5'))}
      {d.palle.map((p) => freccia(p[1], p[2], p[3], p[4], p[0] === 'tu' ? '#EEE300' : '#fff', 3))}
      <circle cx={X(d.avv[0])} cy={Y(d.avv[1])} r="8" fill="#0B4A2C" stroke="#fff" strokeWidth="2.4" />
      <circle cx={X(d.tu[0])} cy={Y(d.tu[1])} r="8.5" fill="#EEE300" stroke="#06281A" strokeWidth="2.4" />
    </svg>
  )
}

// Piccole scene dei quattro giochi da tennista
export function VignettaGioco({ id }) {
  switch (id) {
    case 'dentro': return (
      <svg viewBox="0 0 170 96" aria-hidden="true">
        <rect width="170" height="96" fill="var(--campo)" /><path d="M0 58L170 46V96H0z" fill="var(--ombra)" opacity=".45" />
        <path d="M0 52L170 40v12L0 64z" fill="#fff" />
        <ellipse cx="78" cy="69" rx="15" ry="7.5" transform="rotate(-18 78 69)" fill="var(--ombra)" stroke="rgba(255,255,255,.45)" strokeWidth="1.2" />
        <path d="M150 2C122 22 98 46 82 63" stroke="#EEE300" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round" fill="none" />
        <circle cx="126" cy="20" r="12" fill="#EEE300" /><path d="M117.5 12.5c4 5 4 11 1 16M134.5 12.5c-4 5-4 11-1 16" stroke="#fff" strokeWidth="1.8" fill="none" />
      </svg>
    )
    case 'servizio': return (
      <svg viewBox="0 0 170 96" aria-hidden="true">
        <rect width="170" height="96" fill="var(--campo)" />
        <path d="M22 88L46 40H124L148 88z" fill="none" stroke="#fff" strokeWidth="3" />
        <path d="M46 40l24 0-8 48H22zM70 40h27l9 48H62zM97 40h27l24 48h-42z" fill="rgba(255,255,255,.14)" />
        <path d="M70 40l-8 48M97 40l9 48" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 4" />
        <path d="M10 40h150" stroke="#fff" strokeWidth="4" />
        <path d="M85 12L42 74M85 12L84 74M85 12L126 74" stroke="#EEE300" strokeWidth="2.4" strokeDasharray="2 6" strokeLinecap="round" />
        <circle cx="85" cy="13" r="10" fill="#EEE300" /><path d="M78 7c3 4 3 8 0 12M92 7c-3 4-3 8 0 12" stroke="#fff" strokeWidth="1.6" fill="none" />
      </svg>
    )
    case 'impatto': return (
      <svg viewBox="0 0 170 96" aria-hidden="true">
        <rect width="170" height="96" fill="var(--campo)" /><path d="M0 80H170" stroke="#fff" strokeWidth="4" />
        <path d="M8 14C40 20 62 48 76 77" stroke="#EEE300" strokeWidth="2.6" strokeDasharray="2 6" strokeLinecap="round" fill="none" />
        <path d="M76 77C90 52 108 42 128 42" stroke="#EEE300" strokeOpacity=".45" strokeWidth="2.6" strokeDasharray="2 6" strokeLinecap="round" fill="none" />
        <circle cx="46" cy="33" r="10" fill="#EEE300" /><path d="M39 27c3 4 3 8 0 12M53 27c-3 4-3 8 0 12" stroke="#fff" strokeWidth="1.6" fill="none" />
        <circle cx="134" cy="42" r="19" fill="rgba(255,255,255,.14)" stroke="#fff" strokeWidth="3.4" /><circle cx="134" cy="42" r="10" fill="none" stroke="#EEE300" strokeWidth="2.2" strokeDasharray="4 4" />
      </svg>
    )
    default: return (
      <svg viewBox="0 0 170 96" aria-hidden="true">
        <rect width="170" height="96" fill="#070B08" />
        <g fontFamily="Barlow Condensed" fontWeight="800" fontSize="36" fill="#fff"><text x="16" y="42">Tu</text><text x="16" y="82">Lui</text></g>
        <rect x="92" y="13" width="62" height="33" fill="#EEE300" /><rect x="92" y="53" width="62" height="33" fill="#EEE300" />
        <g fontFamily="Barlow Condensed" fontWeight="800" fontSize="33" fill="#070B08" textAnchor="middle"><text x="123" y="41">30</text><text x="123" y="81">?</text></g>
        <circle cx="72" cy="30" r="7" fill="#EEE300" />
      </svg>
    )
  }
}
