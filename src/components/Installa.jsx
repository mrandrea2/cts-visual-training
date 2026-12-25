import { useEffect, useState } from 'react'

// Installa l'app sul telefono: su Android e Chrome usa il tasto del browser, su iPhone mostra i passaggi
let promptInstalla = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalla = e; window.dispatchEvent(new Event('cts-installabile')) })
}
export default function Installa() {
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
    <div className="fascia-installa">
      <button type="button" className="installa" onClick={clic} aria-expanded={!pronto ? aiuto : undefined}>
        <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><path fill="currentColor" d="M17 1H7a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10v14zm-5-1 4-4h-3V8h-2v6H8z" /></svg>
        <span><b>Installa l'app</b><small>Funziona a schermo intero e anche senza rete</small></span>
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
          <p>L'icona Visual Tennis compare tra le app.</p>
        </div>
      )}
    </div>
  )
}
