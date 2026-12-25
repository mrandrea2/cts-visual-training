import Stimolo, { sfondoStimolo, Campo } from './Stimolo.jsx'

export default function Esecuzione({ stato, imp, onTocco, onPausa, onRiprendi, onRiavvia, onStop }) {
  const st = stato?.fase === 'stimolo' ? stato.stimolo : null
  const chiaro = imp.sfondo === 'chiaro'
  const bg = sfondoStimolo(st, imp) || (chiaro ? '#F4F1EA' : '#03170E')
  const fase = stato?.fase || 'pronto'
  const fb = stato?.feedback
  const tocco = imp.risposta === 'tocco' && imp.modo !== 'memoria'

  const ferma = (e) => e.stopPropagation()

  return (
    <div className={`esecuzione ${chiaro ? 'chiaro' : ''}`} style={{ background: bg }}
      onPointerDown={() => onTocco()} >
      {imp.hud && fase !== 'conto' && (
        <div className="hud">
          <span>Serie {stato?.serie ?? 1}/{imp.serie}</span>
          <span>{fase === 'recupero' ? 'Recupero' : `${stato?.restante ?? imp.durataSerie}"`}</span>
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

      {(imp.modo === 'periferica' ? (fase === 'stimolo' || fase === 'attesa') : st?.tipo === 'periferica') && (
        <div className="fissazione" aria-hidden="true">+</div>
      )}

      {fase === 'conto' && (
        <div className="grande-centro">
          <div className="conto" key={stato.valore}>{stato.valore}</div>
          <div className="sotto">{imp.promemoria || (tocco ? 'Tocca lo schermo appena vedi lo stimolo' : 'Preparati')}</div>
        </div>
      )}

      {fase === 'stimolo' && <Stimolo st={st} imp={imp} />}

      {fase === 'stimolo' && stato.sequenza && (
        <div className="sequenza-indice">{stato.sequenza.k} / {stato.sequenza.tot}</div>
      )}

      {fase === 'attesa' && imp.modo === 'zone' && (
        <div className="stim-campo spento"><Campo accesa={null} /></div>
      )}

      {fase === 'esegui' && (
        <div className="grande-centro">
          <div className="vai">VAI!</div>
          <div className="conto piccolo">{stato.valore}</div>
        </div>
      )}

      {fase === 'recupero' && (
        <div className="grande-centro">
          <div className="sotto maiuscolo">Recupero</div>
          <div className="conto">{stato.valore}</div>
          <div className="sotto">Prossima: serie {stato.prossima} di {imp.serie}</div>
        </div>
      )}

      {tocco && fb && imp.hud && (
        <div key={fb.n} className={`feedback ${fb.esito}`}>
          {fb.esito === 'ok' && `${fb.rt} ms`}
          {fb.esito === 'errore' && 'No-Go: non dovevi muoverti'}
          {fb.esito === 'anticipo' && 'Anticipo'}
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
