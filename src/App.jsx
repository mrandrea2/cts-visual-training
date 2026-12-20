import { useEffect, useRef, useState } from 'react'
import { DEFAULT, MODI, GRUPPI, VELOCI, TENNIS, MOD, problema, MET_DEFAULT, METRONOMO, GRUPPI_METRO } from './data.js'
import { creaMetronomo } from './metronomo.js'
import { MetronomoImpostazioni, MetronomoEsecuzione, MetronomoFine, IconaMetronomo, riassuntoMetronomo } from './components/Metronomo.jsx'
import { GIOCHI, GIO } from './giochi.js'
import Gioco from './components/Gioco.jsx'
import { creaMotore } from './motore.js'
import { sbloccaAudio, impostaVolume, zittisci, fermaSottofondo } from './audio.js'
import Impostazioni from './components/Impostazioni.jsx'
import Esecuzione from './components/Esecuzione.jsx'
import Risultati from './components/Risultati.jsx'
import { Freccia, Forma } from './components/Stimolo.jsx'

// Tutto resta solo in memoria: niente localStorage, niente server.

function IconaModo({ id }) {
  const s = 30
  switch (id) {
    case 'misto': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><rect x="2" y="2" width="12" height="12" rx="2" fill="#E53935" /><path d="M22 2l7 7h-4v5h-6V9h-4z" fill="#EEE300" /><circle cx="8" cy="22" r="6" fill="#29B6F6" /><text x="22" y="28" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily="inherit">3</text></svg>
    )
    case 'colori': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><circle cx="10" cy="11" r="7" fill="#E53935" /><circle cx="20" cy="11" r="7" fill="#FFD200" opacity=".95" /><circle cx="15" cy="20" r="7" fill="#1E5BC6" opacity=".95" /></svg>
    )
    case 'frecce': return <Freccia ang={45} colore="#FFD200" size={s} />
    case 'zone': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><rect x="6.5" y="4" width="17" height="8.5" fill="none" /><rect x="18" y="14.5" width="5" height="12" fill="#EEE300" /><rect x="3" y="4" width="24" height="23" fill="none" stroke="#fff" strokeWidth="1.8" /><path d="M6.5 4v23M23.5 4v23M6.5 14.5h17M15 4v10.5" stroke="#fff" strokeWidth="1.3" fill="none" /><rect x="1" y="2" width="28" height="2" fill="#fff" /></svg>
    )
    case 'simboli': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><text x="2" y="23" fontSize="20" fontWeight="800" fill="#fff" fontFamily="inherit">4</text><g transform="translate(14 8) scale(.15)"><polygon points="50,6 95,90 5,90" fill="#FFD200" /></g></svg>
    )
    case 'gonogo': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><circle cx="9" cy="15" r="7" fill="#22A447" /><circle cx="21" cy="15" r="7" fill="#E53935" /></svg>
    )
    case 'stroop': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><text x="2" y="21" fontSize="17" fontWeight="900" fill="#29B6F6" fontFamily="inherit">A</text><text x="15" y="21" fontSize="17" fontWeight="900" fill="#E53935" fontFamily="inherit">a</text></svg>
    )
    case 'periferica': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><rect x="2" y="2" width="26" height="26" rx="4" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.5" /><path d="M15 11v8M11 15h8" stroke="#fff" strokeWidth="2" /><circle cx="6" cy="7" r="3" fill="#FFD200" /><circle cx="24" cy="23" r="3" fill="#E53935" /></svg>
    )
    case 'memoria': return (
      <svg viewBox="0 0 30 30" width={s} height={s}><text x="2" y="20" fontSize="12" fontWeight="800" fill="#fff" fontFamily="inherit">1</text><text x="11" y="20" fontSize="12" fontWeight="800" fill="#FFD200" fontFamily="inherit">2</text><text x="20" y="20" fontSize="12" fontWeight="800" fill="#fff" fontFamily="inherit">3</text></svg>
    )
    case 'audio': return (
      <svg viewBox="0 0 24 24" width={s} height={s}><path fill="#FFD200" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" /></svg>
    )
    default: return <Forma id="cerchio" colore="#fff" size={s} />
  }
}

