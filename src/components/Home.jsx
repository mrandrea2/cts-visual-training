// La home è un campo da tennis: sopra la metà dell'avversario (partita simulata), a bordo rete il tabellone
// luminoso del metronomo, sotto la tua metà con i tre esercizi veloci. Fuori campo tutto il resto.
import { useEffect, useRef, useState } from 'react'
import { VELOCI, TIPI_MIX } from '../data.js'
import { GIOCHI } from '../giochi.js'
import { GIOCHI_TENNIS, conUnita } from '../giochiTennis.js'
import { PARTITA, SITUAZIONI, SIT, riassuntoProfilo } from '../situazioni.js'
import { SceltaProfilo } from './Campo.jsx'
import { Palla, Lavagna, VignettaGioco } from './Pezzi.jsx'
import { disegnaGiocatore, posaGesto } from '../scena/giocatore.js'
import Installa from './Installa.jsx'

const fermo = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// ---------- Icone ----------
function IconaTipo({ id }) {
  const s = { width: 38, height: 38, viewBox: '0 0 40 40', 'aria-hidden': true }
  const l = { fill: 'none', stroke: 'currentColor', strokeWidth: 3 }
  switch (id) {
    case 'frecce': return <svg {...s}><path d="M20 4L35 19H26V36H14V19H5z" fill="currentColor" transform="rotate(45 20 20)" /></svg>
    case 'colori': return <svg {...s}><g stroke="#fff" strokeWidth="1.6"><circle cx="14" cy="14" r="8.5" fill="#E53935" /><circle cx="27" cy="16" r="8.5" fill="#1E5BC6" /><circle cx="19" cy="27" r="8.5" fill="#22A447" /></g></svg>
    case 'zone': return <svg {...s}><path d="M20 7h13v13H20z" fill="currentColor" /><path d="M7 7h26v27H7zM7 20h26M20 7v13" {...l} strokeWidth="2.6" /></svg>
    case 'simboli': return <svg {...s}><text x="20" y="31" textAnchor="middle" fontSize="33" fontWeight="800" fontFamily="Barlow Condensed" fill="currentColor">4</text></svg>
    case 'gonogo': return <svg {...s}><g stroke="#fff" strokeWidth="1.6"><circle cx="13" cy="20" r="9.5" fill="#22A447" /><circle cx="27" cy="20" r="9.5" fill="#E53935" /></g></svg>
    case 'stroop': return <svg {...s}><text x="20" y="27" textAnchor="middle" fontSize="19" fontWeight="800" fontFamily="Barlow Condensed" fill="#E53935" stroke="#fff" strokeWidth="3" paintOrder="stroke">BLU</text></svg>
    case 'periferica': return <svg {...s}><path d="M20 13v14M13 20h14" {...l} /><circle cx="6" cy="8" r="4.5" fill="currentColor" /><circle cx="34" cy="32" r="4.5" fill="currentColor" /></svg>
    default: return <svg {...s}><path d="M5 15v10h7l9 8V7l-9 8z" fill="currentColor" /><path d="M26 13c4 4 4 10 0 14M31 8c7 7 7 17 0 24" {...l} strokeLinecap="round" /></svg>
  }
}
const NOMI_TIPO = { frecce: 'Frecce', colori: 'Colori', zone: 'Zone del campo', simboli: 'Numeri', gonogo: 'Go / No-Go', stroop: 'Stroop', periferica: 'Visione periferica', audio: 'Solo voce' }

const ICONE_NAV = {
  campo: <path d="M5 3h14v18H5zM5 12h14M8 3v18M16 3v18M12 7.5v9" />,
  mix: <><circle cx="12" cy="7.5" r="4.2" /><circle cx="7" cy="16" r="4.2" /><circle cx="17" cy="16" r="4.2" /></>,
  testa: <><path d="M2 12c3-5 6.5-7.2 10-7.2S19 7 22 12c-3 5-6.5 7.2-10 7.2S5 17 2 12z" /><circle cx="12" cy="12" r="3.3" fill="currentColor" stroke="none" /></>,
  tennis: <><ellipse cx="9.5" cy="8.5" rx="5.8" ry="6.8" transform="rotate(-38 9.5 8.5)" /><path d="M13.7 13.8L21 22" strokeWidth="3" /></>,
  metronomo: <path d="M9 3h6l4 18H5zM12 16.5L17.5 6M6.5 16.5h11" />,
}

