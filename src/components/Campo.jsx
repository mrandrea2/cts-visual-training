// Partita simulata ed esercizi sul campo: impostazioni, schermo di gioco, resoconto.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Sezione, Riga, Segmenti, Stepper, Interruttore, Cursore } from './Controlli.jsx'
import { creaScena } from '../scena/scena.js'
import { LIVELLI, COLORE_COLPO } from '../scena/scambi.js'
import { SUPERFICI, creaCamera, inquadra, disegnaCampo, disegnaRete, disegnaSegno } from '../scena/campo3d.js'
import { stimaCampo, minuti } from '../situazioni.js'

const sec = (v) => (v >= 60 ? `${Math.floor(v / 60)}' ${String(v % 60).padStart(2, '0')}"` : `${v} s`)

// Mano, livello e superficie: valgono per tutta l'app finché resta aperta
export function SceltaProfilo({ profilo, setProfilo }) {
  return (
    <>
      <Riga etichetta="Mano"><Segmenti valore={profilo.mano} onChange={(v) => setProfilo({ mano: v })} opzioni={[{ id: 'dx', nome: 'Destro' }, { id: 'sx', nome: 'Mancino' }]} /></Riga>
      <Riga etichetta="Livello" aiuto={{ scuola: 'Palle lente: circa 2 secondi tra il suo colpo e il tuo', agonisti: 'Circa 1,7 secondi tra il suo colpo e il tuo', pro: 'Ritmo del circuito: circa 1,3 secondi tra il suo colpo e il tuo' }[profilo.livello]}>
        <Segmenti valore={profilo.livello} onChange={(v) => setProfilo({ livello: v })} opzioni={Object.entries(LIVELLI).map(([id, l]) => ({ id, nome: l.nome }))} />
      </Riga>
      <Riga etichetta="Superficie" aiuto={{ terra: 'Palla più lenta e scambi più lunghi', cemento: 'Velocità media', erba: 'Palla più veloce e scambi più corti' }[profilo.superficie]}>
        <Segmenti valore={profilo.superficie} onChange={(v) => setProfilo({ superficie: v })} opzioni={Object.entries(SUPERFICI).map(([id, s]) => ({ id, nome: s.nome }))} />
      </Riga>
    </>
  )
}

function Legenda() {
  return (
    <div className="legenda-colpi">
      {[['dritto', 'Dritto'], ['rovescio', 'Rovescio'], ['smorzata', 'Smorzata'], ['pallonetto', 'Pallonetto']].map(([k, n]) => (
        <span key={k}><i style={{ background: COLORE_COLPO[k] }} />{n}</span>
      ))}
    </div>
  )
}

function Aiuti({ imp, set }) {
  return (
    <Sezione titolo="Cosa vedi" apribile aperta={false} riassunto={{ subito: 'Zona subito', rete: 'Zona alla rete', mai: 'Solo la palla' }[imp.aiuto]}>
      <Riga etichetta="Zona illuminata" aiuto={{ subito: 'Si accende appena lui colpisce: più facile', rete: 'Si accende quando la palla passa la rete', mai: 'Nessun aiuto: leggi solo la palla' }[imp.aiuto]}>
        <Segmenti valore={imp.aiuto} onChange={(v) => set({ aiuto: v })} opzioni={[{ id: 'subito', nome: 'Subito' }, { id: 'rete', nome: 'Alla rete' }, { id: 'mai', nome: 'Mai' }]} />
      </Riga>
      {imp.aiuto !== 'mai' && <Riga etichetta="Nome del colpo" aiuto="Scritto grande in alto"><Interruttore valore={imp.mostraColpo} onChange={(v) => set({ mostraColpo: v })} etichetta="Nome del colpo" /></Riga>}
      <Legenda />
    </Sezione>
  )
}

