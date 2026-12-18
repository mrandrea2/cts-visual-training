import { useRef, useState } from 'react'
import { stimaMetronomo, LIVELLI_METRO, patternBase } from '../data.js'
import { Sezione, Riga, Segmenti, Stepper, Interruttore, Cursore } from './Controlli.jsx'

const virgola = (v) => String(v).replace('.', ',')
const durataTesto = (s) => {
  const m = Math.floor(s / 60)
  return m > 0 ? `${m}' ${String(s % 60).padStart(2, '0')}"` : `${s}"`
}
const passo = (bpm) => `un battito ogni ${virgola((60 / bpm).toFixed(2))} s`

export function IconaMetronomo({ size = 30, colore = '#EEE300' }) {
  return (
    <svg viewBox="0 0 30 30" width={size} height={size} aria-hidden="true">
      <path d="M11 3h8l6 24H5z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <line x1="7" y1="21" x2="23" y2="21" stroke="#fff" strokeWidth="1.5" />
      <line x1="15" y1="21" x2="22" y2="7" stroke={colore} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="19.6" cy="11.8" r="2.4" fill={colore} />
    </svg>
  )
}

const NOME_LIV = Object.fromEntries(LIVELLI_METRO.map((l) => [l.id, l.nome]))

// Cambia quanti battiti ci sono nel gruppo, tenendo quelli già scelti
function ridimensiona(pattern, n) {
  if (n === 1) return [{ s: 'alto', p: '' }]
  const base = patternBase(n)
  return base.map((b, i) => (pattern[i] && !(pattern.length === 1 && i === 0) ? pattern[i] : b))
}

function Battiti({ m, set }) {
  const cambia = (i, patch) => set({ pattern: m.pattern.map((b, k) => (k === i ? { ...b, ...patch } : b)) })
  const parole = m.pattern.some((b) => b.p)
  return (
    <>
      <Riga etichetta="Battiti nel gruppo" aiuto={m.gruppo === 1 ? 'Tutti i battiti uguali' : 'Ogni battito del gruppo può avere un suono diverso'}>
        <Stepper valore={m.gruppo} min={1} max={8} onChange={(v) => set({ gruppo: v, pattern: ridimensiona(m.pattern, v) })} />
      </Riga>
      {m.gruppo > 1 && (
        <div className="battiti">
          {m.pattern.map((b, i) => (
            <div key={i} className="battito-riga">
              <div className="battito-testa">
                <span className={`pallino-metro ${b.s}`}>{i + 1}</span>
                <input type="text" maxLength={14} value={b.p} placeholder="Gesto (es. Split, Colpo)"
                  onChange={(e) => cambia(i, { p: e.target.value })} aria-label={`Gesto del battito ${i + 1}`} />
              </div>
              <Segmenti piccolo valore={b.s} onChange={(v) => cambia(i, { s: v })} opzioni={LIVELLI_METRO} />
            </div>
          ))}
        </div>
      )}
      {(m.gruppo > 1 || parole) && (
        <Riga etichetta="Dì il gesto a voce" aiuto={parole ? 'La voce del telefono dice la parola scritta sul battito (sotto i 100 BPM va meglio)' : 'Scrivi una parola sui battiti per usarla'}>
          <Interruttore valore={m.voce} onChange={(v) => set({ voce: v })} etichetta="Dì il gesto a voce" />
        </Riga>
      )}
    </>
  )
}

export function riassuntoMetronomo(m) {
  const serie = m.durataSerie ? `${m.serie} × ${m.durataSerie}" · pausa ${m.recupero}"` : 'serie libera'
  const piu = m.aumento && m.durataSerie && m.serie > 1 ? ` · +${m.aumento} BPM a serie` : ''
  const suoni = m.gruppo > 1 ? ` · ${m.pattern.map((b) => NOME_LIV[b.s].toLowerCase()).join('-')}` : ''
  return `${m.bpm} BPM${suoni} · ${serie}${piu}`
}