// ---------- L'avversario nella sua metà campo ----------
// Sta per servire: braccio su, palla lanciata. gesto = istante dell'impatto (solo nell'apertura animata)
const AV = { W: 150, H: 214, k: 62, piedi: 14 }
function Avversario({ gesto }) {
  const rif = useRef(null)
  useEffect(() => {
    const c = rif.current, { W, H, k, piedi } = AV, d = Math.min(2, window.devicePixelRatio || 1)
    c.width = W * d; c.height = H * d
    const x = c.getContext('2d')
    let vivo = true
    const disegna = (dt) => {
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H)
      x.beginPath(); x.ellipse(W / 2, H - piedi, 27, 6.5, 0, 0, 7); x.fillStyle = 'rgba(20,8,2,.34)'; x.fill()
      disegnaGiocatore(x, W / 2, H - piedi, k, posaGesto('servizio', dt), { specchio: true, maglia: '#008037', racDavanti: true })
      if (dt < 0) {
        const u = (dt + 215) / 215
        const X = W / 2 + 4 - 12 * Math.max(0, u), Y = H - piedi - (2.72 + 0.32 * (1 - u * u)) * k
        x.beginPath(); x.arc(X, Y, 8.5, 0, 7); x.fillStyle = '#EEE300'; x.fill()
        x.save(); x.clip(); x.strokeStyle = '#fff'; x.lineWidth = 1.8
        for (const q of [-1, 1]) { x.beginPath(); x.arc(X + q * 10.5, Y, 8, 0, 7); x.stroke() }
        x.restore()
      }
    }
    if (gesto == null) { disegna(-430); return undefined }
    const passo = () => { if (!vivo) return; const dt = Math.max(-430, performance.now() - gesto); disegna(dt); if (dt < 800) requestAnimationFrame(passo) }
    passo()
    return () => { vivo = false }
  }, [gesto])
  return <canvas ref={rif} className="avversario" aria-hidden="true" />
}

