// Il campo da tennis in prospettiva, disegnato su canvas: misure vere, telecamera, righe, rete, giocatori e palla.
// Coordinate in metri: x = destra (vista da te), y = altezza, z = profondità.
// La rete è a z = 0, il tuo fondo campo a z negativa, quello dell'avversario a z positiva.

export const CT = {
  fondo: 11.885, // dalla rete alla linea di fondo
  servizio: 6.4, // dalla rete alla linea del servizio
  singolo: 4.115, // mezzo campo di singolare
  doppio: 5.485, // mezzo campo di doppio
  rete: 0.914,
  reteLato: 1.07,
  palo: 6.4,
}

export const SUPERFICI = {
  terra: { nome: 'Terra rossa', campo: '#B8502C', fuori: '#A94726', riga: '#FFFFFF', segno: 'rgba(92,34,14,.55)', bordo: 'rgba(255,214,190,.35)', ritmo: 1.07 },
  cemento: { nome: 'Cemento', campo: '#2A5C9A', fuori: '#2F7A5B', riga: '#FFFFFF', segno: 'rgba(10,30,60,.28)', bordo: 'rgba(255,255,255,.12)', ritmo: 1 },
  erba: { nome: 'Erba', campo: '#3F8A3C', fuori: '#357734', riga: '#FFFFFF', segno: 'rgba(20,60,20,.3)', bordo: 'rgba(230,255,200,.15)', ritmo: 0.92 },
}

// ---------- Telecamera ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

export function creaCamera(pos, guarda, F = 1, cx = 0, cy = 0) {
  const f = norm(sub(guarda, pos))
  const r = norm(cross([0, 1, 0], f))
  const u = cross(f, r)
  const cam = { pos, F, cx, cy }
  cam.p = (x, y, z) => {
    const d = [x - pos[0], y - pos[1], z - pos[2]]
    const Z = Math.max(0.05, dot(d, f))
    const k = cam.F / Z
    return { x: cam.cx + dot(d, r) * k, y: cam.cy - dot(d, u) * k, s: k }
  }
  return cam
}

// Adatta la telecamera perché tutti i punti stiano nel riquadro {x0,y0,x1,y1}
export function inquadra(cam, punti, q) {
  cam.F = 1; cam.cx = 0; cam.cy = 0
  let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity
  for (const p of punti) {
    const s = cam.p(...p)
    a = Math.min(a, s.x); b = Math.max(b, s.x); c = Math.min(c, s.y); d = Math.max(d, s.y)
  }
  cam.F = Math.min((q.x1 - q.x0) / (b - a), (q.y1 - q.y0) / (d - c))
  cam.cx = (q.x0 + q.x1) / 2 - ((a + b) / 2) * cam.F
  // allineato in basso: il tuo fondo campo sta sempre vicino al bordo inferiore
  cam.cy = q.y1 - d * cam.F
  return cam
}

// Telecamera per la partita: alta sul telefono in verticale (il campo ha quasi le proporzioni dello schermo),
// più bassa su tablet, computer e TV
export function cameraPartita(W, H, alto = 0) {
  const v = Math.max(0, Math.min(1, (H / W - 0.6) / 1.2)) // 0 = orizzontale, 1 = verticale
  const elev = (17.5 + 31.5 * Math.pow(v, 0.8)) * (Math.PI / 180)
  const dist = 40 - 4 * v
  const c = [0, 0, -1]
  const pos = [0, c[1] + Math.sin(elev) * dist, c[2] - Math.cos(elev) * dist]
  const cam = creaCamera(pos, c)
  const lx = CT.doppio + 0.25 + (1 - v) * 0.8
  const pt = [[-lx, 0, -CT.fondo - 1.7], [lx, 0, -CT.fondo - 1.7], [-lx, 0, CT.fondo], [lx, 0, CT.fondo], [0, 2.4, CT.fondo + 1]]
  return inquadra(cam, pt, { x0: 6, x1: W - 6, y0: alto, y1: H - 8 })
}

// ---------- Disegno del campo ----------
function quad(ctx, cam, pts, fill) {
  ctx.beginPath()
  pts.forEach((p, i) => { const s = cam.p(...p); if (i) ctx.lineTo(s.x, s.y); else ctx.moveTo(s.x, s.y) })
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}
export function rettangolo(ctx, cam, x0, x1, z0, z1, fill) {
  quad(ctx, cam, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], fill)
}