function Audio({ imp, set, partita }) {
  return (
    <Sezione titolo="Suono e schermo" apribile aperta={false} riassunto={imp.suoni ? `Volume ${Math.round(imp.volume * 100)}%` : 'Muto'}>
      <Riga etichetta="Suoni del campo" aiuto="Colpi e rimbalzi"><Interruttore valore={imp.suoni} onChange={(v) => set({ suoni: v })} etichetta="Suoni del campo" /></Riga>
      {partita && <Riga etichetta="Arbitro a voce" aiuto="Chiama il punteggio dopo ogni punto"><Interruttore valore={imp.voce} onChange={(v) => set({ voce: v })} etichetta="Arbitro a voce" /></Riga>}
      {(imp.suoni || imp.voce) && <Riga etichetta="Volume"><Cursore valore={Math.round(imp.volume * 100)} min={10} max={100} passo={10} onChange={(v) => set({ volume: v / 100 })} formato={(v) => `${v}%`} /></Riga>}
      <Riga etichetta="Conto alla rovescia iniziale">
        <Segmenti piccolo valore={imp.countdown} onChange={(v) => set({ countdown: v })} opzioni={[3, 5, 10].map((x) => ({ id: x, nome: `${x} s` }))} />
      </Riga>
      <Riga etichetta="Schermo intero"><Interruttore valore={imp.schermoIntero} onChange={(v) => set({ schermoIntero: v })} etichetta="Schermo intero" /></Riga>
    </Sezione>
  )
}

function OpzioniPartita({ imp, set }) {
  return (
    <>
      <Sezione titolo="Partita">
        <Riga etichetta="Quanti game"><Segmenti valore={imp.game} onChange={(v) => set({ game: v })} opzioni={[1, 2, 4, 6].map((n) => ({ id: n, nome: String(n) }))} /></Riga>
        <Riga etichetta="Serve per primo"><Segmenti valore={imp.primo} onChange={(v) => set({ primo: v })} opzioni={[{ id: 'tu', nome: 'Tu' }, { id: 'avv', nome: 'L\u2019avversario' }]} /></Riga>
        <Riga etichetta="Scambi" aiuto={{ partita: 'Quasi tutti corti, ogni tanto uno lungo', corti: 'Da 1 a 3 colpi tuoi', lunghi: 'Da 4 a 8 colpi tuoi' }[imp.scambi]}>
          <Segmenti valore={imp.scambi} onChange={(v) => set({ scambi: v })} opzioni={[{ id: 'partita', nome: 'Come in partita' }, { id: 'corti', nome: 'Corti' }, { id: 'lunghi', nome: 'Lunghi' }]} />
        </Riga>
        <Riga etichetta="Punto decisivo sul 40 pari" aiuto="Senza vantaggi"><Interruttore valore={imp.killer} onChange={(v) => set({ killer: v })} etichetta="Punto decisivo sul 40 pari" /></Riga>
      </Sezione>
      <Sezione titolo="Recuperi">
        <Riga etichetta="Tra un punto e l'altro" aiuto="In torneo al massimo 25 secondi"><Segmenti valore={imp.recupero} onChange={(v) => set({ recupero: v })} opzioni={[10, 15, 20, 25].map((n) => ({ id: n, nome: `${n} s` }))} /></Riga>
        {imp.game > 3 && <Riga etichetta="Al cambio campo" aiuto="In torneo 90 secondi, ma non dopo il primo game"><Segmenti valore={imp.cambio} onChange={(v) => set({ cambio: v })} opzioni={[30, 60, 90].map((n) => ({ id: n, nome: `${n} s` }))} /></Riga>}
        <Riga etichetta="Guida tra i punti" aiuto="Le quattro fasi di Jim Loehr: reagisci, respira, schema, rituale"><Interruttore valore={imp.routine} onChange={(v) => set({ routine: v })} etichetta="Guida tra i punti" /></Riga>
      </Sezione>
    </>
  )
}