function Firma() {
  return <footer className="firma">Preparatori CT Scaligero</footer>
}

const virgola = (v) => String(v).replace('.', ',')
const intervallo = (i) => (i.intMax <= 0 ? ', uno dopo l\u2019altro' : i.intMin === i.intMax ? ` + intervallo ${virgola(i.intMin)}"` : ` + intervallo ${virgola(i.intMin)}-${virgola(i.intMax)}"`)
const tempiPronti = (i) => `Serie ${i.durataSerie}" · stimolo ${virgola(i.durata)}"${intervallo(i)} · ${i.serie} serie · pausa ${i.recupero}"`

function CardMetro({ voce, onVia, onModifica }) {
  return (
    <div className="pronta">
      <button type="button" className="pronta-via" onClick={onVia}>
        <span className="preset-icona"><IconaMetronomo /></span>
        <span className="preset-testo">
          <span className="preset-nome">{voce.nome}</span>
          <span className="preset-desc">{voce.desc}</span>
          <span className="preset-tempi">{riassuntoMetronomo({ ...MET_DEFAULT, ...voce.imp })}</span>
        </span>
        <span className="play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M7 5v14l12-7z" /></svg>
        </span>
      </button>
      <button type="button" className="pronta-modifica" onClick={onModifica}>Modifica ritmo e tempi</button>
    </div>
  )
}

function CardPronta({ voce, onVia, onModifica }) {
  return (
    <div className="pronta">
      <button type="button" className="pronta-via" onClick={onVia}>
        <span className="preset-icona"><IconaModo id={voce.imp.modo} /></span>
        <span className="preset-testo">
          <span className="preset-nome">{voce.nome}</span>
          <span className="preset-desc">{voce.desc}</span>
          <span className="preset-tempi">{tempiPronti(voce.imp)}</span>
        </span>
        <span className="play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M7 5v14l12-7z" /></svg>
        </span>
      </button>
      <button type="button" className="pronta-modifica" onClick={onModifica}>Modifica tempi e opzioni</button>
    </div>
  )
}

function CardImposta({ voce, onClick }) {
  return (
    <button type="button" className="preset-card" onClick={onClick}>
      <span className="preset-icona"><IconaModo id={voce.imp.modo} /></span>
      <span className="preset-testo">
        {voce.funzione && <span className="card-tag">{voce.funzione}</span>}
        <span className="preset-nome">{voce.nome}</span>
        <span className="preset-desc">{voce.desc}</span>
        {voce.perche && <span className="preset-perche">{voce.perche}</span>}
      </span>
      <span className="imposta">Imposta ›</span>
    </button>
  )
}

