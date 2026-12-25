// Mette da parte solo i file dell'app (pagina, script, stili, caratteri, immagini) per usarla in campo anche senza rete.
// Nessun dato di chi si allena viene salvato.
const CACHE = 'cts-visual-v3'

async function preparaTutto() {
  const c = await caches.open(CACHE)
  const r = await fetch('/', { cache: 'reload' })
  if (!r.ok) return
  await c.put('/', r.clone())
  const html = await r.text()
  const file = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1])
  // i caratteri stanno nel foglio di stile: servono solo quelli latini
  for (const f of file.filter((x) => x.endsWith('.css'))) {
    const css = await (await fetch(f)).text()
    for (const m of css.matchAll(/url\((\/[^)]+-latin-\d+-normal[^)]*\.woff2)\)/g)) file.push(m[1])
  }
  file.push('/terra.png', '/logo-cts.png')
  await Promise.all([...new Set(file)].map((f) => c.add(f).catch(() => {})))
}

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(preparaTutto().catch(() => {}))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim()))
})

const metti = (req, r) => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)) } return r }

// la pagina: prima la rete, ma se in campo il segnale è debole dopo 2,5 secondi si apre la copia sul telefono
async function pagina(req) {
  const copia = await caches.match('/', { ignoreVary: true })
  const rete = fetch(req).then((r) => metti('/', r))
  if (!copia) return rete
  const attesa = new Promise((ok) => setTimeout(() => ok(copia), 2500))
  return Promise.race([rete.catch(() => copia), attesa])
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  if (e.request.mode === 'navigate') { e.respondWith(pagina(e.request)); return }
  if (u.pathname.startsWith('/assets/')) {
    // nomi con l'impronta del contenuto: se c'è la copia è sempre quella giusta
    e.respondWith(caches.match(e.request, { ignoreVary: true }).then((c) => c || fetch(e.request).then((r) => metti(e.request, r))))
    return
  }
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((c) => { const rete = fetch(e.request).then((r) => metti(e.request, r)).catch(() => c); return c || rete }))
})