function OpzioniEsercizio({ imp, set }) {
  const [a, b] = imp.palle
  return (
    <>
      <Sezione titolo="Scambi">
        <Riga etichetta="Palle a scambio, minimo"><Stepper valore={a} min={1} max={12} onChange={(v) => set({ palle: [v, Math.max(v, b)] })} /></Riga>
        <Riga etichetta="Palle a scambio, massimo" aiuto="Uguale al minimo: scambi tutti uguali"><Stepper valore={b} min={1} max={14} onChange={(v) => set({ palle: [Math.min(a, v), v] })} /></Riga>
        {imp.inizio === 'scambio' && (
          <Riga etichetta="Ritmo" aiuto={imp.ritmo === 'cesto' ? 'Come dal cesto: la palla dopo arriva subito' : 'L\u2019avversario rimanda la tua palla'}>
            <Segmenti valore={imp.ritmo} onChange={(v) => set({ ritmo: v })} opzioni={[{ id: 'partita', nome: 'Come in partita' }, { id: 'cesto', nome: 'Dal cesto' }]} />
          </Riga>
        )}
        <Riga etichetta="Scambi per serie"><Stepper valore={imp.scambi} min={1} max={20} onChange={(v) => set({ scambi: v })} /></Riga>
        {imp.giocatori === 1 && <Riga etichetta="Recupero tra gli scambi"><Stepper valore={imp.recScambio} min={0} max={60} passo={1} onChange={(v) => set({ recScambio: v })} formato={sec} /></Riga>}
      </Sezione>
      <Sezione titolo="Serie e gruppo">
        <Riga etichetta="Serie"><Stepper valore={imp.serie} min={1} max={10} onChange={(v) => set({ serie: v })} /></Riga>
        {imp.serie > 1 && <Riga etichetta="Recupero tra le serie"><Stepper valore={imp.recSerie} min={0} max={300} passo={5} onChange={(v) => set({ recSerie: v })} formato={sec} /></Riga>}
        <Riga etichetta="Giocatori a rotazione" aiuto={imp.giocatori > 1 ? 'Uno scambio a testa: il telefono chiama il numero di chi entra' : 'Un solo giocatore davanti al telefono'}>
          <Stepper valore={imp.giocatori} min={1} max={8} onChange={(v) => set({ giocatori: v })} />
        </Riga>
        {imp.giocatori > 1 && <Riga etichetta="Tempo per il cambio"><Stepper valore={imp.recCambio} min={3} max={20} onChange={(v) => set({ recCambio: v })} formato={sec} /></Riga>}
      </Sezione>
    </>
  )
}

export function CampoImpostazioni({ voce, imp, set, profilo, setProfilo, onIndietro, onAvvia }) {
  const partita = imp.tipo === 'partita'
  const stima = useMemo(() => stimaCampo(imp, profilo), [imp, profilo])
  return (
    <div className="pagina">
      <header className="barra">
        <button type="button" className="indietro" onClick={onIndietro} aria-label="Indietro">‹</button>
        <h1 className="barra-titolo">{voce.nome}</h1>
      </header>
      <div className="spiega">
        <p>{voce.desc}</p>
        {!partita && <p className="tenue">Telefono davanti a te, a 3-5 metri. Fai il gesto del colpo quando la palla arriva nel cerchio, poi recupera la posizione.</p>}
      </div>
      <p className="proposta">Qui sotto c'è la mia proposta: puoi avviare subito oppure cambiare quello che vuoi.</p>
      <Sezione titolo="Giocatore"><SceltaProfilo profilo={profilo} setProfilo={setProfilo} /></Sezione>
      {partita ? <OpzioniPartita imp={imp} set={set} /> : <OpzioniEsercizio imp={imp} set={set} />}
      <Aiuti imp={imp} set={set} />
      <Audio imp={imp} set={set} partita={partita} />
      <footer className="firma">Preparatori CT Scaligero</footer>
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="stima">Circa {minuti(stima.secondi)}<br />e {stima.colpi} colpi</div>
        <button type="button" className="btn-avvia" onClick={onAvvia}>{partita ? 'Gioca' : 'Avvia'}</button>
      </div>
    </div>
  )
}

