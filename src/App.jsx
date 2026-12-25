import { useEffect, useRef, useState } from 'react'
import { DEFAULT, MOD, TENNIS, problema, MET_DEFAULT, METRONOMO, GRUPPI_METRO } from './data.js'
import { GIO } from './giochi.js'
import { GIOT } from './giochiTennis.js'
import { PROFILO, VOCI_CAMPO } from './situazioni.js'
import { creaMotore } from './motore.js'
import { creaMetronomo } from './metronomo.js'
import { creaPartita } from './partita.js'
import { sbloccaAudio, impostaVolume, zittisci, fermaSottofondo } from './audio.js'
import Home from './components/Home.jsx'
import Impostazioni from './components/Impostazioni.jsx'
import Esecuzione from './components/Esecuzione.jsx'
import Risultati from './components/Risultati.jsx'
import Gioco from './components/Gioco.jsx'
import GiocoTennis from './components/GiocoTennis.jsx'
import SplitStep from './components/SplitStep.jsx'
import { CampoImpostazioni, CampoEsecuzione, CampoFine } from './components/Campo.jsx'
import { MetronomoImpostazioni, MetronomoEsecuzione, MetronomoFine } from './components/Metronomo.jsx'
import { Palla } from './components/Pezzi.jsx'

// Tutto resta solo in memoria: niente localStorage, niente server.

const Firma = () => <footer className="firma">Preparatori CT Scaligero</footer>

