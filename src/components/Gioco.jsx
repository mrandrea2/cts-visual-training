import { useEffect, useRef, useState } from 'react'
import { COLORI_STROOP, valuta, riepilogo, andamento, analisiStroop } from '../giochi.js'
import { GraficoTempi, AnalisiStroop } from './GraficoTempi.jsx'
import { Freccia } from './Stimolo.jsx'
import { sbloccaAudio, tono, bipConto } from '../audio.js'

const ANG = { sx: -90, dx: 90 }

export function VistaGioco({ vista, piccolo }) {
  if (!vista) return null
  switch (vista.tipo) {
    case 'cifra':
      return <div className="g-cifra" style={{ fontSize: piccolo ? 64 : `${34 * (vista.scala || 1)}vmin` }}>{vista.testo}</div>
    case 'maschera':
      return (
        <svg viewBox="0 0 100 100" className="g-maschera" aria-hidden="true">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="7" />
          <path d="M22 22 L78 78 M78 22 L22 78" stroke="currentColor" strokeWidth="7" />
        </svg>
      )
    case 'flanker':
      return (
        <div className="g-flanker">
          {vista.testo.split('').map((c, i) => (
            <Freccia key={i} ang={c === '<' ? -90 : 90} colore="#FFFFFF" size={piccolo ? 22 : '15vw'} />
          ))}
        </div>
      )
    case 'parola':
      return <div className="g-parola" style={{ color: vista.colore, fontSize: piccolo ? 34 : '19vw' }}>{vista.testo}</div>
    case 'freccia':
      return <Freccia ang={ANG[vista.dir]} colore={vista.colore} size={piccolo ? 64 : '52vmin'} />
    case 'lettera':
      return <div className="g-cifra" style={{ fontSize: piccolo ? 64 : '40vmin' }}>{vista.testo}</div>
    case 'sequenza':
      return <div className="g-sequenza">{vista.testo}</div>
    default:
      return null
  }
}