let grana = null
function pattern(ctx) {
  if (!grana) {
    grana = document.createElement('canvas')
    grana.width = grana.height = 160
    const g = grana.getContext('2d')
    const d = g.createImageData(160, 160)
    for (let i = 0; i < d.data.length; i += 4) {
      const n = Math.random()
      const chiaro = n > 0.5
      d.data[i] = d.data[i + 1] = d.data[i + 2] = chiaro ? 255 : 0
      d.data[i + 3] = Math.pow(Math.random(), 3) * 26
    }
    g.putImageData(d, 0, 0)
  }
  return ctx.createPattern(grana, 'repeat')
}

export function disegnaCampo(ctx, cam, W, H, superficie = 'terra', { scritta = true, corridoi = true } = {}) {
  const S = SUPERFICI[superficie] || SUPERFICI.terra
  // telone verde di fondo
  const zt = CT.fondo + 5.5
  const base = cam.p(0, 0, zt)
  const cima = cam.p(0, 3.2, zt)
  ctx.fillStyle = '#06281A'
  ctx.fillRect(0, 0, W, H)
  const g = ctx.createLinearGradient(0, cima.y, 0, base.y)
  g.addColorStop(0, '#0D5533'); g.addColorStop(1, '#083B23')
  ctx.fillStyle = g
  ctx.fillRect(0, cima.y, W, base.y - cima.y + 1)
  ctx.fillStyle = 'rgba(0,0,0,.14)'
  for (let x = -24; x <= 24; x += 2) { const a = cam.p(x, 3.2, zt), b = cam.p(x, 0, zt); ctx.fillRect(a.x, a.y, Math.max(1, a.s * 0.05), b.y - a.y) }
  ctx.fillStyle = 'rgba(255,255,255,.75)'
  ctx.fillRect(0, cima.y - 1, W, 2)
  if (scritta) {
    const m = cam.p(0, 1.75, zt)
    ctx.font = `800 ${Math.round(m.s * 1.5)}px "Barlow Condensed", sans-serif`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(255,255,255,.82)'
    ctx.fillText('CT SCALIGERO', m.x, m.y)
  }
  // terreno
  ctx.fillStyle = S.fuori
  ctx.fillRect(0, base.y, W, H - base.y)
  rettangolo(ctx, cam, -CT.doppio, CT.doppio, -CT.fondo, CT.fondo, S.campo)
  if (superficie === 'erba') {
    for (let z = -CT.fondo, i = 0; z < CT.fondo; z += 1.98, i++) if (i % 2) rettangolo(ctx, cam, -CT.doppio, CT.doppio, z, Math.min(CT.fondo, z + 1.98), 'rgba(255,255,255,.06)')
  }
  if (superficie === 'terra') {
    // zona più battuta dietro la linea di fondo
    const s = cam.p(0, 0, -CT.fondo - 0.6)
    const r = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.s * 5)
    r.addColorStop(0, 'rgba(255,205,170,.16)'); r.addColorStop(1, 'rgba(255,205,170,0)')
    ctx.fillStyle = r; ctx.fillRect(0, base.y, W, H - base.y)
  }
  ctx.fillStyle = pattern(ctx)
  ctx.fillRect(0, base.y, W, H - base.y)
  // righe (un po' più larghe del vero per vederle da lontano)
  const w = 0.09, wf = 0.14, R = S.riga
  const lat = (x) => rettangolo(ctx, cam, x - w / 2, x + w / 2, -CT.fondo, CT.fondo, R)
  if (corridoi) { lat(-CT.doppio); lat(CT.doppio) }
  lat(-CT.singolo); lat(CT.singolo)
  const lf = corridoi ? CT.doppio : CT.singolo
  for (const s of [-1, 1]) {
    rettangolo(ctx, cam, -lf - w / 2, lf + w / 2, s * CT.fondo - wf / 2, s * CT.fondo + wf / 2, R)
    rettangolo(ctx, cam, -CT.singolo, CT.singolo, s * CT.servizio - w / 2, s * CT.servizio + w / 2, R)
    rettangolo(ctx, cam, -w / 2, w / 2, s * CT.fondo, s * (CT.fondo - 0.35), R)
  }
  rettangolo(ctx, cam, -w / 2, w / 2, -CT.servizio, CT.servizio, R)
  // ombra della rete
  rettangolo(ctx, cam, -CT.palo, CT.palo, -0.55, 0, 'rgba(0,0,0,.2)')
}

