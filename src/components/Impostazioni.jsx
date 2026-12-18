import { TIPI_MIX, COL, DIREZIONI, FORME, SUONI, MOD, ZONE_GRIGLIA, stimaDurata, problema, numeroStimoli } from '../data.js'
import { Sezione, Riga, Segmenti, Stepper, Interruttore, Cursore, Chips, ChipsColori, SceltaColore } from './Controlli.jsx'
import { Freccia, Forma } from './Stimolo.jsx'
import { elementiFonte } from '../motore.js'
import { voceDisponibile } from '../audio.js'

const sec1 = (v) => `${v.toFixed(1).replace('.', ',')} s`

function SceltaDirezioni({ imp, set }) {
  return (
    <Chips elementi={DIREZIONI} scelti={imp.direzioni} onChange={(v) => set({ direzioni: v })}
      render={(d) => (<><Freccia ang={d.ang} colore="currentColor" size={18} />{d.nome}</>)} />
  )
}

function SceltaZone({ imp, set, min = 1 }) {
  return (
    <Chips elementi={ZONE_GRIGLIA.map((z) => ({ id: z, nome: `Zona ${z}` }))} scelti={imp.zone} min={min}
      onChange={(v) => set({ zone: [...v].sort((a, b) => a - b) })} />
  )
}

function SceltaSimboli({ imp, set }) {
  return (
    <>
      <Riga etichetta="Tipo">
        <Segmenti valore={imp.simboliTipo} onChange={(v) => set({ simboliTipo: v })}
          opzioni={[{ id: 'numeri', nome: 'Numeri' }, { id: 'lettere', nome: 'Lettere' }, { id: 'forme', nome: 'Forme' }]} />
      </Riga>
      {imp.simboliTipo === 'numeri' && (
        <Riga etichetta="Numeri da 1 a"><Stepper valore={imp.numMax} min={2} max={9} onChange={(v) => set({ numMax: v })} /></Riga>
      )}
      {imp.simboliTipo === 'lettere' && (
        <Riga etichetta="Quante lettere" aiuto={elementiFonte(imp, 'simboli').join(' ')}>
          <Stepper valore={imp.lettereNum} min={2} max={20} onChange={(v) => set({ lettereNum: v })} />
        </Riga>
      )}
      {imp.simboliTipo === 'forme' && (
        <Chips elementi={FORME} scelti={imp.forme} min={2} onChange={(v) => set({ forme: v })}
          render={(f) => (<><Forma id={f.id} colore="currentColor" size={18} />{f.nome}</>)} />
      )}
    </>
  )
}

function Azioni({ imp, set, ids }) {
  return (
    <div className="azioni">
      {ids.map((id) => (
        <label key={id} className="azione">
          <span className="pallino grande" style={{ background: COL[id].hex }} />
          <input type="text" maxLength={22} placeholder={`Azione per il ${COL[id].nome.toLowerCase()} (facoltativa)`}
            value={imp.azioni[id] || ''} onChange={(e) => set({ azioni: { ...imp.azioni, [id]: e.target.value } })} />
        </label>
      ))}
    </div>
  )
}