// Tocca il ritmo: calcola i BPM dagli ultimi tocchi
function TapTempo({ onBpm }) {
  const tocchi = useRef([])
  const [ultimo, setUltimo] = useState(null)
  const tocca = () => {
    const ora = performance.now()
    const t = tocchi.current.filter((x) => ora - x < 2500)
    t.push(ora)
    tocchi.current = t.slice(-6)
    if (tocchi.current.length >= 3) {
      const arr = tocchi.current
      const medio = (arr[arr.length - 1] - arr[0]) / (arr.length - 1)
      const b = Math.max(30, Math.min(240, Math.round(60000 / medio)))
      setUltimo(b)
      onBpm(b)
    }
  }
  return (
    <button type="button" className="tap" onClick={tocca}>
      Tocca il ritmo{ultimo ? ` · ${ultimo} BPM` : ''}
      <small>Tocca almeno 3 volte a tempo</small>
    </button>
  )
}

export function MetronomoImpostazioni({ m, set, voce, onIndietro, onAvvia }) {
  const tot = stimaMetronomo(m)
  const libero = !m.durataSerie
  return (
    <div className="pagina">
      <header className="barra">
        <button type="button" className="indietro" onClick={onIndietro} aria-label="Indietro">‹</button>
        <div>
          <div className="barra-sopra">Metronomo</div>
          <h1 className="barra-titolo">{voce.nome}</h1>
        </div>
      </header>
      {voce.desc && <div className="spiega"><p>{voce.desc}</p></div>}
      {voce.proposta && (
        <p className="proposta">Qui sotto c'è la mia proposta: puoi avviare subito oppure cambiare quello che vuoi.</p>
      )}

      <Sezione titolo="Ritmo">
        <div className="bpm-grande">
          <button type="button" onClick={() => set({ bpm: Math.max(30, m.bpm - 5) })} aria-label="Meno 5 BPM">−5</button>
          <div><span>{m.bpm}</span><small>BPM</small></div>
          <button type="button" onClick={() => set({ bpm: Math.min(240, m.bpm + 5) })} aria-label="Più 5 BPM">+5</button>
        </div>
        <Riga etichetta="Regola fine" aiuto={passo(m.bpm)}>
          <Stepper valore={m.bpm} min={30} max={240} passo={1} onChange={(v) => set({ bpm: v })} formato={(v) => `${v} BPM`} />
        </Riga>
        <TapTempo onBpm={(b) => set({ bpm: b })} />
      </Sezione>

      <Sezione titolo="Suoni e gesti" nota="ALTO = il suono scelto in «Suono e schermo» (click, beep o legno), DIVERSO = battito di mani, MUTO = nessun suono ma il numero si vede.">
        <Battiti m={m} set={set} />
      </Sezione>

      <Sezione titolo="Tempi">
        <Riga etichetta="Serie">
          <Segmenti valore={libero ? 'libera' : 'tempo'} onChange={(v) => set({ durataSerie: v === 'libera' ? 0 : 30 })}
            opzioni={[{ id: 'tempo', nome: 'A tempo' }, { id: 'libera', nome: 'Libera, fino a Stop' }]} />
        </Riga>
        {!libero && (
          <>
            <Riga etichetta="Durata della serie">
              <Stepper valore={m.durataSerie} min={5} max={300} passo={5} onChange={(v) => set({ durataSerie: v })} formato={(v) => `${v} s`} />
            </Riga>
            <p className="nota">Circa {Math.floor((m.durataSerie * m.bpm) / 60)} battiti nella prima serie.</p>
            <Riga etichetta="Numero di serie"><Stepper valore={m.serie} min={1} max={12} onChange={(v) => set({ serie: v })} /></Riga>
            {m.serie > 1 && (
              <>
                <Riga etichetta="Recupero tra le serie">
                  <Stepper valore={m.recupero} min={0} max={300} passo={5} onChange={(v) => set({ recupero: v })} formato={(v) => (v >= 60 ? durataTesto(v) : `${v} s`)} />
                </Riga>
                <Riga etichetta="Aumento a ogni serie" aiuto={m.aumento ? `Ultima serie a ${Math.min(300, m.bpm + (m.serie - 1) * m.aumento)} BPM` : 'Stesso ritmo in tutte le serie'}>
                  <Stepper valore={m.aumento} min={0} max={30} passo={1} onChange={(v) => set({ aumento: v })} formato={(v) => (v ? `+${v} BPM` : 'No')} />
                </Riga>
              </>
            )}
          </>
        )}
        <Riga etichetta="Conto alla rovescia iniziale">
          <Segmenti piccolo valore={m.countdown} onChange={(v) => set({ countdown: v })} opzioni={[0, 3, 5, 10].map((x) => ({ id: x, nome: x ? `${x} s` : 'No' }))} />
        </Riga>
      </Sezione>

      <Sezione titolo="Suono e schermo" apribile aperta={false}
        riassunto={`${{ click: 'Click', beep: 'Beep', legno: 'Legno', off: 'Muto' }[m.suonoM]} · ${Math.round(m.volume * 100)}%`}>
        <Riga etichetta="Suono">
          <Segmenti valore={m.suonoM} onChange={(v) => set({ suonoM: v })}
            opzioni={[{ id: 'click', nome: 'Click' }, { id: 'beep', nome: 'Beep' }, { id: 'legno', nome: 'Legno' }, { id: 'off', nome: 'Muto' }]} />
        </Riga>
        <Riga etichetta="Volume"><Cursore valore={Math.round(m.volume * 100)} min={10} max={100} passo={10} onChange={(v) => set({ volume: v / 100 })} formato={(v) => `${v}%`} /></Riga>
        <Riga etichetta="Lampo a ogni battito" aiuto="Lo schermo si illumina sul battito"><Interruttore valore={m.lampo} onChange={(v) => set({ lampo: v })} etichetta="Lampo a ogni battito" /></Riga>
        {typeof navigator !== 'undefined' && 'vibrate' in navigator && (
          <Riga etichetta="Vibrazione" aiuto="Solo sui telefoni che la supportano"><Interruttore valore={m.vibrazione} onChange={(v) => set({ vibrazione: v })} etichetta="Vibrazione" /></Riga>
        )}
        <Riga etichetta="Schermo intero"><Interruttore valore={m.schermoIntero} onChange={(v) => set({ schermoIntero: v })} etichetta="Schermo intero" /></Riga>
      </Sezione>

      <footer className="firma">Creato da Andrea Bertelli</footer>
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="stima">{libero ? `${m.bpm} BPM · fino a Stop` : `${m.serie} × ${m.durataSerie}" · totale ${durataTesto(tot)}`}</div>
        <button type="button" className="btn-avvia" onClick={onAvvia}>Avvia</button>
      </div>
    </div>
  )
}