export function disegnaRete(ctx, cam) {
  const h = (x) => CT.rete + (CT.reteLato - CT.rete) * Math.min(1, Math.abs(x) / CT.palo)
  const P = CT.palo
  ctx.beginPath()
  for (let x = -P; x <= P + 0.001; x += P / 8) { const s = cam.p(x, h(x), 0); if (x === -P) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y) }
  for (let x = P; x >= -P - 0.001; x -= P / 8) { const s = cam.p(x, 0, 0); ctx.lineTo(s.x, s.y) }
  ctx.closePath()
  ctx.fillStyle = 'rgba(8,16,12,.42)'
  ctx.fill()
  const sc = cam.p(0, 0, 0).s
  ctx.strokeStyle = 'rgba(255,255,255,.2)'
  ctx.lineWidth = Math.max(0.5, sc * 0.012)
  ctx.beginPath()
  const passo = sc > 40 ? 0.22 : 0.36
  for (let x = -P; x <= P; x += passo) { const a = cam.p(x, h(x), 0), b = cam.p(x, 0, 0); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y) }
  for (let y = passo; y < CT.rete; y += passo) { const a = cam.p(-P, y, 0), b = cam.p(P, y, 0); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y) }
  ctx.stroke()
  // nastro bianco, pali e fettuccia centrale
  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = Math.max(2, sc * 0.12)
  ctx.lineCap = 'butt'
  ctx.beginPath()
  for (let x = -P; x <= P + 0.001; x += P / 8) { const s = cam.p(x, h(x), 0); if (x === -P) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y) }
  ctx.stroke()
  ctx.lineWidth = Math.max(1.5, sc * 0.07)
  const a = cam.p(0, CT.rete, 0), b = cam.p(0, 0, 0)
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  ctx.strokeStyle = '#0B2B1C'
  ctx.lineWidth = Math.max(2, sc * 0.1)
  for (const x of [-P, P]) { const c = cam.p(x, CT.reteLato + 0.05, 0), d = cam.p(x, 0, 0); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke() }
}

// ---------- Palla ----------
// y lungo un tratto: parabola con la gravità vera, alzata se serve per passare sopra la rete
function altezza(y0, y1, T, u, arco) {
  return y0 * (1 - u) + y1 * u + 4 * arco * u * (1 - u)
}
const G = 9.81
export function preparaTraiettoria(l) {
  // l = { t0, tb, t1, P0, B, P1 } in ms e metri; senza B la palla è al volo
  const T1 = ((l.B ? l.tb : l.t1) - l.t0) / 1000
  const fine = l.B || l.P1
  const y1 = l.B ? 0.04 : l.P1[1]
  let arco = (G * T1 * T1) / 8
  const dz = fine[2] - l.P0[2]
  if (l.P0[2] * fine[2] < 0) {
    const u = -l.P0[2] / dz
    const vuole = CT.rete + (l.margine ?? 0.22)
    const c = 4 * u * (1 - u)
    const y = altezza(l.P0[1], y1, T1, u, arco)
    if (y < vuole) arco += (vuole - y) / c
  }
  l.arco1 = arco
  if (l.B) {
    const T2 = Math.max(0.05, (l.t1 - l.tb) / 1000)
    l.arco2 = Math.max(0.12, (G * T2 * T2) / 8)
  }
  return l
}
export function posPalla(l, t) {
  const m = (a, b, u) => a + (b - a) * u
  if (!l.B) {
    const u = (t - l.t0) / (l.t1 - l.t0)
    return [m(l.P0[0], l.P1[0], u), Math.max(0.04, altezza(l.P0[1], l.P1[1], 0, u, l.arco1)), m(l.P0[2], l.P1[2], u)]
  }
  if (t <= l.tb) {
    const u = (t - l.t0) / (l.tb - l.t0)
    return [m(l.P0[0], l.B[0], u), altezza(l.P0[1], 0.04, 0, u, l.arco1), m(l.P0[2], l.B[2], u)]
  }
  const u = (t - l.tb) / (l.t1 - l.tb)
  let y = altezza(0.04, l.P1[1], 0, u, l.arco2)
  if (u > 1) {
    // nessuno la prende: scende e rimbalza ancora, sempre più bassa
    const s = ((t - l.t1) / 1000)
    y = Math.max(0.04, l.P1[1] - 0.5 * G * s * s)
    if (y <= 0.04) y = 0.04 + Math.abs(Math.sin((s - Math.sqrt((2 * l.P1[1]) / G)) * 6)) * 0.35 * Math.exp(-2.2 * s)
  }
  return [m(l.B[0], l.P1[0], u), y, m(l.B[2], l.P1[2], u)]
}