function Stimoli({ imp, set, titolo = 'Stimoli' }) {
  switch (imp.modo) {
    case 'colori':
      return (
        <Sezione titolo={titolo} nota="Scegli i colori e, se vuoi, l'azione collegata a ciascuno (es. «Dritto», «Rovescio», «A rete»).">
          <ChipsColori scelti={imp.colori} onChange={(v) => set({ colori: v })} />
          <Azioni imp={imp} set={set} ids={imp.colori} />
        </Sezione>
      )
    case 'frecce':
      return (
        <Sezione titolo={titolo}>
          <p className="etichetta-blocco">Direzioni</p>
          <SceltaDirezioni imp={imp} set={set} />
          {imp.inversoPerc === 0 && (<>
            <p className="etichetta-blocco">Colori della freccia</p>
            <p className="nota">Con più colori puoi abbinare un gesto al colore (es. giallo = dritto, blu = rovescio).</p>
            <ChipsColori scelti={imp.frecciaColori} onChange={(v) => set({ frecciaColori: v })} />
          </>)}
          <Riga etichetta="Scritta sotto la freccia"><Interruttore valore={imp.mostraTesto} onChange={(v) => set({ mostraTesto: v })} etichetta="Scritta sotto la freccia" /></Riga>
          <Riga etichetta="Frecce al contrario" aiuto="Freccia verde = dove indica, rossa = dalla parte opposta">
            <Cursore valore={imp.inversoPerc} min={0} max={70} onChange={(v) => set({ inversoPerc: v })} formato={(v) => (v ? `${v}%` : 'no')} />
          </Riga>
          <Riga etichetta="Mescola con i colori" aiuto="A volte freccia, a volte colore a schermo pieno">
            <Interruttore valore={imp.misti} onChange={(v) => set({ misti: v })} etichetta="Mescola con i colori" />
          </Riga>
          {imp.misti && <ChipsColori scelti={imp.colori} onChange={(v) => set({ colori: v })} />}
        </Sezione>
      )
    case 'zone':
      return (
        <Sezione titolo={titolo}>
          <p className="etichetta-blocco">Zone da accendere</p>
          <SceltaZone imp={imp} set={set} />
          <p className="etichetta-blocco">Colore della zona</p>
          <SceltaColore valore={imp.zonaColore} onChange={(v) => set({ zonaColore: v })} />
        </Sezione>
      )
    case 'simboli':
      return (
        <Sezione titolo={titolo}>
          <SceltaSimboli imp={imp} set={set} />
          <p className="etichetta-blocco">Colori</p>
          <ChipsColori scelti={imp.simboloColori} onChange={(v) => set({ simboloColori: v })} />
        </Sezione>
      )
    case 'gonogo':
      return (
        <Sezione titolo={titolo} nota="L'atleta reagisce ai colori GO e resta fermo ai colori NO-GO.">
          <p className="etichetta-blocco">Colori GO</p>
          <ChipsColori scelti={imp.goColori} onChange={(v) => set({ goColori: v })} escludi={imp.nogoColori} />
          <p className="etichetta-blocco">Colori NO-GO</p>
          <ChipsColori scelti={imp.nogoColori} onChange={(v) => set({ nogoColori: v })} escludi={imp.goColori} />
          <Riga etichetta="Durata dei colori NO-GO" aiuto="Più corta = passano veloci">
            <Stepper valore={imp.durataNogo || imp.durata} min={0.2} max={3} passo={0.05} decimali={2} formato={(v) => `${v.toFixed(2).replace('.', ',')} s`} onChange={(v) => set({ durataNogo: v })} />
          </Riga>
          <Riga etichetta="Frequenza NO-GO"><Cursore valore={imp.nogoPerc} min={10} max={60} onChange={(v) => set({ nogoPerc: v })} formato={(v) => `${v}%`} /></Riga>
          <Azioni imp={imp} set={set} ids={[...imp.goColori, ...imp.nogoColori]} />
        </Sezione>
      )
    case 'stroop':
      return (
        <Sezione titolo={titolo} nota="Compare il nome di un colore scritto con un altro colore: conta il colore della scritta.">
          <ChipsColori scelti={imp.stroopColori} min={3} onChange={(v) => set({ stroopColori: v })} escludi={imp.sfondo === 'chiaro' ? ['bianco'] : []} />
          <Riga etichetta="Parola e colore uguali"><Cursore valore={imp.stroopCongruenti} min={0} max={60} onChange={(v) => set({ stroopCongruenti: v })} formato={(v) => `${v}%`} /></Riga>
        </Sezione>
      )
    case 'periferica':
      return (
        <Sezione titolo={titolo} nota="Lo sguardo resta sulla croce al centro: i colori compaiono vicino ai bordi.">
          <ChipsColori scelti={imp.perifColori} onChange={(v) => set({ perifColori: v })} />
          <Riga etichetta="Grandezza"><Segmenti piccolo valore={imp.perifDim} onChange={(v) => set({ perifDim: v })} opzioni={[{ id: 'S', nome: 'Piccolo' }, { id: 'M', nome: 'Medio' }, { id: 'L', nome: 'Grande' }]} /></Riga>
        </Sezione>
      )
    case 'memoria':
      return (
        <Sezione titolo={titolo} nota="Compare una sequenza, poi «VAI»: l'atleta la esegue nell'ordine giusto.">
          <Riga etichetta="Sequenza di">
            <Segmenti valore={imp.memoriaFonte} onChange={(v) => set({ memoriaFonte: v })}
              opzioni={[{ id: 'zone', nome: 'Zone' }, { id: 'colori', nome: 'Colori' }, { id: 'frecce', nome: 'Frecce' }]} />
          </Riga>
          {imp.memoriaFonte === 'zone' && <SceltaZone imp={imp} set={set} min={2} />}
          {imp.memoriaFonte === 'colori' && <ChipsColori scelti={imp.colori} min={2} onChange={(v) => set({ colori: v })} />}
          {imp.memoriaFonte === 'frecce' && <SceltaDirezioni imp={imp} set={set} />}
          <Riga etichetta="Lunghezza"><Stepper valore={imp.memoriaLung} min={2} max={8} onChange={(v) => set({ memoriaLung: v })} /></Riga>
          <Riga etichetta="Tempo per eseguire"><Stepper valore={imp.esecuzione} min={2} max={30} onChange={(v) => set({ esecuzione: v })} formato={(v) => `${v} s`} /></Riga>
        </Sezione>
      )
    case 'audio':
      return (
        <Sezione titolo={titolo} nota="Il telefono può stare alle spalle dell'atleta: i comandi arrivano solo dal suono.">
          <Riga etichetta="Comandi">
            <Segmenti valore={imp.audioFonte} onChange={(v) => set({ audioFonte: v })}
              opzioni={[{ id: 'frecce', nome: 'Direzioni' }, { id: 'colori', nome: 'Colori' }, { id: 'zone', nome: 'Zone' }, { id: 'simboli', nome: 'Numeri' }]} />
          </Riga>
          {imp.audioFonte === 'frecce' && <SceltaDirezioni imp={imp} set={set} />}
          {imp.audioFonte === 'colori' && (<><ChipsColori scelti={imp.colori} onChange={(v) => set({ colori: v })} /><Azioni imp={imp} set={set} ids={imp.colori} /></>)}
          {imp.audioFonte === 'zone' && <SceltaZone imp={imp} set={set} />}
          {imp.audioFonte === 'simboli' && <Riga etichetta="Numeri da 1 a"><Stepper valore={imp.numMax} min={2} max={9} onChange={(v) => set({ numMax: v, simboliTipo: 'numeri' })} /></Riga>}
          <Riga etichetta="Mostra anche sullo schermo"><Interruttore valore={imp.audioMostra} onChange={(v) => set({ audioMostra: v })} etichetta="Mostra anche sullo schermo" /></Riga>
        </Sezione>
      )
    case 'misto':
      return <Mix imp={imp} set={set} />
    default:
      return null
  }
}