function Blocco({ n, titolo, sotto, children, id, classe = '' }) {
  return (
    <section className={`blocco ${classe}`} id={id}>
      <div className="blocco-testa">
        <span className="blocco-n">{n}</span>
        <div>
          <h2>{titolo}</h2>
          {sotto && <p>{sotto}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

// Installa l'app sul telefono: su Android e Chrome usa il tasto del browser, su iPhone mostra i passaggi
let promptInstalla = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalla = e; window.dispatchEvent(new Event('cts-installabile')) })
}
function Installa() {
  const standalone = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone)
  const [pronto, setPronto] = useState(!!promptInstalla)
  const [aiuto, setAiuto] = useState(false)
  const [fatto, setFatto] = useState(false)
  useEffect(() => {
    const f = () => setPronto(true)
    const g = () => setFatto(true)
    window.addEventListener('cts-installabile', f)
    window.addEventListener('appinstalled', g)
    return () => { window.removeEventListener('cts-installabile', f); window.removeEventListener('appinstalled', g) }
  }, [])
  if (standalone || fatto) return null
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const clic = async () => {
    if (promptInstalla) {
      promptInstalla.prompt()
      try { const r = await promptInstalla.userChoice; if (r.outcome === 'accepted') setFatto(true) } catch (e) { /* niente */ }
      promptInstalla = null
      setPronto(false)
    } else setAiuto(!aiuto)
  }
  return (
    <>
      <button type="button" className="installa" onClick={clic}>
        <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path fill="currentColor" d="M17 1H7a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10v14zm-5-1 4-4h-3V8h-2v6H8z" /></svg>
        <span><b>Installa l'app</b><small>{pronto ? 'Icona sul telefono, si apre a schermo intero e funziona anche senza rete' : 'Tocca per vedere come aggiungerla alla schermata Home'}</small></span>
      </button>
      {aiuto && !pronto && (
        <div className="istruzioni">
          {ios ? (
            <ol>
              <li>Apri questa pagina con <b>Safari</b>.</li>
              <li>Tocca il tasto <b>Condividi</b> (il quadrato con la freccia in su).</li>
              <li>Scegli <b>Aggiungi alla schermata Home</b> e poi <b>Aggiungi</b>.</li>
            </ol>
          ) : (
            <ol>
              <li>Apri questa pagina con <b>Chrome</b>.</li>
              <li>Tocca il menu <b>⋮</b> in alto a destra.</li>
              <li>Scegli <b>Installa app</b> (o <b>Aggiungi a schermata Home</b>).</li>
            </ol>
          )}
          <p>L'icona Visual Tennis compare tra le app: si apre a schermo intero.</p>
        </div>
      )}
    </>
  )
}

const SALTI = [['b-pronti', 'Veloce'], ['b-mix', 'Il tuo mix'], ['b-cognitive', 'Cognitive'], ['b-tennis', 'Tennis']]

// Banner luminoso e animato che apre la sezione Metronomo
function BannerMetronomo({ onClick }) {
  return (
    <button type="button" className="banner-metro" onClick={onClick} aria-label="Apri il metronomo">
      <span className="bm-luce" aria-hidden="true" />
      <span className="bm-pendolo" aria-hidden="true">
        <svg viewBox="0 0 60 70" width="62" height="72">
          <path d="M20 4h20l14 62H6z" fill="rgba(6,40,26,.35)" stroke="#06281A" strokeWidth="3" strokeLinejoin="round" />
          <g className="bm-asta"><line x1="30" y1="56" x2="30" y2="12" stroke="#06281A" strokeWidth="4" strokeLinecap="round" /><circle cx="30" cy="22" r="6" fill="#06281A" /></g>
        </svg>
      </span>
      <span className="bm-testo">
        <span className="bm-titolo">Metronomo</span>
        <span className="bm-sotto">Scaletta, palline e racchetta a tempo · imposta il tuo ritmo</span>
        <span className="bm-battiti" aria-hidden="true"><i /><i /><i /><i /></span>
      </span>
      <span className="bm-freccia" aria-hidden="true">›</span>
    </button>
  )
}

