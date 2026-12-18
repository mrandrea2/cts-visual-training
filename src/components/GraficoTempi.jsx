// Grafico dei tempi di reazione lungo il gioco: un punto per ogni tocco giusto,
// linea gialla = andamento (media di 5 tocchi), righe rosse = errori, punti arancio = tocco subito dopo un errore.
const W = 340
const H = 200
const SX = 42 // margine sinistro (etichette ms)
const SB = 24 // margine basso (secondi)
const ST = 10

export function GraficoTempi({ a, totale }) {
  if (!a || a.punti.length < 3) return null
  const rts = a.punti.map((p) => p.rt)
  const min = Math.max(0, Math.floor((Math.min(...rts) - 40) / 50) * 50)
  const max = Math.ceil((Math.max(...rts) + 40) / 50) * 50
  const durata = Math.max(totale || 0, ...a.punti.map((p) => p.t), ...a.errori.map((e) => e.t), 1)
  const x = (t) => SX + (t / durata) * (W - SX - 6)
  const y = (rt) => ST + (1 - (rt - min) / (max - min)) * (H - ST - SB)
  const tacche = [min, Math.round((min + max) / 2 / 10) * 10, max]
  const sec = Math.round(durata / 1000)
  const linea = a.linea.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.rt).toFixed(1)}`).join(' ')

  return (
    <section className="grafico-tempi">
      <h2>Velocità nel tempo</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Tempi di reazione durante il gioco">
        {tacche.map((v) => (
          <g key={v}>
            <line x1={SX} x2={W - 6} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.12)" />
            <text x={SX - 6} y={y(v)} textAnchor="end" dominantBaseline="central" className="gt-asse">{v}</text>
          </g>
        ))}
        {a.errori.map((e, i) => (
          <line key={i} x1={x(e.t)} x2={x(e.t)} y1={ST} y2={H - SB} stroke="#FF5A5A" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="4 3" />
        ))}
        {a.punti.map((p, i) => (
          <circle key={i} cx={x(p.t)} cy={y(p.rt)} r={p.dopoErrore ? 5 : 3.2}
            fill={p.dopoErrore ? '#FF8A00' : 'rgba(255,255,255,.75)'} stroke={p.dopoErrore ? '#06281A' : 'none'} strokeWidth="1.5" />
        ))}
        <path d={linea} fill="none" stroke="#EEE300" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {[0, 0.5, 1].map((f) => (
          <text key={f} x={x(f * durata)} y={H - 6} textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'} className="gt-asse">
            {Math.round(f * sec)}"
          </text>
        ))}
      </svg>
      <div className="gt-legenda">
        <span><i className="gt-punto" />tocco giusto</span>
        <span><i className="gt-linea" />andamento</span>
        <span><i className="gt-err" />errore</span>
        <span><i className="gt-dopo" />dopo un errore</span>
      </div>
      <p className="gt-nota">Tempo di reazione in millisecondi: più in basso = più veloce.</p>
      <div className="tabella">
        {a.trend && <div className="tab-riga gt-riga"><span>Nel tempo</span><span className="esito">{a.trend.testo}</span></div>}
        {a.dopo && <div className="tab-riga gt-riga"><span>Dopo un errore</span><span className="esito">{a.dopo.testo}</span></div>}
        {a.errDiFila > 0 && <div className="tab-riga gt-riga"><span>Errori di fila</span><span className="esito">{a.errDiFila} volte un errore subito dopo un altro</span></div>}
      </div>
    </section>
  )
}

// Confronto dei due casi dello Stroop: colore e parola uguali contro diversi (trucco)
export function AnalisiStroop({ s }) {
  const righe = [
    { id: 'uguale', nome: 'Parola e colore uguali', es: <span className="as-es" style={{ color: '#E53935' }}>ROSSO</span>, c: s.uguale },
    { id: 'trucco', nome: 'Parola e colore diversi', es: <span className="as-es" style={{ color: '#2F6BFF' }}>ROSSO</span>, c: s.trucco },
  ]
  const max = Math.max(s.uguale.rt || 0, s.trucco.rt || 0, 1) * 1.08
  return (
    <section className="analisi-stroop">
      <h2>I due casi a confronto</h2>
      <div className="as-barre">
        {righe.map((r) => (
          <div key={r.id} className={`as-riga ${r.id}`}>
            <div className="as-testa"><span>{r.nome}</span>{r.es}</div>
            <div className="as-barra"><i style={{ width: `${r.c.rt ? (r.c.rt / max) * 100 : 0}%` }} /></div>
            <div className="as-valori">
              <b>{r.c.rt != null ? `${r.c.rt} ms` : '–'}</b>
              <span>{r.c.precisione != null ? `${r.c.precisione}% giuste` : ''} · {r.c.n} prove{r.c.sbagliate ? ` · ${r.c.sbagliate} sbagliate` : ''}{r.c.mancate ? ` · ${r.c.mancate} saltate` : ''}</span>
            </div>
          </div>
        ))}
      </div>
      {s.costo && (
        <div className="as-costo">
          <div className="as-num">{s.costo.d > 0 ? '+' : ''}{s.costo.d} ms</div>
          <div><b>Costo del trucco</b> ({s.costo.perc > 0 ? '+' : ''}{s.costo.perc}%)<br />{s.costo.testo}</div>
        </div>
      )}
      <div className="tabella">
        <div className="tab-riga gt-riga"><span>Errori col trucco</span><span className="esito">
          {s.letture.totale === 0 ? 'Nessun errore quando parola e colore erano diversi.'
            : `${s.letture.letture} su ${s.letture.totale}: hai seguito quello che dice la parola invece del colore delle lettere.`}
        </span></div>
        {s.adatta && <div className="tab-riga gt-riga"><span>Trucco dopo trucco</span><span className="esito">{s.adatta.testo}</span></div>}
        {s.meta && <div className="tab-riga gt-riga"><span>Prima e seconda metà</span><span className="esito">{s.meta.testo} (da {s.meta.c1} a {s.meta.c2} ms)</span></div>}
      </div>
    </section>
  )
}