// ---------- Schermo di gioco ----------
export function Scena({ motore, superficie }) {
  const rif = useRef(null)
  useEffect(() => {
    const c = rif.current
    if (!c || !motore) return undefined
    const scena = creaScena(c)
    const misura = () => {
      const r = c.parentElement.getBoundingClientRect()
      const verticale = r.height > r.width
      // in alto resta libero lo spazio per tabellone e nome del colpo
      scena.ridimensiona(Math.round(r.width), Math.round(r.height), superficie, Math.round(verticale ? Math.max(148, Math.min(214, r.height * 0.235)) : Math.max(64, r.height * 0.12)))
    }
    misura()
    const oss = new ResizeObserver(misura)
    oss.observe(c.parentElement)
    document.fonts?.load('800 40px "Barlow Condensed"').catch(() => {})
    motore.aggancia((mondo, t) => scena.disegna(mondo, t))
    return () => { oss.disconnect(); motore.aggancia(null) }
  }, [motore, superficie])
  return <canvas ref={rif} aria-hidden="true" />
}

const IcoDaCapo = () => <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" /></svg>
const IcoPausa = () => <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
const IcoPlay = () => <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M7 5v14l12-7z" /></svg>
const IcoStop = () => <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6 6h12v12H6z" /></svg>

function Tabellone({ st }) {
  const riga = (k, nome) => (
    <>
      <i className={st.serve === k ? 'serve' : ''} />
      <span className="chi">{nome}</span>
      <span>{st.game[k]}</span>
      <span className="pt">{st.punti[k]}</span>
    </>
  )
  return <div className="tabellone">{riga('tu', 'Tu')}{riga('avv', 'Lui')}</div>
}

const dove = (st) => `${st.inizioP === 'servi' ? 'Servi' : 'Rispondi'} da ${st.lato === 'dx' ? 'destra' : 'sinistra'}`

export function CampoEsecuzione({ motore, stato: st, conf, onPausa, onRiprendi, onRiavvia, onStop }) {
  const partita = conf.tipo === 'partita'
  const fase = st?.fase || 'pronto'
  const attesa = fase === 'riposo' || fase === 'recupero'
  return (
    <div className="campo-run">
      <Scena motore={motore} superficie={conf.superficie} />
      {partita && st?.punti && fase !== 'conto' && <Tabellone st={st} />}
      {partita && st?.momento && fase === 'punto' && <div className="momento">{st.momento}</div>}
      {!partita && st?.serie && (
        <div className="esercizio-stato">
          Serie <b>{st.serie}</b> di {conf.serie}<br />Scambio <b>{Math.min(st.scambio, st.totScambi)}</b> di {st.totScambi}
        </div>
      )}
      <div className="comandi">
        <button type="button" onClick={onRiavvia} aria-label="Ricomincia da capo"><IcoDaCapo /></button>
        <button type="button" onClick={st?.inPausa ? onRiprendi : onPausa} aria-label={st?.inPausa ? 'Riprendi' : 'Pausa'}>{st?.inPausa ? <IcoPlay /> : <IcoPausa />}</button>
        <button type="button" onClick={onStop} aria-label="Termina"><IcoStop /></button>
      </div>

      {fase === 'conto' && (
        <>
          <div className="campo-conto"><div className="conto" key={st.valore}>{st.valore}</div></div>
          <div className="annuncio">{partita ? dove(st) : 'Mettiti nel cerchio'}<small>Split step sul suo colpo, poi vai sulla palla</small></div>
          <button type="button" className="parti-subito" onClick={() => motore.salta()}>Tocca per partire subito</button>
        </>
      )}

      {fase === 'esito' && (
        <div className={`esito-punto ${st.chi === 'tu' ? 'tu' : ''}`} key={st.chi + st.fineGame}>
          {st.fineGame ? 'Game' : 'Punto'} {st.chi === 'tu' ? 'tuo' : 'suo'}
          {st.cambio && <small>Cambio campo</small>}
        </div>
      )}

      {fase === 'riposo' && partita && <div className="annuncio">{dove(st)}{st.momento && <small>{st.momento}</small>}</div>}
      {fase === 'riposo' && st.passo?.respiro && <div className="respiro" aria-hidden="true" />}

      {!partita && attesa && st.giocatore && (
        <div className="tocca-a"><span>{fase === 'recupero' ? 'Dopo il recupero tocca al' : 'Tocca al'}</span><b>{st.giocatore}</b></div>
      )}
      {!partita && fase === 'punto' && st.giocatore && <div className="momento" style={{ background: '#070B08' }}>Giocatore {st.giocatore}</div>}

      {attesa && (
        <div className="attesa">
          {st.passo && <div className="attesa-passi" aria-hidden="true">{Array.from({ length: st.passo.tot }, (_, i) => <i key={i} className={i <= st.passo.i ? 'fatto' : ''} />)}</div>}
          <div className="attesa-titolo">{st.passo ? st.passo.titolo : fase === 'recupero' ? `Recupero, poi serie ${st.serie}` : partita ? (st.seduti ? 'Cambio campo' : 'Prossimo punto') : 'Torna in posizione'}</div>
          <div className="attesa-sec">{st.valore}</div>
          <div className="attesa-testo">{st.passo ? st.passo.testo : partita ? 'Vai in posizione' : fase === 'recupero' ? 'Cammina e respira' : `Scambio ${st.scambio} di ${st.totScambi}`}</div>
          <div className="attesa-tasti">
            {partita && <button type="button" onClick={() => motore.correggi()}>{st.chi === 'tu' ? 'Il punto era suo' : 'Il punto era mio'}</button>}
            <button type="button" onClick={() => motore.salta()}>Gioca subito</button>
          </div>
        </div>
      )}

      {st?.inPausa && (
        <div className="pausa">
          <div className="pausa-titolo">In pausa</div>
          <button type="button" className="btn-avvia" onClick={onRiprendi}>Riprendi</button>
          <button type="button" className="btn-secondario" onClick={onRiavvia}>Ricomincia da capo</button>
          <button type="button" className="btn-testo" onClick={onStop}>Termina</button>
        </div>
      )}
    </div>
  )
}