export function MetronomoEsecuzione({ stato, m, titolo, onPausa, onRiprendi, onRiavvia, onStop, onCambia }) {
  const fase = stato?.fase || 'pronto'
  const libero = !m.durataSerie
  const ferma = (e) => e.stopPropagation()
  const sec = stato?.restante ?? 0
  return (
    <div className="esecuzione metro-run">
      {m.lampo && fase === 'lavoro' && stato.colpo > 0 && (
        <div key={stato.colpo} className={`lampo ${stato.livello || ''}`}
          style={{ animationDuration: `${Math.min(260, 36000 / (stato.bpm || 120))}ms` }} />
      )}
      {fase !== 'conto' && (
        <div className="hud">
          {!libero && <span>Serie {stato?.serie ?? 1}/{m.serie}</span>}
          {fase === 'lavoro' && <span>{libero ? durataTesto(sec) : `${sec}"`}</span>}
          {fase === 'recupero' && <span>Recupero</span>}
        </div>
      )}
      <div className="comandi" onPointerDown={ferma}>
        <button type="button" onClick={onRiavvia} aria-label="Ricomincia da capo">
          <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" /></svg>
        </button>
        <button type="button" onClick={stato?.inPausa ? onRiprendi : onPausa} aria-label={stato?.inPausa ? 'Riprendi' : 'Pausa'}>
          {stato?.inPausa
            ? <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M7 5v14l12-7z" /></svg>
            : <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>}
        </button>
        <button type="button" onClick={onStop} aria-label="Termina">
          <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6 6h12v12H6z" /></svg>
        </button>
      </div>

      {fase === 'conto' && (
        <div className="grande-centro">
          <div className="conto" key={stato.valore}>{stato.valore}</div>
          <div className="sotto">{titolo}</div>
          <div className="sotto">{m.bpm} BPM</div>
        </div>
      )}

      {fase === 'lavoro' && (
        <div className="grande-centro metro-centro">
          {m.gruppo > 1 && (
            <div className="metro-punti" aria-hidden="true">
              {m.pattern.map((b, i) => (
                <span key={i} className={`${b.s} ${stato.battito === i + 1 ? 'on' : ''}`} />
              ))}
            </div>
          )}
          <div className={`metro-num ${stato.livello || ''}`}>{stato.battito || '·'}</div>
          {stato.parola
            ? <div className={`metro-parola ${stato.livello || ''}`}>{stato.parola}</div>
            : <div className="sotto">{m.gruppo > 1 ? `battito ${stato.n}` : 'battiti'}</div>}
        </div>
      )}

      {fase === 'recupero' && (
        <div className="grande-centro">
          <div className="sotto maiuscolo">Recupero</div>
          <div className="conto">{stato.valore}</div>
          <div className="sotto">Prossima: serie {stato.prossima} di {m.serie} · {stato.prossimiBpm} BPM</div>
        </div>
      )}

      {(fase === 'lavoro' || fase === 'recupero') && (
        <div className="metro-bpm" onPointerDown={ferma}>
          <button type="button" onClick={() => onCambia(-5)} aria-label="Meno 5 BPM">−5</button>
          <div><span>{stato.bpm}</span><small>BPM</small></div>
          <button type="button" onClick={() => onCambia(5)} aria-label="Più 5 BPM">+5</button>
        </div>
      )}

      {stato?.inPausa && (
        <div className="pausa" onPointerDown={ferma}>
          <div className="pausa-titolo">In pausa</div>
          <button type="button" className="btn-avvia" onClick={onRiprendi}>Riprendi</button>
          <button type="button" className="btn-secondario" onClick={onRiavvia}>Ricomincia da capo</button>
          <button type="button" className="btn-testo" onClick={onStop}>Termina</button>
        </div>
      )}
    </div>
  )
}