const NOMI_MIX = { frecce: 'Frecce', colori: 'Colori', zone: 'Zone del campo', simboli: 'Numeri e simboli', gonogo: 'Go / No-Go', stroop: 'Stroop', periferica: 'Visione periferica', audio: 'Solo voce' }

// Mix di stimoli: si scelgono i tipi da mescolare, poi ognuno ha le sue impostazioni
function Mix({ imp, set }) {
  const tocca = (t) => {
    const ha = imp.mix.includes(t)
    if (ha && imp.mix.length === 1) return
    set({ mix: ha ? imp.mix.filter((x) => x !== t) : TIPI_MIX.filter((x) => x === t || imp.mix.includes(x)) })
  }
  return (
    <>
      <Sezione titolo="Cosa mescolare" nota="Scegli i tipi di stimolo: a ogni comparsa l'app ne pesca uno a caso tra quelli scelti.">
        <div className="chips">
          {TIPI_MIX.map((t) => (
            <button key={t} type="button" className={`chip ${imp.mix.includes(t) ? 'on' : ''}`} aria-pressed={imp.mix.includes(t)} onClick={() => tocca(t)}>
              {NOMI_MIX[t]}
            </button>
          ))}
        </div>
        <p className="nota">{imp.mix.length} {imp.mix.length === 1 ? 'tipo scelto' : 'tipi scelti'}: ognuno compare circa {Math.round(100 / imp.mix.length)} volte su 100.</p>
      </Sezione>
      {imp.mix.map((t) => <Stimoli key={t} imp={{ ...imp, modo: t }} set={set} titolo={NOMI_MIX[t]} />)}
    </>
  )
}

