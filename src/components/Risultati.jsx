const NOMI_TIPO = { frecce: 'Frecce', colori: 'Colori', zone: 'Zone', simboli: 'Numeri e simboli', gonogo: 'Go / No-Go', stroop: 'Stroop', periferica: 'Periferica', audio: 'Solo voce' }

function media(a) { return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null }

export default function Risultati({ ris, titolo, onRipeti, onModifica, onHome }) {
  const { registro, anticipi, tocco, imp, completato, durataMs } = ris
  const rt = registro.filter((r) => r.esito === 'ok' && r.rt != null).map((r) => r.rt)
  const go = registro.filter((r) => !r.nogo)
  const nogo = registro.filter((r) => r.nogo)
  const mancate = registro.filter((r) => r.esito === 'mancata').length
  const errori = registro.filter((r) => r.esito === 'errore').length
  const min = Math.floor(durataMs / 60000)
  const sec = Math.round((durataMs % 60000) / 1000)
  const perSerie = Array.from({ length: imp.serie }, (_, i) => {
    const r = registro.filter((x) => x.serie === i + 1)
    return { serie: i + 1, n: r.length, media: media(r.filter((x) => x.esito === 'ok' && x.rt != null).map((x) => x.rt)) }
  }).filter((x) => x.n > 0)

  const perTipo = imp.modo === 'misto' ? (imp.mix || []).map((t) => {
    const r = registro.filter((x) => x.tipoMix === t)
    return { tipo: t, n: r.length, media: media(r.filter((x) => x.esito === 'ok' && x.rt != null).map((x) => x.rt)) }
  }).filter((x) => x.n > 0) : []

  return (
    <div className="pagina">
      <header className="barra">
        <div>
          <div className="barra-sopra">{completato ? 'Allenamento completato' : 'Allenamento interrotto'}</div>
          <h1 className="barra-titolo">{titolo}</h1>
        </div>
      </header>

      <div className="numeri">
        <div className="numero"><span>{registro.length}</span><small>{imp.modo === 'memoria' ? 'sequenze' : 'stimoli'}</small></div>
        <div className="numero"><span>{min > 0 ? `${min}'${String(sec).padStart(2, '0')}"` : `${sec}"`}</span><small>durata</small></div>
        {tocco && <div className="numero evid"><span>{media(rt) ?? '–'}</span><small>ms medi</small></div>}
        {tocco && <div className="numero"><span>{rt.length ? Math.min(...rt) : '–'}</span><small>ms migliore</small></div>}
        {tocco && <div className="numero"><span>{mancate}</span><small>mancate</small></div>}
        {tocco && <div className="numero"><span>{anticipi}</span><small>anticipi</small></div>}
        {tocco && nogo.length > 0 && <div className="numero"><span>{errori}/{nogo.length}</span><small>errori No-Go</small></div>}
        {tocco && nogo.length > 0 && <div className="numero"><span>{go.length ? Math.round((go.filter((r) => r.esito === 'ok').length / go.length) * 100) : 0}%</span><small>GO presi</small></div>}
      </div>

      <div className="azioni-fine">
        <button type="button" className="btn-avvia grande" onClick={onRipeti}>Ripeti</button>
        <button type="button" className="btn-secondario" onClick={onModifica}>Modifica impostazioni</button>
        <button type="button" className="btn-testo" onClick={onHome}>Home</button>
      </div>

      {tocco && imp.modo === 'misto' && perTipo.length > 1 && (
        <section className="sezione">
          <h2>Per tipo di stimolo</h2>
          <div className="tabella">
            {perTipo.map((p) => (
              <div key={p.tipo} className="tab-riga"><span>{NOMI_TIPO[p.tipo] || p.tipo} · {p.n}</span><span>{p.media != null ? `${p.media} ms` : '–'}</span></div>
            ))}
          </div>
        </section>
      )}

      {tocco && perSerie.length > 1 && (
        <section className="sezione">
          <h2>Per serie</h2>
          <div className="tabella">
            {perSerie.map((p) => (
              <div key={p.serie} className="tab-riga"><span>Serie {p.serie}</span><span>{p.media != null ? `${p.media} ms` : '–'}</span></div>
            ))}
          </div>
        </section>
      )}

      <section className="sezione">
        <h2>Sequenza</h2>
        <div className="tabella scorri">
          {registro.map((r, i) => (
            <div key={i} className="tab-riga">
              <span><b>{r.serie}.{r.indice}</b> {r.nome}{r.nogo ? ' · No-Go' : ''}{r.conflitto ? ' · voce in conflitto' : ''}</span>
              <span className={`esito ${r.esito}`}>
                {r.esito === 'ok' && (r.rt != null ? `${r.rt} ms` : r.nogo ? 'ferma ✓' : '')}
                {r.esito === 'mancata' && 'mancata'}
                {r.esito === 'errore' && 'errore'}
              </span>
            </div>
          ))}
        </div>
      </section>

      <p className="nota centro">I risultati non vengono salvati: tornando alla home si cancellano.</p>

    </div>
  )
}