function Home({ onVia, onApri, onModo, onGioco, record, onMetronomo }) {
  const salta = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <div className="pagina home">
      <header className="testata">
        <div className="logo-box"><img src={`${import.meta.env.BASE_URL}logo-cts.png`} alt="Circolo Tennis Scaligero" /></div>
        <div>
          <div className="sopratitolo">Tennis</div>
          <h1>Visual Training</h1>
          <p className="sottotitolo">Stimoli visivi e sonori e metronomo per reattività, ritmo e decisione</p>
        </div>
      </header>

      <BannerMetronomo onClick={onMetronomo} />

      <nav className="salti" aria-label="Vai alla sezione">
        {SALTI.map(([id, nome]) => (
          <button key={id} type="button" onClick={() => salta(id)}>{nome}</button>
        ))}
      </nav>
      <Installa />

      <Blocco n="1" id="b-pronti" titolo="Allenamento veloce" sotto="Tocca il tasto giallo e parte: 3 secondi per prepararsi.">
        <div className="preset">
          {VELOCI.map((p) => <CardPronta key={p.id} voce={p} onVia={() => onVia(p)} onModifica={() => onApri(p)} />)}
        </div>
      </Blocco>

      <Blocco n="2" id="b-mix" titolo="Crea il tuo mix" sotto="Scegli tu gli stimoli da mescolare nello stesso esercizio: frecce, colori, zone, numeri, Go/No-Go, Stroop, periferica, voce.">
        <button type="button" className="mix-grande" onClick={() => onModo('misto')}>
          <IconaModo id="misto" />
          <span className="preset-testo">
            <span className="preset-nome">Mix di stimoli</span>
            <span className="preset-desc">Tocca i tipi che vuoi, imposta ognuno e avvia: a ogni comparsa l'app ne pesca uno a caso.</span>
          </span>
          <span className="imposta">Crea ›</span>
        </button>
        <h3 className="mix-altri">Oppure un solo tipo di stimolo</h3>
        <div className="modi">
          {MODI.filter((m) => m.id !== 'misto').map((m) => (
            <button key={m.id} type="button" className="modo-card" onClick={() => onModo(m.id)}>
              <IconaModo id={m.id} />
              <span className="modo-nome">{m.nome}</span>
              <span className="modo-desc">{m.desc}</span>
            </button>
          ))}
        </div>
      </Blocco>

      <Blocco n="3" id="b-cognitive" titolo="Funzioni cognitive" sotto="Giochi da fare da fermi, col telefono in mano: 1-2 minuti, con punteggio.">
        <div className="spiega">
          <p>Non allenano le gambe ma la testa: quello che fa decidere bene e in fretta in partita.</p>
          <ul className="spiega-lista">
            <li><b>Attenzione</b>: guardare la cosa giusta al momento giusto e restare concentrati fino alla fine dello scambio.</li>
            <li><b>Controllo</b>: non farsi ingannare dalla smorzata mascherata e fermare un movimento già partito.</li>
            <li><b>Flessibilità</b>: cambiare piano in un attimo, come quando la palla prende il nastro.</li>
            <li><b>Memoria di lavoro</b>: tenere in testa lo schema di gioco, i punti deboli dell'avversario e il punteggio.</li>
          </ul>
          <p className="tenue">Ogni gioco è la versione breve di un test usato nella ricerca. Rendono di più a testa fresca.</p>
        </div>
        <div className="preset">
          {GIOCHI.map((g) => (
            <button key={g.id} type="button" className="preset-card" onClick={() => onGioco(g.id)}>
              <span className="preset-testo">
                <span className="card-tag">{g.funzione}</span>
                <span className="preset-nome">{g.nome}</span>
                <span className="preset-desc">{g.regole[g.regole.length - 1]}</span>
                <span className="preset-tempi">{g.durata} min · {g.base.split(' · ')[0]}{record[g.id] != null ? ` · record di oggi ${record[g.id]}` : ''}</span>
              </span>
              <span className="imposta">Gioca ›</span>
            </button>
          ))}
        </div>
      </Blocco>

      <Blocco n="4" id="b-tennis" titolo="Esercizi specifici di tennis" sotto="Apri, controlla la proposta di impostazioni e avvia.">
        <div className="preset">
          {TENNIS.map((p) => <CardImposta key={p.id} voce={p} onClick={() => onApri(p)} />)}
        </div>
      </Blocco>

      <BannerMetronomo onClick={onMetronomo} />

      <p className="nota centro">Non viene salvato nulla: impostazioni e risultati si cancellano chiudendo l'app.</p>
      <Firma />
    </div>
  )
}