function Visualizzazione({ imp, set }) {
  const tipi = imp.modo === 'misto' ? imp.mix : [imp.modo]
  const ha = (x) => tipi.includes(x)
  if (tipi.length === 1 && ha('audio') && !imp.audioMostra) return null
  const conPieno = ha('colori') || ha('gonogo')
  const conPos = (conPieno && imp.visual === 'simbolo') || ha('frecce') || ha('simboli') || ha('stroop') || (ha('memoria') && imp.memoriaFonte !== 'zone') || (ha('audio') && imp.audioFonte !== 'zone')
  const conDim = conPos || (ha('memoria') && imp.memoriaFonte !== 'zone')
  return (
    <Sezione titolo="Visualizzazione" apribile aperta={false} riassunto={imp.sfondo === 'chiaro' ? 'Sfondo chiaro' : 'Sfondo scuro'}>
      {conPieno && (
        <Riga etichetta="Stimolo">
          <Segmenti valore={imp.visual} onChange={(v) => set({ visual: v })} opzioni={[{ id: 'pieno', nome: 'Schermo pieno' }, { id: 'simbolo', nome: 'Cerchio' }]} />
        </Riga>
      )}
      {conPos && (
        <Riga etichetta="Posizione" aiuto="Casuale: lo stimolo cambia punto sullo schermo">
          <Segmenti piccolo valore={imp.posizione} onChange={(v) => set({ posizione: v })} opzioni={[{ id: 'centro', nome: 'Centro' }, { id: 'casuale', nome: 'Casuale' }]} />
        </Riga>
      )}
      {conDim && (
        <Riga etichetta="Grandezza">
          <Segmenti piccolo valore={imp.dimensione} onChange={(v) => set({ dimensione: v })} opzioni={[{ id: 'S', nome: 'S' }, { id: 'M', nome: 'M' }, { id: 'L', nome: 'L' }]} />
        </Riga>
      )}
      <Riga etichetta="Sfondo">
        <Segmenti piccolo valore={imp.sfondo} onChange={(v) => set({ sfondo: v })} opzioni={[{ id: 'scuro', nome: 'Scuro' }, { id: 'chiaro', nome: 'Chiaro' }]} />
      </Riga>
      {(conPieno || (ha('audio') && imp.audioFonte === 'colori')) && (
        <Riga etichetta="Scritta dell'azione"><Interruttore valore={imp.mostraAzione} onChange={(v) => set({ mostraAzione: v })} etichetta="Scritta dell'azione" /></Riga>
      )}
    </Sezione>
  )
}

