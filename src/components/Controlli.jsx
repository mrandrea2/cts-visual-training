import { useState } from 'react'
import { COLORI } from '../data.js'

export function Sezione({ titolo, children, nota, apribile = false, aperta = true, riassunto }) {
  const [su, setSu] = useState(aperta)
  if (!apribile) {
    return (
      <section className="sezione">
        <h2>{titolo}</h2>
        {nota && <p className="nota">{nota}</p>}
        <div className="sezione-corpo">{children}</div>
      </section>
    )
  }
  return (
    <section className="sezione">
      <button type="button" className={`sezione-testa ${su ? 'su' : ''}`} onClick={() => setSu(!su)} aria-expanded={su}>
        <h2>{titolo}</h2>
        {!su && riassunto && <span className="riassunto">{riassunto}</span>}
        <span className="chevron">›</span>
      </button>
      {su && nota && <p className="nota">{nota}</p>}
      {su && <div className="sezione-corpo">{children}</div>}
    </section>
  )
}

export function Riga({ etichetta, aiuto, children }) {
  return (
    <div className="riga">
      <div className="riga-testo">
        <span className="riga-etichetta">{etichetta}</span>
        {aiuto && <span className="riga-aiuto">{aiuto}</span>}
      </div>
      <div className="riga-controllo">{children}</div>
    </div>
  )
}

export function Segmenti({ valore, opzioni, onChange, piccolo }) {
  return (
    <div className={`segmenti ${piccolo ? 'piccolo' : ''}`} role="radiogroup">
      {opzioni.map((o) => (
        <button key={String(o.id)} type="button" role="radio" aria-checked={valore === o.id}
          className={valore === o.id ? 'attivo' : ''} onClick={() => onChange(o.id)}>
          {o.nome}
        </button>
      ))}
    </div>
  )
}

export function Stepper({ valore, onChange, min, max, passo = 1, formato, decimali = 0 }) {
  const arrot = (v) => Number(v.toFixed(decimali))
  const giu = () => onChange(arrot(Math.max(min, valore - passo)))
  const su = () => onChange(arrot(Math.min(max, valore + passo)))
  return (
    <div className="stepper">
      <button type="button" onClick={giu} disabled={valore <= min} aria-label="Diminuisci">−</button>
      <span className="stepper-valore">{formato ? formato(valore) : valore}</span>
      <button type="button" onClick={su} disabled={valore >= max} aria-label="Aumenta">+</button>
    </div>
  )
}

export function Interruttore({ valore, onChange, etichetta }) {
  return (
    <button type="button" role="switch" aria-checked={valore} aria-label={etichetta}
      className={`interruttore ${valore ? 'on' : ''}`} onClick={() => onChange(!valore)}>
      <span />
    </button>
  )
}

export function Cursore({ valore, onChange, min = 0, max = 100, passo = 5, formato }) {
  return (
    <div className="cursore">
      <input type="range" min={min} max={max} step={passo} value={valore}
        onChange={(e) => onChange(Number(e.target.value))} />
      <span>{formato ? formato(valore) : valore}</span>
    </div>
  )
}

// Selezione multipla a "chip"
export function Chips({ elementi, scelti, onChange, min = 1, render }) {
  const tocca = (id) => {
    if (scelti.includes(id)) {
      if (scelti.length <= min) return
      onChange(scelti.filter((x) => x !== id))
    } else {
      onChange([...scelti, id])
    }
  }
  return (
    <div className="chips">
      {elementi.map((e) => {
        const on = scelti.includes(e.id)
        return (
          <button key={String(e.id)} type="button" aria-pressed={on} className={`chip ${on ? 'on' : ''}`} onClick={() => tocca(e.id)}>
            {render ? render(e, on) : e.nome}
          </button>
        )
      })}
    </div>
  )
}

export function ChipsColori({ scelti, onChange, min = 1, escludi = [] }) {
  return (
    <Chips elementi={COLORI.filter((c) => !escludi.includes(c.id))} scelti={scelti} onChange={onChange} min={min}
      render={(c) => (<><span className="pallino" style={{ background: c.hex }} />{c.nome}</>)} />
  )
}

export function SceltaColore({ valore, onChange, escludi = [] }) {
  return (
    <div className="chips">
      {COLORI.filter((c) => !escludi.includes(c.id)).map((c) => (
        <button key={c.id} type="button" aria-pressed={valore === c.id} className={`chip ${valore === c.id ? 'on' : ''}`} onClick={() => onChange(c.id)}>
          <span className="pallino" style={{ background: c.hex }} />{c.nome}
        </button>
      ))}
    </div>
  )
}