// Sezione a parte del metronomo: esercizi pronti e metronomo manuale
function PaginaMetronomo({ onIndietro, onMetroVia, onMetroApri, onMetroManuale }) {
  return (
    <div className="pagina home pagina-metro">
      <header className="barra">
        <button type="button" className="indietro" onClick={onIndietro} aria-label="Indietro">‹</button>
        <div>
          <div className="barra-sopra">Visual Training Tennis</div>
          <h1 className="barra-titolo">Metronomo</h1>
        </div>
      </header>
      <div className="metro-testata" aria-hidden="true">
        <span className="bm-luce" />
        <div className="mt-battiti"><i /><i /><i /><i /></div>
        <p>Il ritmo lo dà il telefono: un appoggio o un colpo a ogni battito.</p>
      </div>

      <Blocco n="1" classe="metro" titolo="Metronomo manuale" sotto="Lo imposta il preparatore: BPM, suono per ogni gesto, serie, recupero e aumento a ogni serie.">
        <button type="button" className="metro-manuale" onClick={onMetroManuale}>
          <IconaMetronomo size={54} />
          <span className="preset-testo">
            <span className="preset-nome">Imposta il tuo metronomo</span>
            <span className="preset-desc">Da 30 a 240 BPM, «Tocca il ritmo», serie a tempo o libera fino a Stop. I BPM si cambiano anche mentre suona.</span>
          </span>
          <span className="imposta">Imposta ›</span>
        </button>
      </Blocco>

      <Blocco n="2" classe="metro" titolo="Esercizi pronti" sotto="Tocca il tasto giallo e parte.">
        {GRUPPI_METRO.map((g) => (
          <div key={g.id} className="gruppo">
            <h3>{g.nome}</h3>
            <div className="preset">
              {METRONOMO.filter((p) => p.gruppo === g.id).map((p) => (
                <CardMetro key={p.id} voce={p} onVia={() => onMetroVia(p)} onModifica={() => onMetroApri(p)} />
              ))}
            </div>
          </div>
        ))}
      </Blocco>
      <Firma />
    </div>
  )
}

function pulisci(imp) {
  const p = { ...imp }
  if (p.sfondo === 'chiaro') {
    const s = p.stroopColori.filter((c) => c !== 'bianco')
    if (s.length >= 3) p.stroopColori = s
  }
  if (p.modo === 'audio' && !['toni', 'voce', 'voce_beep'].includes(p.suono)) p.suono = 'voce'
  if (p.modo === 'memoria') p.risposta = 'nessuna'
  return p
}