// Una volta sola, all'apertura: la palla dell'avversario passa la rete e rimbalza sui tre tasti veloci
let introVista = false
function useIntro(primo, volo) {
  const [gesto, setGesto] = useState(null)
  useEffect(() => {
    if (introVista || fermo() || window.scrollY > 40) return undefined
    let vivo = true
    const inizio = performance.now() + 1050
    setGesto(inizio)
    const attesa = setTimeout(() => {
      const p = primo.current, b = volo.current
      if (!p || !b) return
      introVista = true
      const R = p.getBoundingClientRect()
      const centro = (e) => { const r = e.getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height / 2, r.width / 66] }
      const tasti = [...p.querySelectorAll('.riquadro .palla-tasto')]
      const a = p.querySelector('.avversario').getBoundingClientRect()
      const punti = [[a.left - R.left + AV.W / 2 - 8, a.top - R.top + AV.H - AV.piedi - 2.72 * AV.k, 0.26], ...tasti.map(centro)]
      const T = [620, 430, 470], arco = [18, 92, 84]
      let k = -1
      const passo = () => {
        if (!vivo) return
        let t = performance.now() - inizio
        if (t < 0) { requestAnimationFrame(passo); return }
        let i = 0
        while (i < T.length && t > T[i]) { t -= T[i]; i++ }
        if (i !== k) { if (i > 0 && tasti[i - 1]) { const e = tasti[i - 1]; e.classList.add('battuta'); setTimeout(() => e.classList.remove('battuta'), 420) } k = i }
        if (i >= T.length || i + 1 >= punti.length) { b.style.opacity = 0; return }
        const u = t / T[i], q = punti[i], r = punti[i + 1]
        const X = q[0] + (r[0] - q[0]) * u, Y = q[1] + (r[1] - q[1]) * u - 4 * arco[i] * u * (1 - u)
        const s = (i ? 0.62 : q[2] + (0.62 - q[2]) * u) * (1 + 0.25 * 4 * u * (1 - u))
        b.style.opacity = 1
        b.style.transform = `translate(${X - 33}px, ${Y - 33}px) scale(${s}) rotate(${t / 2.2}deg)`
        requestAnimationFrame(passo)
      }
      passo()
    }, 60)
    return () => { vivo = false; clearTimeout(attesa) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return gesto
}

function Riquadro({ voce, nome, desc, largo, onVia, onModifica }) {
  return (
    <div className={`riquadro ${largo ? 'largo' : ''}`}>
      <button type="button" className="riquadro-via" onClick={() => onVia(voce)} aria-label={`Avvia ${voce.nome}`}>
        <span className="riquadro-testo">
          <span className="riquadro-nome">{nome}</span>
          <span className="riquadro-desc">{desc}</span>
        </span>
        <Palla />
      </button>
      <button type="button" className="riquadro-modifica" onClick={() => onModifica(voce)} aria-label={`Modifica tempi e opzioni di ${voce.nome}`}>Modifica</button>
    </div>
  )
}

function Led({ onClick }) {
  return (
    <button type="button" className="led" onClick={onClick}>
      <svg className="led-pendolo" viewBox="0 0 60 70" aria-hidden="true">
        <path d="M20 4h20l14 62H6z" fill="none" stroke="#EEE300" strokeWidth="4" strokeLinejoin="round" />
        <g className="led-asta"><line x1="30" y1="60" x2="30" y2="10" stroke="#EEE300" strokeWidth="4" strokeLinecap="round" /><circle cx="30" cy="24" r="6.5" fill="#EEE300" /></g>
      </svg>
      <span>
        <span className="led-nome">Metronomo</span>
        <span className="led-desc">Scaletta, palline e racchetta</span>
      </span>
      <span className="led-luci" aria-hidden="true"><i /><i /><i /><i /></span>
    </button>
  )
}

// ---------- Il cesto: ogni pallina è un tipo di stimolo ----------
function Cesto({ scelti, setScelti, onVia, onImposta, onMemoria }) {
  const tocca = (t) => {
    if (scelti.includes(t)) { if (scelti.length > 1) setScelti(scelti.filter((x) => x !== t)) } else setScelti(TIPI_MIX.filter((x) => x === t || scelti.includes(x)))
  }
  const n = scelti.length
  return (
    <section className="fascia terra" id="mix">
      <h2>Crea il tuo mix</h2>
      <p className="fascia-sotto">Metti nel cesto gli stimoli che vuoi: a ogni comparsa ne esce uno a caso. Con una pallina sola ti alleni su quello.</p>
      <div className="cesto">
        {TIPI_MIX.map((t) => (
          <button key={t} type="button" className={`pallina ${scelti.includes(t) ? 'dentro' : ''}`} aria-pressed={scelti.includes(t)} onClick={() => tocca(t)}>
            <span className="pallina-tondo"><IconaTipo id={t} /></span>{NOMI_TIPO[t]}
          </button>
        ))}
      </div>
      <button type="button" className="cesto-barra" onClick={onVia} aria-label="Avvia il tuo mix">
        <span className="cesto-testo"><b>{n === 1 ? `Solo ${NOMI_TIPO[scelti[0]].toLowerCase()}` : `${n} stimoli insieme`}</b>3 serie da 30 secondi, si parte subito</span>
        <Palla />
      </button>
      <div className="cesto-azioni">
        <button type="button" className="legame" onClick={onImposta}>Imposta tempi e stimoli</button>
        <button type="button" className="legame" onClick={onMemoria}>Memoria di sequenza</button>
      </div>
    </section>
  )
}

function Cognitivi({ record, onGioco }) {
  const [aperto, setAperto] = useState(false)
  return (
    <section className="fascia verde" id="testa">
      <h2>Allenamento cognitivo</h2>
      <p className="fascia-sotto">Da fermi, con il telefono in mano. Pochi minuti, meglio a testa fresca.</p>
      <h3>Nati sul campo da tennis</h3>
      <div className="griglia-giochi">
        {GIOCHI_TENNIS.map((g) => (
          <button key={g.id} type="button" className="gioco-riquadro" onClick={() => onGioco(g.id)}>
            <VignettaGioco id={g.id} />
            <span className="voce-nome">{g.nome}</span>
            <span className="voce-desc">{g.breve}</span>
            {record[g.id] != null && <span className="voce-dati">Oggi: {conUnita(g, record[g.id])}</span>}
          </button>
        ))}
      </div>
      <h3>Test classici</h3>
      <div className="elenco">
        {GIOCHI.map((g) => (
          <button key={g.id} type="button" className="voce-riga" onClick={() => onGioco(g.id)}>
            <span className="voce-testo">
              <span className="voce-nome">{g.nome}</span>
              <span className="voce-desc">{g.funzione}, {g.durata} min{record[g.id] != null ? '' : `. ${g.base.split(' · ')[0]}`}</span>
              {record[g.id] != null && <span className="voce-dati">Record di oggi: {record[g.id]} punti</span>}
            </span>
            <Palla piccola />
          </button>
        ))}
      </div>
      <button type="button" className="apri" aria-expanded={aperto} onClick={() => setAperto(!aperto)}>A cosa servono in campo</button>
      {aperto && (
        <ul className="spiega-lista">
          <li><b>Anticipazione</b>: capire dove va la palla quando è appena partita, per muoverti prima.</li>
          <li><b>Attenzione</b>: guardare la cosa giusta e restare concentrato fino alla fine dello scambio.</li>
          <li><b>Controllo</b>: non farti ingannare dalla smorzata mascherata e fermare un movimento già partito.</li>
          <li><b>Flessibilità</b>: cambiare piano in un attimo, come quando la palla prende il nastro.</li>
          <li><b>Memoria di lavoro</b>: tenere in testa schema, punti deboli dell'avversario e punteggio.</li>
        </ul>
      )}
    </section>
  )
}

function RigaVoce({ v, onVia, onApri }) {
  return (
    <div className="voce-riga doppia">
      <button type="button" className="voce-testo" onClick={() => onApri(v)}>
        <span className="voce-nome">{v.nome}</span>
        <span className="voce-desc">{v.desc}</span>
        <span className="voce-imposta">{v.k === 'split' ? 'Come si fa' : 'Imposta'}</span>
      </button>
      <button type="button" className="voce-via" onClick={() => onVia(v)} aria-label={`Avvia ${v.nome}`}><Palla piccola /></button>
    </div>
  )
}

function Situazioni({ sit, setSit, onVia, onApri }) {
  const s = SIT[sit]
  return (
    <section className="fascia" id="tennis">
      <h2>Esercizi di tennis</h2>
      <p className="fascia-sotto">La pallina fa partire subito, il nome apre le impostazioni.</p>
      <div className="situazioni" role="tablist" aria-label="Situazione di gioco">
        {SITUAZIONI.map((x) => (
          <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={x.id === sit} aria-controls="pannello-sit" onClick={() => setSit(x.id)}>{x.nome}</button>
        ))}
      </div>
      <div role="tabpanel" id="pannello-sit" aria-labelledby={`tab-${sit}`}>
        <div className="lavagna">
          <Lavagna d={s.lavagna} />
          <div>
            <h3>{s.titolo}</h3>
            <p>{s.testo}</p>
            <p className="lavagna-legenda">{s.lavagna.palle.length > 0 && <><span><i className="tua" />la tua palla</span>{s.lavagna.palle.some((q) => q[0] === 'avv') && <span><i />la sua palla</span>}</>}{s.lavagna.corsa.length > 0 && <span><i className="corsa" />la tua corsa</span>}</p>
          </div>
        </div>
        <div className="elenco">{s.voci.map((v) => <RigaVoce key={v.id} v={v} onVia={onVia} onApri={onApri} />)}</div>
      </div>
      <h3>Tutto insieme, con il punteggio</h3>
      <div className="elenco"><RigaVoce v={PARTITA} onVia={onVia} onApri={onApri} /></div>
    </section>
  )
}

const SEZIONI = [['campo', 'Campo'], ['mix', 'Mix'], ['testa', 'Cognitivi'], ['tennis', 'Tennis'], ['metronomo', 'Metronomo']]

export default function Home({ profilo, setProfilo, record, scelti, setScelti, sit, setSit, onVia, onApri, onMix, onImpostaMix, onMemoria, onGioco, onMetronomo, onCampoVia, onCampoApri, onSplit }) {
  const [foglio, setFoglio] = useState(false)
  const [qui, setQui] = useState('campo')
  const primo = useRef(null)
  const volo = useRef(null)
  const gesto = useIntro(primo, volo)
  const [frecce, misto, verdeRossa] = VELOCI

  useEffect(() => {
    // quale sezione è a metà schermo, per la barra in basso
    const f = () => {
      const m = window.innerHeight * 0.42
      let ora = 'campo'
      for (const id of ['mix', 'testa', 'tennis']) { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < m) ora = id }
      setQui(ora)
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const vai = (id) => {
    if (id === 'metronomo') return onMetronomo()
    if (id === 'campo') return window.scrollTo({ top: 0, behavior: fermo() ? 'auto' : 'smooth' })
    return document.getElementById(id)?.scrollIntoView({ behavior: fermo() ? 'auto' : 'smooth', block: 'start' })
  }
  const via = (v) => (v.k === 'split' ? onSplit() : v.k === 'stimoli' ? onVia(v) : onCampoVia(v))
  const apri = (v) => (v.k === 'split' ? onSplit() : v.k === 'stimoli' ? onApri(v) : onCampoApri(v))

  return (
    <div className="home">
      <div className="primo" ref={primo} id="campo">
        <header className="telone">
          <div className="logo-box"><img src={`${import.meta.env.BASE_URL}logo-cts.png`} alt="Circolo Tennis Scaligero" width="62" height="62" /></div>
          <div>
            <h1>Visual Training</h1>
            <button type="button" className="profilo-tasto" onClick={() => setFoglio(true)}>
              {riassuntoProfilo(profilo)}
              <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
            </button>
          </div>
        </header>

        <div className="meta-lontana">
          <svg className="righe-lontane" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="#fff" strokeWidth="3.4">
              <path d="M3 100L17 46H83L97 100" vectorEffect="non-scaling-stroke" />
              <path d="M14.75 100L25.25 46M85.25 100L74.75 46M22 63H78M50 63V100M50 46V49.5" vectorEffect="non-scaling-stroke" strokeWidth="2.4" />
            </g>
          </svg>
          <button type="button" className="partita-via" onClick={() => onCampoVia(PARTITA)} aria-label="Avvia la partita simulata">
            <span className="partita-nome">Partita simulata</span>
            <span className="partita-desc">Lui colpisce, tu ti muovi. <span className="lungo">Con punteggio e recuperi veri.</span></span>
            <Palla />
          </button>
          <button type="button" className="legame partita-imposta" onClick={() => onCampoApri(PARTITA)}>Imposta</button>
          <Avversario gesto={gesto} />
        </div>

        <Led onClick={onMetronomo} />

        <div className="rete">
          <div className="nastro"><h2>Allenamento veloce</h2><span>3 serie da 30"</span></div>
          <div className="maglia-rete" aria-hidden="true" />
        </div>
        <div className="quadrati">
          <Riquadro voce={frecce} nome="Frecce" desc="Vai dove indica, in 8 direzioni" onVia={onVia} onModifica={onApri} />
          <Riquadro voce={misto} nome="Frecce e colori" desc="Freccia con la mano, colore con il piede" onVia={onVia} onModifica={onApri} />
        </div>
        <div className="fondocampo">
          <Riquadro largo voce={verdeRossa} nome="Freccia verde o rossa" desc="Verde segui, rossa al contrario" onVia={onVia} onModifica={onApri} />
        </div>
        <div className="corridoio" />
        <div className="palla-volo" ref={volo} aria-hidden="true"><Palla segno={false} /></div>
      </div>

      <div className="resto">
        <Installa />
        <Cesto scelti={scelti} setScelti={setScelti} onVia={onMix} onImposta={onImpostaMix} onMemoria={onMemoria} />
        <Cognitivi record={record} onGioco={onGioco} />
        <Situazioni sit={sit} setSit={setSit} onVia={via} onApri={apri} />
        <div className="piede">
          <p className="nota" style={{ textAlign: 'center' }}>Non viene salvato nulla: impostazioni e risultati si cancellano chiudendo l'app.</p>
          <footer className="firma">Preparatori CT Scaligero</footer>
        </div>
      </div>

      <nav className="barra-giu" aria-label="Sezioni">
        <div>
          {SEZIONI.map(([id, nome]) => (
            <button key={id} type="button" className={qui === id ? 'qui' : ''} aria-current={qui === id ? 'true' : undefined} onClick={() => vai(id)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{ICONE_NAV[id]}</svg>{nome}
            </button>
          ))}
        </div>
      </nav>

      {foglio && (
        <div className="velo" onClick={() => setFoglio(false)}>
          <div className="foglio" role="dialog" aria-modal="true" aria-label="Giocatore" onClick={(e) => e.stopPropagation()}>
            <h2>Chi gioca?</h2>
            <p className="nota" style={{ marginTop: 6 }}>Vale per la partita, gli esercizi sul campo e i giochi.</p>
            <SceltaProfilo profilo={profilo} setProfilo={setProfilo} />
            <button type="button" className="btn-avvia" onClick={() => setFoglio(false)}>Fatto</button>
          </div>
        </div>
      )}
    </div>
  )
}