// Sezione a parte del metronomo: manuale ed esercizi pronti
function PaginaMetronomo({ onIndietro, onVia, onApri, onManuale }) {
  return (
    <div className="pagina pagina-metro">
      <header className="barra">
        <button type="button" className="indietro" onClick={onIndietro} aria-label="Indietro">‹</button>
        <h1 className="barra-titolo">Metronomo</h1>
      </header>
      <button type="button" className="led" onClick={onManuale}>
        <span>
          <span className="led-nome">Imposta il tuo ritmo</span>
          <span className="led-desc">Da 30 a 240 battiti al minuto, un suono per ogni gesto, serie a tempo o libera. Il ritmo cambia anche mentre suona.</span>
        </span>
        <span className="led-luci" aria-hidden="true"><i /><i /><i /><i /></span>
      </button>
      {GRUPPI_METRO.map((g) => (
        <section key={g.id} className="gruppo">
          <h3>{g.nome}</h3>
          <div className="elenco">
            {METRONOMO.filter((p) => p.gruppo === g.id).map((p) => (
              <div key={p.id} className="voce-riga doppia">
                <button type="button" className="voce-testo" onClick={() => onApri(p)}>
                  <span className="voce-nome">{p.nome.replace(/^Scaletta: (.)/, (_, c) => c.toUpperCase())}</span>
                  <span className="voce-desc">{p.desc}</span>
                  <span className="voce-dati">{`${p.imp.bpm} BPM, ${p.imp.serie} serie da ${p.imp.durataSerie}", pausa ${p.imp.recupero}"`}</span>
                  <span className="voce-imposta">Modifica ritmo e tempi</span>
                </button>
                <button type="button" className="voce-via" onClick={() => onVia(p)} aria-label={`Avvia ${p.nome}`}><Palla piccola /></button>
              </div>
            ))}
          </div>
        </section>
      ))}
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

// Proposta di partenza per ogni tipo di stimolo e per il mix
function impModo(id, mix) {
  const extra = id === 'audio' ? { suono: 'voce', direzioni: ['sx', 'dx', 'su', 'giu'], intMax: 2.5 } : {}
  if (id === 'gonogo') extra.azioni = { verde: 'VAI', rosso: 'FERMA' }
  if (id === 'memoria') Object.assign(extra, { zone: [1, 2, 3, 4, 5, 6], esecuzione: 6, memoriaLung: 3 })
  if (id === 'misto') Object.assign(extra, { mix, direzioni: ['sx', 'dx', 'su-sx', 'su-dx'], zone: [1, 3, 4, 6] })
  return { ...DEFAULT, modo: id, durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2, serie: 3, recupero: 30, ...extra }
}

// cambiando gli stimoli la regola ricordata all'avvio non vale più; cambiando solo tempi e suoni sì
const SOLO_TEMPI = ['durataSerie', 'durata', 'intMin', 'intMax', 'serie', 'recupero', 'countdown', 'suono', 'volume', 'preavviso', 'fischio', 'conteggio', 'vibrazione', 'hud', 'schermoIntero', 'sfondo', 'noRipetizioni']

const CORSE = ['run', 'mrun', 'crun']
const PADRE = { msetup: 'metro', mfine: 'metro' }
const padre = (s) => PADRE[s] || 'home'

export default function App() {
  const [schermata, setSchermata] = useState('home')
  const [voce, setVoce] = useState({ nome: '' })
  const [record, setRecord] = useState({}) // solo in memoria
  const [profilo, setProfiloTutto] = useState(PROFILO)
  const setProfilo = (p) => setProfiloTutto((x) => ({ ...x, ...p }))
  // stimoli
  const [imp, setImp] = useState(DEFAULT)
  const [stato, setStato] = useState(null)
  const [ris, setRis] = useState(null)
  // metronomo
  const [met, setMet] = useState(MET_DEFAULT)
  const [mstato, setMstato] = useState(null)
  const [mris, setMris] = useState(null)
  // partita ed esercizi sul campo
  const [camp, setCamp] = useState(null)
  const [cstato, setCstato] = useState(null)
  const [cris, setCris] = useState(null)
  const [campoVivo, setCampoVivo] = useState(null) // { motore, conf }
  const [gioco, setGioco] = useState(null)
  // home: scelte che restano mentre si va e si torna
  const [scelti, setScelti] = useState(['frecce', 'colori', 'zone'])
  const [sit, setSit] = useState('servizio')
  const altezza = useRef(0)

  const motore = useRef(null)
  const riavvio = useRef(false)
  const wake = useRef(null)
  const ora = useRef('home')

  useEffect(() => { document.documentElement.dataset.superficie = profilo.superficie }, [profilo.superficie])

  // Navigazione: una sola voce di cronologia oltre alla home, così «indietro» del telefono fa quello che ci si aspetta
  const vai = (s) => {
    if (ora.current === 'home' && s !== 'home') { altezza.current = window.scrollY; window.history.pushState({ s }, '') }
    ora.current = s
    setSchermata(s)
  }
  const indietro = () => { const p = padre(ora.current); if (p === 'home') window.history.back(); else vai(p) }
  useEffect(() => {
    const onPop = () => {
      const s = ora.current
      if (s === 'home') return
      if (CORSE.includes(s)) { window.history.pushState({ s }, ''); motore.current?.ferma(); return }
      const p = padre(s)
      if (p !== 'home') window.history.pushState({ s: p }, '')
      ora.current = p
      setSchermata(p)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  // tornando alla home si ritrova il punto da cui si era partiti
  useEffect(() => { window.scrollTo(0, schermata === 'home' ? altezza.current : 0) }, [schermata])

  async function bloccaSchermo() {
    try { if ('wakeLock' in navigator) wake.current = await navigator.wakeLock.request('screen') } catch (e) { /* niente */ }
  }
  useEffect(() => {
    const vis = () => { if (document.visibilityState === 'visible' && CORSE.includes(ora.current)) bloccaSchermo() }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [])

  // Avvio comune a stimoli, metronomo e campo: audio, schermo intero, schermo acceso, poi il motore
  async function esegui({ opz, corsa, fine, crea, primo, setS, setR }) {
    impostaVolume(opz.volume)
    sbloccaAudio()
    if (opz.schermoIntero && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }) } catch (e) { /* non supportato */ }
    }
    bloccaSchermo()
    let r
    do {
      riavvio.current = false
      setS(primo)
      const m = crea()
      motore.current = m
      if (corsa === 'crun') setCampoVivo({ motore: m, conf: opz })
      vai(corsa)
      r = await m.avvia()
    } while (riavvio.current)
    motore.current = null
    try { await wake.current?.release() } catch (e) { /* niente */ }
    wake.current = null
    if (document.fullscreenElement) { try { await document.exitFullscreen() } catch (e) { /* niente */ } }
    zittisci()
    fermaSottofondo()
    setR(r)
    vai(fine)
    setCampoVivo(null)
  }
  const ricomincia = () => { riavvio.current = true; motore.current?.ferma() }
  const comandi = {
    onPausa: () => motore.current?.pausa(), onRiprendi: () => motore.current?.riprendi(),
    onRiavvia: ricomincia, onStop: () => motore.current?.ferma(),
  }

  // ---------- Stimoli ----------
  const daVoce = (p) => ({ ...DEFAULT, ...p.imp, azioni: { ...(p.imp.azioni || {}) } })
  const avvia = (i = imp) => {
    const f = pulisci(i)
    if (problema(f)) return
    setImp(f)
    esegui({ opz: f, corsa: 'run', fine: 'fine', primo: { fase: 'pronto', serie: 1, indice: 0 }, crea: () => creaMotore(f, setStato), setS: setStato, setR: setRis })
  }
  const apri = (p) => { setImp(daVoce(p)); setVoce({ ...p, proposta: true }); vai('setup') }
  const via = (p) => { setVoce({ ...p, proposta: true }); avvia(daVoce(p)) }
  const apriModo = (id, mix = scelti) => { setImp(impModo(id, mix)); setVoce({ nome: MOD[id].nome, proposta: true }); vai('setup') }
  // il cesto: con una pallina sola è quel tipo di stimolo, con più palline è il mix
  const modoCesto = () => (scelti.length === 1 ? scelti[0] : 'misto')
  const viaMix = () => { const id = modoCesto(); setVoce({ nome: MOD[id].nome, proposta: true }); avvia(impModo(id, scelti)) }

  // ---------- Metronomo ----------
  const avviaMetro = (m = met) => {
    setMet(m)
    esegui({ opz: m, corsa: 'mrun', fine: 'mfine', primo: { fase: 'pronto', serie: 1, bpm: m.bpm }, crea: () => creaMetronomo(m, setMstato), setS: setMstato, setR: setMris })
  }
  const apriMetro = (p) => { setMet({ ...MET_DEFAULT, ...p.imp }); setVoce({ ...p, proposta: true }); vai('msetup') }
  const viaMetro = (p) => { setVoce({ ...p, proposta: true }); avviaMetro({ ...MET_DEFAULT, ...p.imp }) }
  const apriManuale = () => {
    setMet({ ...MET_DEFAULT })
    setVoce({ nome: 'Il tuo ritmo', desc: 'Scegli i battiti al minuto, il suono di ogni battito del gruppo e le serie. Puoi anche toccare il ritmo con il dito.' })
    vai('msetup')
  }

  // ---------- Campo ----------
  const avviaCampo = (c = camp) => {
    const conf = { ...c, ...profilo }
    setCamp(c)
    esegui({ opz: conf, corsa: 'crun', fine: 'cfine', primo: { fase: 'pronto' }, crea: () => creaPartita(conf, setCstato), setS: setCstato, setR: setCris })
  }
  const apriCampo = (v) => { setCamp({ ...v.imp }); setVoce(v); vai('csetup') }
  const viaCampo = (v) => { setVoce(v); avviaCampo({ ...v.imp }) }

  const apriGioco = (id) => { setGioco(id); vai('gioco') }
  const salvaRecord = (id, v, meglio = 'alto') => setRecord((r) => ({ ...r, [id]: r[id] == null ? v : meglio === 'basso' ? Math.min(r[id], v) : Math.max(r[id], v) }))

  // Link diretti (per esempio dalle schede): ?modo=colori, ?esercizio=risposta, ?campo=partita, ?gioco=dentro, ?metronomo=1
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search)
      const [m, g, c, e] = ['modo', 'gioco', 'campo', 'esercizio'].map((k) => q.get(k))
      const mm = q.has('metronomo')
      if (m || g || c || e || mm) window.history.replaceState(null, '', window.location.pathname)
      const t = TENNIS.find((x) => x.id === e)
      if (m && MOD[m]) apriModo(m)
      else if (g && (GIO[g] || GIOT[g])) apriGioco(g)
      else if (c && VOCI_CAMPO[c]) apriCampo(VOCI_CAMPO[c])
      else if (c === 'split') vai('split')
      else if (t) apri(t)
      else if (mm) vai('metro')
    } catch (x) { /* link non valido: resta la home */ }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {schermata === 'home' && (
        <Home profilo={profilo} setProfilo={setProfilo} record={record} scelti={scelti} setScelti={setScelti} sit={sit} setSit={setSit}
          onVia={via} onApri={apri} onMix={viaMix} onImpostaMix={() => apriModo(modoCesto())} onMemoria={() => apriModo('memoria')}
          onGioco={apriGioco} onMetronomo={() => vai('metro')} onCampoVia={viaCampo} onCampoApri={apriCampo} onSplit={() => vai('split')} />
      )}

      {schermata === 'csetup' && camp && (
        <CampoImpostazioni voce={voce} imp={camp} set={(p) => setCamp((x) => ({ ...x, ...p }))} profilo={profilo} setProfilo={setProfilo} onIndietro={indietro} onAvvia={() => avviaCampo()} />
      )}
      {schermata === 'crun' && campoVivo && <CampoEsecuzione motore={campoVivo.motore} conf={campoVivo.conf} stato={cstato} {...comandi} />}
      {schermata === 'cfine' && cris && (
        <>
          <CampoFine ris={cris} titolo={voce.nome} onRipeti={() => avviaCampo()} onModifica={() => vai('csetup')} onHome={indietro} />
          <Firma />
        </>
      )}
      {schermata === 'split' && <SplitStep onEsci={indietro} />}

      {schermata === 'metro' && <PaginaMetronomo onIndietro={indietro} onVia={viaMetro} onApri={apriMetro} onManuale={apriManuale} />}
      {schermata === 'msetup' && <MetronomoImpostazioni m={met} set={(p) => setMet((x) => ({ ...x, ...p }))} voce={voce} onIndietro={indietro} onAvvia={() => avviaMetro()} />}
      {schermata === 'mrun' && mstato && <MetronomoEsecuzione stato={mstato} m={met} titolo={voce.nome} {...comandi} onCambia={(d) => motore.current?.cambia(d)} />}
      {schermata === 'mfine' && mris && (
        <>
          <MetronomoFine ris={mris} titolo={voce.nome} onRipeti={() => avviaMetro()} onModifica={() => vai('msetup')} onHome={indietro} />
          <Firma />
        </>
      )}

      {schermata === 'gioco' && GIO[gioco] && <Gioco key={gioco} gioco={GIO[gioco]} record={record[gioco]} onRecord={salvaRecord} onEsci={indietro} />}
      {schermata === 'gioco' && GIOT[gioco] && <GiocoTennis key={gioco} gioco={GIOT[gioco]} profilo={profilo} record={record[gioco]} onRecord={salvaRecord} onEsci={indietro} />}

      {schermata === 'setup' && <Impostazioni imp={imp} set={(p) => setImp((x) => ({ ...x, ...p, ...(Object.keys(p).every((k) => SOLO_TEMPI.includes(k)) ? {} : { promemoria: '' }) }))} voce={voce} onIndietro={indietro} onAvvia={() => avvia()} />}
      {schermata === 'run' && <Esecuzione stato={stato} imp={imp} {...comandi} onTocco={() => motore.current?.tocca()} />}
      {schermata === 'fine' && ris && (
        <>
          <Risultati ris={ris} titolo={voce.nome} onRipeti={() => avvia()} onModifica={() => vai('setup')} onHome={indietro} />
          <Firma />
        </>
      )}
    </>
  )
}