function Intro({ gioco, durata, setDurata, livello, setLivello, record, onInizia, onEsci }) {
  return (
    <div className="pagina">
      <header className="barra">
        <button type="button" className="indietro" onClick={onEsci} aria-label="Indietro">‹</button>
        <div>
          <div className="barra-sopra">{gioco.funzione}</div>
          <h1 className="barra-titolo">{gioco.nome}</h1>
        </div>
      </header>
      <div className="spiega">
        <p><b>In campo:</b> {gioco.campo}</p>
        <p className="tenue">Basato su: {gioco.base}</p>
      </div>

      <section className="sezione">
        <h2>Come si gioca</h2>
        <div className="sezione-corpo">
          <ol className="regole">
            {gioco.regole.map((r, i) => <li key={i}>{r}</li>)}
          </ol>
          <div className="esempi">
            {gioco.esempi.map((e, i) => (
              <div key={i} className={`esempio ${e.ok ? 'si' : 'no'}`}>
                <div className="esempio-vista"><VistaGioco vista={e.vista} piccolo /></div>
                <div className="esempio-azione">{e.ok ? '✓' : '✕'} {e.azione}</div>
              </div>
            ))}
          </div>
          <p className="nota">Punti per ogni risposta giusta, bonus se sei veloce e se fai una serie di giuste di fila (combo). Gli errori tolgono punti.</p>
        </div>
      </section>

      <section className="sezione">
        <h2>Durata</h2>
        <div className="sezione-corpo">
          <div className="segmenti">
            {gioco.durate.map((d) => (
              <button key={d} type="button" className={durata === d ? 'attivo' : ''} onClick={() => setDurata(d)}>{d} min</button>
            ))}
          </div>
          {gioco.livelli && (
            <div className="riga">
              <div className="riga-testo"><span className="riga-etichetta">Livello</span><span className="riga-aiuto">1 = uguale a quella appena prima · 2 = uguale a due lettere prima</span></div>
              <div className="riga-controllo">
                <div className="segmenti">
                  {gioco.livelli.map((l) => (
                    <button key={l} type="button" className={livello === l ? 'attivo' : ''} onClick={() => setLivello(l)}>Livello {l}</button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <p className="nota">Si fa da fermi, con il telefono in mano. Versione breve per allenamento, non è un test diagnostico.</p>
        </div>
      </section>

      {record != null && <p className="record">Record di oggi: <b>{record}</b> punti</p>}
      <footer className="firma">Preparatori CT Scaligero</footer>
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="stima">{durata} min</div>
        <button type="button" className="btn-avvia" onClick={onInizia}>Gioca</button>
      </div>
    </div>
  )
}

function Fine({ gioco, ris, record, nuovoRecord, onRigioca, onIntro, onEsci }) {
  return (
    <div className="pagina fine-gioco">
      <div className="barra-sopra centro">{gioco.funzione}</div>
      <div className="fine-punti">{ris.punti}</div>
      <div className="fine-etichetta">punti</div>
      <div className="stelle" aria-label={`${ris.stelle} stelle su 3`}>
        {[1, 2, 3].map((n) => <span key={n} className={n <= ris.stelle ? 'on' : ''}>★</span>)}
      </div>
      {nuovoRecord ? <p className="record centro">Nuovo record di oggi!</p> : record != null && record !== ris.punti && <p className="record centro">Record di oggi: <b>{record}</b></p>}
      <div className="tabella">
        {ris.voci.map((v) => (
          <div key={v.nome} className="tab-riga"><span>{v.nome}</span><span className="esito">{v.valore}</span></div>
        ))}
      </div>
      {ris.stroop && <AnalisiStroop s={ris.stroop} />}
      <GraficoTempi a={ris.andamento} totale={ris.totale} />
      <p className="nota centro">Il risultato non viene salvato: chiudendo l'app si cancella.</p>
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRigioca}>Rigioca</button>
        <button type="button" className="btn-secondario" onClick={onIntro}>Istruzioni e durata</button>
        <button type="button" className="btn-testo" onClick={onEsci}>Home</button>
      </div>
      <footer className="firma">Preparatori CT Scaligero</footer>
    </div>
  )
}

export default function Gioco({ gioco, record, onRecord, onEsci }) {
  const [fase, setFase] = useState('intro')
  const [durata, setDurata] = useState(gioco.durata)
  const [livello, setLivello] = useState(gioco.livello || 1)
  const [conto, setConto] = useState(3)
  const [vista, setVista] = useState(null)
  const [hud, setHud] = useState({ punti: 0, combo: 0, frazione: 0 })
  const [flash, setFlash] = useState(null)
  const [ris, setRis] = useState(null)
  const [nuovoRecord, setNuovoRecord] = useState(false)
  const attesa = useRef(null)
  const stop = useRef(false)
  const giro = useRef(0)
  const wake = useRef(null)

  useEffect(() => { window.scrollTo(0, 0) }, [fase])
  useEffect(() => () => { stop.current = true }, [])

  const rispondi = (val) => { if (attesa.current) attesa.current(val) }

  async function inizia() {
    sbloccaAudio()
    try { if ('wakeLock' in navigator) wake.current = await navigator.wakeLock.request('screen') } catch (e) { /* niente */ }
    stop.current = false
    const mio = ++giro.current
    setRis(null)
    setNuovoRecord(false)
    setHud({ punti: 0, combo: 0, frazione: 0 })
    setVista(null)
    setFlash(null)
    setFase('conto')
    const dorme = (ms) => new Promise((r) => setTimeout(r, ms))
    for (let n = 3; n >= 1; n--) {
      if (stop.current || mio !== giro.current) return
      setConto(n); bipConto(n === 1); await dorme(1000)
    }
    if (stop.current || mio !== giro.current) return
    setFase('gioco')

    const totale = durata * 60000
    const t0 = performance.now()
    const prove = []
    const storia = []
    let prec = null
    let punti = 0
    let combo = 0
    let nFlash = 0

    const applica = (prova, risposta) => {
      const v = valuta(gioco, prova, risposta, combo)
      combo = v.esito === 'ok' || v.esito === 'inibito' ? combo + 1 : 0
      punti += v.punti
      // t = momento del tocco (o della fine della prova) in ms dall'inizio del gioco
      prove.push({ tipo: prova.tipo, esito: v.esito, rt: risposta?.rt, t: Math.round(prova.t0 + (risposta?.rt ?? 0)), val: risposta?.val, parola: prova.parola })
      setHud({ punti, combo, frazione: Math.min(1, (performance.now() - t0) / totale) })
      if (v.esito !== 'inibito' || gioco.id === 'sart') setFlash({ n: ++nFlash, punti: v.punti, buono: v.punti > 0 })
      if (v.punti < 0) tono(170, 0.16, 'square', 0.35)
    }

    while (!stop.current && mio === giro.current && performance.now() - t0 < totale) {
      const prova = gioco.prova(prec, storia, livello)
      const inizio = performance.now()
      prova.t0 = inizio - t0
      let risposta = null
      for (const f of prova.fasi) {
        setVista(f.vista)
        const r = await new Promise((res) => {
          let preso = null
          const fine = () => { attesa.current = null; clearTimeout(to); res(preso) }
          const to = setTimeout(fine, f.ms)
          attesa.current = (val) => {
            if (risposta || preso) return
            preso = { val, rt: Math.round(performance.now() - inizio) }
            if (gioco.fisso) { risposta = preso; applica(prova, preso) } else fine()
          }
        })
        if (stop.current || mio !== giro.current) return
        if (r) { risposta = r; if (!gioco.fisso) break }
      }
      // nei giochi a tempo fisso la risposta è già stata contata al tocco
      if (!gioco.fisso) applica(prova, risposta)
      else if (!risposta) applica(prova, null)
      storia.push(prova)
      prec = prova
      if (!gioco.fisso) { setVista(null); await dorme(prova.pausa || 500) }
    }
    if (stop.current || mio !== giro.current) return
    try { await wake.current?.release() } catch (e) { /* niente */ }
    const r = { ...riepilogo(gioco, prove), punti, andamento: andamento(prove), totale, stroop: gioco.id === 'stroop' ? analisiStroop(prove) : null }
    setNuovoRecord(record != null && punti > record)
    onRecord(gioco.id, punti)
    setRis(r)
    setFase('fine')
  }

  const esciDalGioco = () => { stop.current = true; giro.current++; attesa.current = null; setFase('intro') }

  if (fase === 'intro') {
    return <Intro gioco={gioco} durata={durata} setDurata={setDurata} livello={livello} setLivello={setLivello} record={record} onInizia={inizia} onEsci={onEsci} />
  }
  if (fase === 'fine' && ris) {
    return <Fine gioco={gioco} ris={ris} record={record} nuovoRecord={nuovoRecord} onRigioca={inizia} onIntro={() => setFase('intro')} onEsci={onEsci} />
  }

  const toccoOvunque = gioco.input === 'tocco'
  return (
    <div className="gioco" onPointerDown={toccoOvunque && fase === 'gioco' ? () => rispondi('tocco') : undefined}>
      <div className="g-testa" onPointerDown={(e) => e.stopPropagation()}>
        <div className="g-punti"><span>{hud.punti}</span><small>punti</small></div>
        {hud.combo >= 3 && <div className="g-combo" key={hud.combo}>combo ×{hud.combo}</div>}
        <button type="button" className="g-esci" onClick={esciDalGioco}>Esci</button>
        {flash && <div key={flash.n} className={`g-flash ${flash.buono ? 'buono' : 'male'}`}>{flash.punti > 0 ? `+${flash.punti}` : flash.punti}</div>}
      </div>
      <div className="g-tempo"><span style={{ width: `${hud.frazione * 100}%` }} /></div>

      <div className="g-area">
        {fase === 'conto'
          ? <div className="conto">{conto}</div>
          : <VistaGioco vista={vista} />}
      </div>

      {flash && fase === 'gioco' && <div key={'b' + flash.n} className={`g-bordo ${flash.buono ? 'buono' : 'male'}`} />}

      <div className="g-tasti" onPointerDown={toccoOvunque ? undefined : (e) => e.stopPropagation()}>
        {gioco.input === 'tocco' && (
          <div className="g-tocco">{gioco.etichettaTocco}</div>
        )}
        {gioco.input === 'due' && (
          <>
            <button type="button" className="g-tasto" onPointerDown={() => rispondi('sx')} aria-label="Sinistra">◀</button>
            <button type="button" className="g-tasto" onPointerDown={() => rispondi('dx')} aria-label="Destra">▶</button>
          </>
        )}
        {gioco.input === 'colori' && (
          <div className="g-colori">
            {COLORI_STROOP.map((c) => (
              <button key={c.id} type="button" className="g-colore" style={{ background: c.hex }}
                onPointerDown={() => rispondi(c.id)} aria-label={c.nome} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