// ---------- Resoconto ----------
function MappaRimbalzi({ segni, superficie }) {
  const rif = useRef(null)
  useEffect(() => {
    const c = rif.current
    if (!c) return
    const W = c.parentElement.clientWidth, H = Math.round(W * 0.92)
    const d = Math.min(2, window.devicePixelRatio || 1)
    c.width = W * d; c.height = H * d; c.style.height = `${H}px`
    const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0)
    // la tua metà campo vista dall'alto, dalla rete alla riga di fondo
    const cam = inquadra(creaCamera([0, 26, -14], [0, 0, -5.9]), [[-6.2, 0, -13.4], [6.2, 0, -13.4], [-6.2, 0, 0], [6.2, 0, 0], [0, 1.3, 0]], { x0: 4, y0: 10, x1: W - 4, y1: H - 6 })
    disegnaCampo(x, cam, W, H, superficie, { scritta: false })
    for (const s of segni) { disegnaSegno(x, cam, s[0], s[1], superficie); const q = cam.p(s[0], 0, s[1]); x.beginPath(); x.arc(q.x, q.y, 5.5, 0, 7); x.fillStyle = '#EEE300'; x.fill(); x.strokeStyle = 'rgba(6,40,26,.8)'; x.lineWidth = 1.5; x.stroke() }
    disegnaRete(x, cam)
  }, [segni, superficie])
  return <div className="mappa"><canvas ref={rif} role="img" aria-label={`Dove sono rimbalzate le ${segni.length} palle`} /></div>
}

const NOMI_CONTO = [
  ['dritto', 'Dritti', COLORE_COLPO.dritto], ['rovescio', 'Rovesci', COLORE_COLPO.rovescio], ['volee', 'Volée', '#FFFFFF'],
  ['smorzata', 'Smorzate rincorse', COLORE_COLPO.smorzata], ['pallonetto', 'Pallonetti rincorsi', COLORE_COLPO.pallonetto], ['smash', 'Smash', '#FF8A00'],
]
export function contaColpi(punti) {
  const c = {}
  for (const p of punti) for (const k of p.colpi) {
    const t = k.colpo === 'smash' ? 'smash' : k.tipo === 'volee' || k.tipo === 'riflesso' ? 'volee' : k.tipo === 'smorzata' || k.tipo === 'pallonetto' ? k.tipo : k.colpo
    c[t] = (c[t] || 0) + 1
  }
  return c
}