export default function App() {
  const [schermata, setSchermata] = useState('home')
  const [imp, setImp] = useState(DEFAULT)
  const [voce, setVoce] = useState({ nome: '' })
  const [stato, setStato] = useState(null)
  const [ris, setRis] = useState(null)
  const motore = useRef(null)
  const riavvio = useRef(false)
  const wake = useRef(null)
  const [gioco, setGioco] = useState(null)
  const [record, setRecord] = useState({}) // solo in memoria
  const [met, setMet] = useState(MET_DEFAULT)
  const [mstato, setMstato] = useState(null)
  const [mris, setMris] = useState(null)
  const metro = useRef(null)
  const setM = (patch) => setMet((p) => ({ ...p, ...patch }))

  const set = (patch) => setImp((p) => ({ ...p, ...patch }))

  useEffect(() => { window.scrollTo(0, 0) }, [schermata])

  // tasto indietro del telefono
  useEffect(() => {
    const onPop = () => {
      if (schermata === 'run') { motore.current?.ferma(); return }
      if (schermata === 'mrun') { metro.current?.ferma(); return }
      if (schermata === 'msetup' || schermata === 'mfine') { setSchermata('metro'); return }
      if (schermata !== 'home') setSchermata('home')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [schermata])

  useEffect(() => { if (schermata === 'metro' || schermata === 'msetup' || schermata === 'setup') window.scrollTo(0, 0) }, [schermata])

  const daVoce = (p) => ({ ...DEFAULT, ...p.imp, azioni: { ...(p.imp.azioni || {}) } })

  const apri = (p) => {
    setImp(daVoce(p))
    setVoce({ ...p, proposta: true })
    window.history.pushState({ s: 'setup' }, '')
    setSchermata('setup')
  }
  const apriModo = (id) => {
    const extra = id === 'audio' ? { suono: 'voce', direzioni: ['sx', 'dx', 'su', 'giu'] } : {}
    if (id === 'gonogo') extra.azioni = { verde: 'VAI', rosso: 'FERMA' }
    if (id === 'memoria') extra.zone = [1, 2, 3, 4, 5, 6]
    if (id === 'misto') Object.assign(extra, { mix: ['frecce', 'colori', 'zone'], direzioni: ['sx', 'dx', 'su-sx', 'su-dx'], zone: [1, 3, 4, 6] })
    // proposta di partenza per ogni modalità
    const tempi = { durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2, serie: 3, recupero: 30 }
    if (id === 'audio') tempi.intMax = 2.5
    if (id === 'memoria') Object.assign(tempi, { esecuzione: 6, memoriaLung: 3 })
    setImp({ ...DEFAULT, modo: id, ...tempi, ...extra })
    setVoce({ nome: MOD[id].nome, proposta: true })
    window.history.pushState({ s: 'setup' }, '')
    setSchermata('setup')
  }
  const apriGioco = (id) => {
    setGioco(id)
    window.history.pushState({ s: 'gioco' }, '')
    setSchermata('gioco')
  }
  // link dall'app delle schede: ?modo=colori apre direttamente la modalità (poi si preme Avvia), ?gioco=<id> un gioco
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search)
      const m = q.get('modo'), g = q.get('gioco')
      if (m || g) window.history.replaceState(null, '', window.location.pathname)
      if (m && MOD[m]) apriModo(m)
      else if (g && GIO[g]) apriGioco(g)
    } catch (e) { /* link non valido: resta la home */ }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const salvaRecord = (id, punti) => setRecord((r) => ({ ...r, [id]: Math.max(r[id] ?? -Infinity, punti) }))

  const via = (p) => {
    const i = daVoce(p)
    setImp(i)
    setVoce(p)
    avvia(i)
  }

  async function bloccaSchermo() {
    try { if ('wakeLock' in navigator) wake.current = await navigator.wakeLock.request('screen') } catch (e) { /* niente */ }
  }
  useEffect(() => {
    const vis = () => { if (document.visibilityState === 'visible' && schermata === 'run') bloccaSchermo() }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [schermata])

  async function avvia(daUsare) {
    const finale = pulisci(daUsare || imp)
    if (problema(finale)) return
    setImp(finale)
    impostaVolume(finale.volume)
    sbloccaAudio()
    if (finale.schermoIntero && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }) } catch (e) { /* non supportato */ }
    }
    bloccaSchermo()
    window.history.pushState({ s: 'run' }, '')
    setSchermata('run')
    let r
    do {
      riavvio.current = false
      setStato({ fase: 'pronto', serie: 1, indice: 0 })
      const m = creaMotore(finale, setStato)
      motore.current = m
      r = await m.avvia()
    } while (riavvio.current)
    motore.current = null
    try { await wake.current?.release() } catch (e) { /* niente */ }
    wake.current = null
    if (document.fullscreenElement) { try { await document.exitFullscreen() } catch (e) { /* niente */ } }
    zittisci()
    fermaSottofondo()
    setRis(r)
    setSchermata('fine')
  }

  const ricomincia = () => { riavvio.current = true; motore.current?.ferma() }

  // ---------- Metronomo ----------
  const apriMetro = (p) => {
    setMet({ ...MET_DEFAULT, ...p.imp })
    setVoce({ ...p, proposta: true })
    window.history.pushState({ s: 'msetup' }, '')
    setSchermata('msetup')
  }
  const apriManuale = () => {
    setMet({ ...MET_DEFAULT })
    setVoce({ nome: 'Metronomo manuale', desc: 'Scegli i battiti al minuto, il suono di ogni battito del gruppo e le serie. Puoi anche toccare il ritmo con il dito.' })
    window.history.pushState({ s: 'msetup' }, '')
    setSchermata('msetup')
  }
  const viaMetro = (p) => {
    const m = { ...MET_DEFAULT, ...p.imp }
    setMet(m)
    setVoce(p)
    avviaMetro(m)
  }
  async function avviaMetro(daUsare) {
    const m = daUsare || met
    impostaVolume(m.volume)
    sbloccaAudio()
    if (m.schermoIntero && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }) } catch (e) { /* non supportato */ }
    }
    bloccaSchermo()
    window.history.pushState({ s: 'mrun' }, '')
    setSchermata('mrun')
    let r
    do {
      riavvio.current = false
      setMstato({ fase: 'pronto', serie: 1, bpm: m.bpm })
      const mm = creaMetronomo(m, setMstato)
      metro.current = mm
      r = await mm.avvia()
    } while (riavvio.current)
    metro.current = null
    try { await wake.current?.release() } catch (e) { /* niente */ }
    wake.current = null
    if (document.fullscreenElement) { try { await document.exitFullscreen() } catch (e) { /* niente */ } }
    zittisci()
    fermaSottofondo()
    setMris(r)
    setSchermata('mfine')
  }
  const ricominciaMetro = () => { riavvio.current = true; metro.current?.ferma() }

  return (
    <>
      {schermata === 'home' && (
        <Home onVia={via} onApri={apri} onModo={apriModo} onGioco={apriGioco} record={record}
          onMetronomo={() => { window.history.pushState({ s: 'metro' }, ''); setSchermata('metro') }} />
      )}
      {schermata === 'metro' && (
        <PaginaMetronomo onIndietro={() => window.history.back()} onMetroVia={viaMetro} onMetroApri={apriMetro} onMetroManuale={apriManuale} />
      )}
      {schermata === 'msetup' && (
        <MetronomoImpostazioni m={met} set={setM} voce={voce} onIndietro={() => window.history.back()} onAvvia={() => avviaMetro()} />
      )}
      {schermata === 'mrun' && mstato && (
        <MetronomoEsecuzione stato={mstato} m={met} titolo={voce.nome}
          onPausa={() => metro.current?.pausa()}
          onRiprendi={() => metro.current?.riprendi()}
          onRiavvia={ricominciaMetro}
          onStop={() => metro.current?.ferma()}
          onCambia={(d) => metro.current?.cambia(d)} />
      )}
      {schermata === 'mfine' && mris && (
        <>
          <MetronomoFine ris={mris} titolo={voce.nome}
            onRipeti={() => avviaMetro()}
            onModifica={() => { setMris(null); window.history.pushState({ s: 'msetup' }, ''); setSchermata('msetup') }}
            onHome={() => { setMris(null); setSchermata('metro') }} />
          <Firma />
        </>
      )}
      {schermata === 'gioco' && gioco && (
        <Gioco key={gioco} gioco={GIO[gioco]} record={record[gioco]} onRecord={salvaRecord} onEsci={() => setSchermata('home')} />
      )}
      {schermata === 'setup' && (
        <Impostazioni imp={imp} set={set} voce={voce} onIndietro={() => window.history.back()} onAvvia={() => avvia()} />
      )}
      {schermata === 'run' && (
        <Esecuzione stato={stato} imp={imp}
          onTocco={() => motore.current?.tocca()}
          onPausa={() => motore.current?.pausa()}
          onRiprendi={() => motore.current?.riprendi()}
          onRiavvia={ricomincia}
          onStop={() => motore.current?.ferma()} />
      )}
      {schermata === 'fine' && ris && (
        <>
          <Risultati ris={ris} titolo={voce.nome}
            onRipeti={() => avvia()}
            onModifica={() => { setRis(null); setSchermata('setup') }}
            onHome={() => { setRis(null); setSchermata('home') }} />
          <Firma />
        </>
      )}
    </>
  )
}