export function disegnaPalla(ctx, cam, p, raggioMin = 5, ingrandita = 4.2, sposta = null) {
  const s = cam.p(...p)
  if (sposta) { s.x += sposta[0]; s.y += sposta[1] }
  const r = Math.max(raggioMin, 0.0335 * ingrandita * s.s)
  const g = ctx.createRadialGradient(s.x - r * 0.35, s.y - r * 0.4, r * 0.15, s.x, s.y, r)
  g.addColorStop(0, '#FCFF9E'); g.addColorStop(0.45, '#EEE300'); g.addColorStop(1, '#A9A000')
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fillStyle = g; ctx.fill()
  if (r > 5) {
    ctx.save(); ctx.clip()
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1, r * 0.14)
    ctx.beginPath(); ctx.arc(s.x - r * 1.15, s.y - r * 0.25, r * 0.95, 0, 7); ctx.stroke()
    ctx.beginPath(); ctx.arc(s.x + r * 1.2, s.y + r * 0.3, r * 0.95, 0, 7); ctx.stroke()
    ctx.restore()
  }
  return { ...s, r }
}
export function disegnaOmbra(ctx, cam, x, z, y, ingrandita = 4.2) {
  const s = cam.p(x, 0, z)
  const k = Math.max(0.45, 1 - y * 0.12)
  const r = 0.0335 * ingrandita * s.s * k
  const f = cam.p(x, 0, z + 0.5)
  const sch = Math.max(0.25, Math.min(0.95, Math.abs(f.y - s.y) / (0.5 * s.s)))
  ctx.beginPath(); ctx.ellipse(s.x, s.y, Math.max(3, r * 1.15), Math.max(1.6, r * 1.15 * sch), 0, 0, 7)
  ctx.fillStyle = `rgba(20,8,2,${0.42 * k})`; ctx.fill()
}
export function disegnaSegno(ctx, cam, x, z, superficie = 'terra', alfa = 1) {
  const S = SUPERFICI[superficie] || SUPERFICI.terra
  const s = cam.p(x, 0, z)
  const f = cam.p(x, 0, z + 0.5)
  const sch = Math.max(0.3, Math.min(1.2, Math.abs(f.y - s.y) / (0.5 * s.s)))
  ctx.globalAlpha = alfa
  ctx.beginPath(); ctx.ellipse(s.x, s.y, s.s * 0.13, s.s * 0.17 * sch, 0, 0, 7)
  ctx.fillStyle = S.segno; ctx.fill()
  ctx.lineWidth = Math.max(0.6, s.s * 0.02); ctx.strokeStyle = S.bordo; ctx.stroke()
  ctx.globalAlpha = 1
}
// cerchio disegnato per terra (dove arrivare)
export function disegnaCerchio(ctx, cam, x, z, r, colore, spessore = 3, riempi = null) {
  ctx.beginPath()
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2
    const s = cam.p(x + Math.cos(a) * r, 0, z + Math.sin(a) * r)
    if (i) ctx.lineTo(s.x, s.y); else ctx.moveTo(s.x, s.y)
  }
  ctx.closePath()
  if (riempi) { ctx.fillStyle = riempi; ctx.fill() }
  ctx.strokeStyle = colore; ctx.lineWidth = spessore; ctx.stroke()
}