export function CampoFine({ ris, titolo, onRipeti, onModifica, onHome }) {
  const { conf, punti, segni, gioco, riposo, completato, durataMs } = ris
  const partita = conf.tipo === 'partita'
  const colpi = punti.reduce((a, p) => a + p.colpi.length, 0)
  const lungo = Math.max(0, ...punti.map((p) => p.colpi.length))
  const metri = Math.round(punti.reduce((a, p) => a + p.metri, 0) / 10) * 10
  const conto = contaColpi(punti)
  const max = Math.max(1, ...Object.values(conto))
  const s = Math.round(durataMs / 1000)
  const quota = gioco + riposo > 0 ? Math.round((gioco / (gioco + riposo)) * 100) : 0
  const uno = gioco > 0 ? riposo / gioco : 0
  return (
    <div className="pagina">
      <div className="barra-sopra">{completato ? (partita ? 'Partita finita' : 'Allenamento completato') : 'Interrotto prima della fine'}</div>
      <h1 className="barra-titolo">{titolo}</h1>
      {partita && ris.game && completato && <div className="risultato-grande">{ris.game.tu}-{ris.game.avv}</div>}
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRipeti}>{partita ? 'Gioca ancora' : 'Ripeti'}</button>
      </div>
      <div className="numeri">
        <div className="numero"><span>{colpi}</span><small>colpi</small></div>
        <div className="numero"><span>{punti.length}</span><small>{partita ? 'punti giocati' : 'scambi'}</small></div>
        <div className="numero"><span>{lungo}</span><small>colpi nello scambio più lungo</small></div>
        <div className="numero"><span>{metri}</span><small>metri circa, se hai seguito il campo</small></div>
      </div>
      {colpi > 0 && (
        <section className="sezione">
          <h2>I tuoi colpi</h2>
          <div className="barre">
            {NOMI_CONTO.filter(([k]) => conto[k]).map(([k, n, c]) => (
              <div key={k} className="barra-dato"><span>{n}</span><b>{conto[k]}</b><i style={{ '--q': `${(conto[k] / max) * 100}%`, '--c': c }} /></div>
            ))}
          </div>
        </section>
      )}
      {segni.length > 0 && (
        <section className="sezione">
          <h2>Dove è rimbalzata la palla</h2>
          <MappaRimbalzi segni={segni} superficie={conf.superficie} />
        </section>
      )}
      <section className="sezione">
        <h2>Lavoro e recupero</h2>
        <div className="tabella">
          <div className="tab-riga"><span>Durata totale</span><span className="esito">{sec(s)}</span></div>
          <div className="tab-riga"><span>Palla in gioco</span><span className="esito">{sec(Math.round(gioco / 1000))}{riposo > 0 ? `, ${quota}% del tempo` : ''}</span></div>
          {riposo > 0 && uno > 0 && <div className="tab-riga"><span>Per ogni secondo di gioco</span><span className="esito">{uno.toFixed(1).replace('.', ',')} s di recupero</span></div>}
          {colpi > 0 && <div className="tab-riga"><span>Media colpi a {partita ? 'punto' : 'scambio'}</span><span className="esito">{(colpi / punti.length).toFixed(1).replace('.', ',')}</span></div>}
        </div>
        {partita && riposo > 0 && <p className="nota" style={{ marginTop: 10 }}>Nelle partite vere la palla è in gioco circa un quinto del tempo.</p>}
      </section>
      <div className="azioni-fine">
        <button type="button" className="btn-secondario" onClick={onModifica}>Modifica impostazioni</button>
        <button type="button" className="btn-testo" onClick={onHome}>Home</button>
      </div>
      <p className="nota centro">I risultati non vengono salvati: tornando alla home si cancellano.</p>
    </div>
  )
}