function Suono({ imp, set }) {
  const opzioni = imp.modo === 'audio' ? SUONI.filter((s) => ['toni', 'voce', 'voce_beep'].includes(s.id)) : SUONI
  const conConflitto = ['colori', 'frecce', 'zone', 'simboli'].includes(imp.modo) && imp.suono.startsWith('voce')
  const puoVibrare = typeof navigator !== 'undefined' && 'vibrate' in navigator
  const aiuto = {
    off: 'Nessun suono',
    beep: 'Un beep a ogni stimolo',
    toni: 'Un tono diverso per ogni stimolo (grave → acuto)',
    voce: 'La voce dice lo stimolo',
    voce_beep: 'Beep e voce',
  }[imp.suono]
  return (
    <Sezione titolo="Suono" apribile aperta={false} riassunto={SUONI.find((x) => x.id === imp.suono)?.nome}>
      <Segmenti valore={imp.suono} onChange={(v) => set({ suono: v })} opzioni={opzioni} />
      <p className="nota">{aiuto}{imp.modo === 'misto' && imp.mix.includes('audio') ? ' · gli stimoli «Solo voce» si sentono sempre a voce' : ''}{imp.suono.startsWith('voce') && !voceDisponibile() ? ' · la voce non è disponibile su questo browser' : ''}</p>
      {imp.suono !== 'off' && (
        <>
          <Riga etichetta="Volume"><Cursore valore={Math.round(imp.volume * 100)} min={10} max={100} passo={10} onChange={(v) => set({ volume: v / 100 })} formato={(v) => `${v}%`} /></Riga>
          {conConflitto && (
            <Riga etichetta="Voce in conflitto" aiuto="La voce dice un altro stimolo: conta quello che si vede">
              <Cursore valore={imp.conflitto} min={0} max={50} onChange={(v) => set({ conflitto: v })} formato={(v) => (v ? `${v}%` : 'no')} />
            </Riga>
          )}
          <Riga etichetta="Preavviso" aiuto="Un tic 0,4 s prima dello stimolo"><Interruttore valore={imp.preavviso} onChange={(v) => set({ preavviso: v })} etichetta="Preavviso" /></Riga>
          <Riga etichetta="Conto alla rovescia sonoro"><Interruttore valore={imp.conteggio} onChange={(v) => set({ conteggio: v })} etichetta="Conto alla rovescia sonoro" /></Riga>
          <Riga etichetta="Fischio a fine serie"><Interruttore valore={imp.fischio} onChange={(v) => set({ fischio: v })} etichetta="Fischio a fine serie" /></Riga>
        </>
      )}
      {puoVibrare && (
        <Riga etichetta="Vibrazione" aiuto="Solo sui telefoni che la supportano"><Interruttore valore={imp.vibrazione} onChange={(v) => set({ vibrazione: v })} etichetta="Vibrazione" /></Riga>
      )}
    </Sezione>
  )
}

function Tempi({ imp, set }) {
  const memoria = imp.modo === 'memoria'
  const n = numeroStimoli(imp)
  const errore = problema(imp)
  const fisso = imp.intMin === imp.intMax
  return (
    <Sezione titolo="Tempi">
      <Riga etichetta="Durata della serie">
        <Stepper valore={imp.durataSerie} min={5} max={300} passo={5} onChange={(v) => set({ durataSerie: v })} formato={(v) => `${v} s`} />
      </Riga>
      <Riga etichetta={memoria ? 'Comparsa di ogni elemento' : 'Comparsa stimolo'} aiuto="Quanto resta visibile">
        <Stepper valore={imp.durata} min={0.2} max={5} passo={0.1} decimali={1} formato={sec1} onChange={(v) => set({ durata: v })} />
      </Riga>
      <Riga etichetta={memoria ? 'Intervallo tra le sequenze: minimo' : 'Intervallo minimo'} aiuto={memoria ? 'Dopo il tempo per eseguire' : 'Schermo vuoto tra uno stimolo e il successivo'}>
        <Stepper valore={imp.intMin} min={0} max={10} passo={0.1} decimali={1} formato={sec1}
          onChange={(v) => set({ intMin: v, intMax: Math.max(v, imp.intMax) })} />
      </Riga>
      <Riga etichetta="Intervallo massimo" aiuto="Uguale al minimo = ritmo fisso">
        <Stepper valore={imp.intMax} min={0} max={15} passo={0.1} decimali={1} formato={sec1}
          onChange={(v) => set({ intMax: v, intMin: Math.min(v, imp.intMin) })} />
      </Riga>
      {errore
        ? <p className="errore">{errore}</p>
        : <p className="nota">{fisso ? '' : 'Circa '}{n} {memoria ? 'sequenze' : 'stimoli'} per serie{!memoria && imp.intMax === 0 ? ', uno dopo l\'altro senza pause' : ''}.</p>}
      <Riga etichetta="Serie"><Stepper valore={imp.serie} min={1} max={12} onChange={(v) => set({ serie: v })} /></Riga>
      {imp.serie > 1 && (
        <Riga etichetta="Recupero tra le serie">
          <Stepper valore={imp.recupero} min={0} max={300} passo={5} onChange={(v) => set({ recupero: v })} formato={(v) => (v >= 60 ? `${Math.floor(v / 60)}' ${String(v % 60).padStart(2, '0')}"` : `${v} s`)} />
        </Riga>
      )}
      <Riga etichetta="Conto alla rovescia iniziale">
        <Segmenti piccolo valore={imp.countdown} onChange={(v) => set({ countdown: v })} opzioni={[0, 3, 5, 10].map((x) => ({ id: x, nome: x ? `${x} s` : 'No' }))} />
      </Riga>
      <Riga etichetta="Evita due stimoli uguali di fila"><Interruttore valore={imp.noRipetizioni} onChange={(v) => set({ noRipetizioni: v })} etichetta="Evita due stimoli uguali di fila" /></Riga>
    </Sezione>
  )
}