export function MetronomoFine({ ris, titolo, onRipeti, onModifica, onHome }) {
  const tot = ris.battiti.reduce((a, b) => a + b.n, 0)
  const sec = Math.round(ris.durataMs / 1000)
  return (
    <div className="pagina">
      <div className="barra-sopra">{!ris.imp.durataSerie ? 'Metronomo' : ris.completato ? 'Metronomo · completato' : 'Metronomo · interrotto'}</div>
      <h1 className="barra-titolo">{titolo}</h1>
      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRipeti}>Ripeti</button>
      </div>
      <div className="numeri">
        <div className="numero evid"><span>{tot}</span><small>battiti in tutto</small></div>
        <div className="numero"><span>{durataTesto(sec)}</span><small>durata</small></div>
      </div>
      {ris.battiti.length > 0 && (
        <section className="sezione">
          <h2>Serie</h2>
          <div className="tabella">
            {ris.battiti.map((b) => (
              <div key={b.serie} className="tab-riga">
                <span><b>Serie {b.serie}</b></span>
                <span className="esito">{b.bpm} BPM · {b.n} battiti</span>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="azioni-fine">
        <button type="button" className="btn-secondario" onClick={onModifica}>Modifica ritmo e tempi</button>
        <button type="button" className="btn-testo" onClick={onHome}>Torna alla home</button>
      </div>
    </div>
  )
}
