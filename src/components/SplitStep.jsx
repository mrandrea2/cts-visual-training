import { useEffect, useRef, useState } from 'react'
import { analizzaSalto, giudizio, riassumiSplit, RIF } from '../splitstep.js'
import { Sezione, Riga, Segmenti, Interruttore } from './Controlli.jsx'
import * as audio from '../audio.js'

function Grafico({ prove }) {
  const p = prove.map((x, i) => ({ i, at: x.salto?.atterra })).filter((x) => x.at != null)
  if (!p.length) return null
  const W = 340, R = 20, H = 40 + p.length * R + 26, SX = 30
  const max = Math.max(400, ...p.map((x) => x.at)) + 20, min = Math.min(-20, ...p.map((x) => x.at - 20))
  const x = (v) => SX + ((v - min) / (max - min)) * (W - SX - 10)
  return (
    <section className="grafico-tempi">
      <h2>Quando atterri</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Istante di atterraggio di ogni split step">
        <rect x={x(RIF.atterra - RIF.scarto)} y="26" width={x(RIF.atterra + RIF.scarto) - x(RIF.atterra - RIF.scarto)} height={H - 50} fill="rgba(255,255,255,.2)" />
        <line x1={x(0)} x2={x(0)} y1="26" y2={H - 24} stroke="#fff" strokeWidth="2" />
        <text x={x(0)} y="17" textAnchor="middle" className="gt-asse">colpo</text>
        <text x={x(RIF.atterra)} y="17" textAnchor="middle" className="gt-asse">professionisti</text>
        {p.map((q, k) => {
          const y = 40 + k * R, g = giudizio(q.at)
          return (
            <g key={q.i}>
              <text x="18" y={y} textAnchor="end" dominantBaseline="central" className="gt-asse">{q.i + 1}</text>
              <line x1={x(Math.min(0, q.at))} x2={x(Math.max(0, q.at))} y1={y} y2={y} stroke="rgba(255,255,255,.3)" strokeWidth="2" />
              <circle cx={x(q.at)} cy={y} r="6.5" fill={g === 'in tempo' ? '#EEE300' : '#FF8A00'} />
            </g>
          )
        })}
        {[0, 100, 200, 300, 400].filter((v) => v < max).map((v) => <text key={v} x={x(v)} y={H - 7} textAnchor="middle" className="gt-asse">{v}</text>)}
      </svg>
      <div className="gt-legenda">
        <span><svg width="13" height="13"><circle cx="6.5" cy="6.5" r="6" fill="#EEE300" /></svg>in tempo</span>
        <span><svg width="13" height="13"><circle cx="6.5" cy="6.5" r="6" fill="#FF8A00" /></svg>presto o tardi</span>
      </div>
      <p className="gt-nota">Millisecondi dal colpo dell'avversario a quando tocchi terra. La fascia chiara è dove atterrano i giocatori di livello mondiale.</p>
    </section>
  )
}