function Risposta({ imp, set }) {
  return (
    <Sezione titolo="Risposta e schermo" apribile aperta={false} riassunto={imp.risposta === 'tocco' ? 'Tocco sullo schermo' : "L'atleta si muove"}>
      {imp.modo !== 'memoria' && (
        <>
          <Segmenti valore={imp.risposta} onChange={(v) => set({ risposta: v })}
            opzioni={[{ id: 'nessuna', nome: "L'atleta si muove" }, { id: 'tocco', nome: 'Tocco sullo schermo' }]} />
          <p className="nota">{imp.risposta === 'tocco'
            ? (imp.modo === 'gonogo' ? 'Tocca solo ai colori GO: misura il tempo di reazione e conta gli errori.' : 'Tocca lo schermo appena compare lo stimolo: misura il tempo di reazione.')
            : 'Il telefono dà gli stimoli, l\'atleta risponde con il movimento.'}</p>
        </>
      )}
      <Riga etichetta="Contatori a schermo" aiuto="Serie e stimolo in alto"><Interruttore valore={imp.hud} onChange={(v) => set({ hud: v })} etichetta="Contatori a schermo" /></Riga>
      <Riga etichetta="Schermo intero"><Interruttore valore={imp.schermoIntero} onChange={(v) => set({ schermoIntero: v })} etichetta="Schermo intero" /></Riga>
    </Sezione>
  )
}

export default function Impostazioni({ imp, set, voce, onIndietro, onAvvia }) {
  const durata = stimaDurata(imp)
  const min = Math.floor(durata / 60)
  const s = durata % 60
  const errore = problema(imp)
  return (
    <div className="pagina">
      <header className="barra">
        <button type="button" className="indietro" onClick={onIndietro} aria-label="Indietro">‹</button>
        <div>
          <div className="barra-sopra">{voce.funzione || MOD[imp.modo].nome}</div>
          <h1 className="barra-titolo">{voce.nome}</h1>
        </div>
      </header>
      {voce.desc && (
        <div className="spiega">
          <p>{voce.desc}</p>
          {voce.perche && <p className="tenue">{voce.perche}</p>}
        </div>
      )}
      {voce.proposta && (
        <p className="proposta">Qui sotto c'è la mia proposta: puoi avviare subito oppure cambiare quello che vuoi.</p>
      )}
      <Stimoli imp={imp} set={set} />
      <Tempi imp={imp} set={set} />
      <Suono imp={imp} set={set} />
      <Visualizzazione imp={imp} set={set} />
      <Risposta imp={imp} set={set} />
      <footer className="firma">Preparatori CT Scaligero</footer>
      <div className="spazio-avvia" />
      <div className="avvia-fisso">
        <div className="stima">{imp.serie} × {imp.durataSerie}" · totale {min > 0 ? `${min}' ` : ''}{String(s).padStart(min > 0 ? 2 : 1, '0')}"</div>
        <button type="button" className="btn-avvia" onClick={onAvvia} disabled={!!errore}>Avvia</button>
      </div>
    </div>
  )
}