export default function SplitStep({ onEsci, volume = 1 }) {
  const [fase, setFase] = useState('intro')
  const [n, setN] = useState(10)
  const [tasca, setTasca] = useState(10)
  const [voce, setVoce] = useState(true)
  const [st, setSt] = useState({ i: 0, conto: 0, sensore: null, ultimo: '' })
  const [prove, setProve] = useState([])
  const [tieni, setTieni] = useState(0)
  const giro = useRef(0)
  const wake = useRef(null)
  const timer = useRef(null)
  const campioni = useRef([])

  useEffect(() => { window.scrollTo(0, 0) }, [fase])
  const ascolta = (e) => {
    const a = e.accelerationIncludingGravity
    if (!a || a.x == null) return
    const t = e.timeStamp > 0 ? e.timeStamp : performance.now()
    campioni.current.push({ t, a: Math.hypot(a.x, a.y, a.z) })
    if (campioni.current.length > 900) campioni.current.splice(0, 300)
  }
  const pulisci = () => { window.removeEventListener('devicemotion', ascoltaRef.current); try { wake.current?.release() } catch (e) { /* niente */ } audio.fermaSottofondo(); audio.zittisci() }
  const ascoltaRef = useRef(ascolta)
  useEffect(() => () => { giro.current = -1; pulisci() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function inizia() {
    const mio = ++giro.current
    const vivo = () => mio === giro.current
    const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms))
    audio.impostaVolume(volume)
    audio.sbloccaAudio()
    // su iPhone il sensore si chiede con un tocco
    try { if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission() } catch (e) { /* senza permesso si va solo a ritmo */ }
    try { if ('wakeLock' in navigator) wake.current = await navigator.wakeLock.request('screen') } catch (e) { /* niente */ }
    campioni.current = []
    window.addEventListener('devicemotion', ascoltaRef.current)
    setProve([]); setSt({ i: 0, conto: tasca, sensore: null, ultimo: '' }); setFase('corsa')
    let sensore = null
    for (let s = tasca; s >= 1; s--) {
      if (!vivo()) return
      if (s === tasca - 1) sensore = campioni.current.length > 8
      setSt({ i: 0, conto: s, sensore, ultimo: '' })
      if (s <= 3) audio.bipConto(s === 1)
      await dorme(1000)
    }
    const fatte = []
    for (let i = 1; i <= n; i++) {
      if (!vivo()) return
      setSt((x) => ({ ...x, i, conto: 0, ultimo: '' }))
      await dorme(1500 + Math.random() * 1900)
      if (!vivo()) return
      // rimbalzo e poi colpo, come in uno scambio: il rimbalzo prepara, sul colpo si stacca
      const anticipo = 0.62 + (Math.random() - 0.5) * 0.14
      audio.suonoRimbalzo(0.12, 1)
      audio.suonoColpo(0.12 + anticipo, 1, false)
      const colpo = audio.istanteAudio(0.12 + anticipo)
      await dorme((0.12 + anticipo) * 1000 + 1050)
      if (!vivo()) return
      const salto = sensore ? analizzaSalto(campioni.current, colpo) : null
      fatte.push({ salto })
      const g = salto ? giudizio(salto.atterra) : ''
      setSt((x) => ({ ...x, ultimo: salto ? g : sensore ? 'non sentito' : '' }))
      if (voce && g) audio.parla(g)
    }
    await dorme(700)
    if (!vivo()) return
    audio.fischio()
    setProve(fatte)
    pulisci()
    setFase('fine')
  }
  const ferma = () => { giro.current++; pulisci(); setFase('intro') }
  // in tasca lo schermo si può toccare per sbaglio: per fermare si tiene premuto
  const premi = () => { let k = 0; clearInterval(timer.current); timer.current = setInterval(() => { k += 0.1; setTieni(k); if (k >= 1) { clearInterval(timer.current); setTieni(0); ferma() } }, 100) }
  const lascia = () => { clearInterval(timer.current); setTieni(0) }

  if (fase === 'corsa') {
    return (
      <div className="esecuzione">
        <div className="hud"><span>{st.i ? `${st.i} di ${n}` : 'Preparati'}</span></div>
        <div className="grande-centro">
          {st.conto > 0
            ? (<><div className="sotto maiuscolo">Telefono in tasca</div><div className="conto" key={st.conto}>{st.conto}</div><div className="sotto">{st.sensore === false ? 'Sensore di movimento non disponibile: si va a ritmo, senza misura' : 'Sul rumore del colpo stacca i piedi da terra'}</div></>)
            : (<><div className="vai" style={{ fontSize: '19vmin' }}>Split step</div><div className="sotto">{st.ultimo ? (st.ultimo === 'non sentito' ? 'Salto non sentito: telefono più fermo' : `L\u2019ultimo: ${st.ultimo}`) : 'Rimbalzo, colpo, stacca'}</div></>)}
        </div>
        <div style={{ position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom) + 20px)' }}>
          <button type="button" className="btn-secondario" style={{ width: '100%', background: `linear-gradient(90deg, #008037 ${tieni * 100}%, transparent ${tieni * 100}%)` }}
            onPointerDown={premi} onPointerUp={lascia} onPointerLeave={lascia} onPointerCancel={lascia} onContextMenu={(e) => e.preventDefault()}>Tieni premuto per fermare</button>
        </div>
      </div>
    )
  }

  if (fase === 'fine') {
    const r = riassumiSplit(prove)
    return (
      <div className="pagina">
        <div className="barra-sopra">Allenamento completato</div>
        <h1 className="barra-titolo">Split step</h1>
        {r.misurati > 0 ? (
          <>
            <div className="risultato-grande">{r.atterra}<span style={{ fontSize: '.42em' }}> ms</span></div>
            <p className="fine-etichetta">dal colpo a quando tocchi terra</p>
            <p className="verdetto">{r.testo}</p>
          </>
        ) : (
          <p className="verdetto">Hai fatto {r.tot} split step a ritmo. Il telefono non ha potuto misurarli: {st.sensore ? 'tienilo più fermo, nella fascia in vita o in una tasca stretta.' : 'questo browser non dà accesso al sensore di movimento.'}</p>
        )}
        <div className="azioni-fine"><button type="button" className="btn-avvia grande" onClick={inizia}>Ripeti</button></div>
        {r.misurati > 0 && (
          <>
            <Grafico prove={prove} />
            <div className="tabella" style={{ marginTop: 14 }}>
              <div className="tab-riga"><span>In tempo</span><span className="esito">{r.inTempo} su {r.misurati}</span></div>
              <div className="tab-riga"><span>Stacchi da terra</span><span className="esito">{r.stacco > 0 ? `${r.stacco} ms dopo il colpo` : `${-r.stacco} ms prima del colpo`}</span></div>
              <div className="tab-riga"><span>Tempo in aria</span><span className="esito">{r.volo} ms</span></div>
              <div className="tab-riga"><span>Regolarità</span><span className="esito">± {r.scarto} ms</span></div>
              <div className="tab-riga"><span>Salti sentiti dal telefono</span><span className="esito">{r.misurati} su {r.tot}</span></div>
            </div>
            <p className="nota" style={{ marginTop: 12 }}>Misura indicativa: il sensore e l'altoparlante del telefono possono spostarla di qualche centesimo di secondo. Confronta le tue prove tra loro, con lo stesso telefono.</p>
          </>
        )}
        <div className="azioni-fine">
          <button type="button" className="btn-secondario" onClick={() => setFase('intro')}>Istruzioni e opzioni</button>
          <button type="button" className="btn-testo" onClick={onEsci}>Home</button>
        </div>
        <footer className="firma">Preparatori CT Scaligero</footer>
      </div>
    )
  }

  return (
    <div className="pagina">
      <header className="barra">
        <button type="button" className="indietro" onClick={onEsci} aria-label="Indietro">‹</button>
        <h1 className="barra-titolo">Split step misurato</h1>
      </header>
      <div className="spiega">
        <p>Senti il rimbalzo e poi il colpo dell'avversario. Sul colpo stacchi i piedi, e il telefono in tasca misura quando tocchi di nuovo terra.</p>
        <p className="tenue">I giocatori di livello mondiale staccano sul colpo e atterrano circa 150 millesimi dopo: così hanno i piedi carichi quando capiscono dove va la palla.</p>
      </div>
      <Sezione titolo="Come si fa">
        <ol className="regole">
          <li>Alza il volume al massimo. Niente cuffie Bluetooth: ritardano il suono.</li>
          <li>Tocca Avvia e metti il telefono in una tasca stretta o nella fascia in vita, ben fermo.</li>
          <li>Gambe piegate. Senti il rimbalzo, poi il colpo: stacca, atterra largo e fai un primo passo.</li>
          <li>Alla fine senti il fischio e trovi il risultato.</li>
        </ol>
      </Sezione>
      <Sezione titolo="Opzioni">
        <Riga etichetta="Quanti split step"><Segmenti valore={n} onChange={setN} opzioni={[10, 15, 20].map((k) => ({ id: k, nome: String(k) }))} /></Riga>
        <Riga etichetta="Tempo per metterlo in tasca"><Segmenti valore={tasca} onChange={setTasca} opzioni={[5, 10, 15].map((k) => ({ id: k, nome: `${k} s` }))} /></Riga>
        <Riga etichetta="Voce dopo ogni salto" aiuto="Dice «in tempo», «presto» o «tardi»"><Interruttore valore={voce} onChange={setVoce} etichetta="Voce dopo ogni salto" /></Riga>
        <p className="nota">Basato su: tempi dello split step nei giocatori di livello mondiale, Mecheri e colleghi, 2019. Misura indicativa per allenamento, non è un test.</p>
      </Sezione>
      <footer className="firma">Preparatori CT Scaligero</footer>
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="stima">{n} split step<br />circa {Math.max(1, Math.round((tasca + n * 4.4) / 60))} min</div>
        <button type="button" className="btn-avvia" onClick={inizia}>Avvia</button>
      </div>
    </div>
  )
}
