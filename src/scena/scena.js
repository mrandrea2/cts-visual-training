// Disegna uno scambio in un certo istante. Lo sfondo si dipinge una volta sola, il resto a ogni fotogramma.
import { CT, cameraPartita, disegnaCampo, disegnaRete, disegnaPalla, disegnaOmbra, disegnaSegno, disegnaCerchio, posPalla, rettangolo } from './campo3d.js'
import { posizione, KA, KT } from './scambi.js'
import { posaGesto, durataGesto, conCorsa, disegnaGiocatore, puntoFigura, POSE } from './giocatore.js'

const verde = '#0B2B1C'

// posa e posto di un giocatore all'istante t
function giocatoreAl(chiavi, gesti, t) {
  const p = posizione(chiavi, t)
  const q = posizione(chiavi, t - 40)
  const vx = (p.x - q.x) / 0.04, vz = (p.z - q.z) / 0.04
  let scelto = null
  for (const g of gesti) {
    const dt = t - g.t
    const [a, b] = durataGesto(g.g)
    if (dt < a || dt > b) continue
    // il colpo vince sullo split step
    if (!scelto || (g.g !== 'split' && dt > -430)) scelto = { g: g.g, dt }
  }
  let posa = scelto ? posaGesto(scelto.g, scelto.dt) : POSE.pronto
  const v = Math.hypot(vx, vz) * (Math.abs(vx) > 0.3 ? Math.sign(vx) : 1)
  if (!scelto || scelto.g !== 'split') posa = conCorsa(posa, v, Math.abs(vx) > Math.abs(vz) ? p.x : p.z)
  return { ...p, posa }
}

export function creaScena(canvas) {
  const ctx = canvas.getContext('2d')
  const sfondo = document.createElement('canvas')
  const rete = document.createElement('canvas')
  let W = 0, H = 0, dpr = 1, cam = null, alto = 0, chiave = '', cima = 0

  function ridimensiona(w, h, superficie, altezzaAlta) {
    const d = Math.min(2, window.devicePixelRatio || 1)
    const k = [w, h, d, superficie, altezzaAlta].join()
    if (k === chiave || w < 10 || h < 10) return
    chiave = k
    W = w; H = h; dpr = d; alto = altezzaAlta
    for (const c of [canvas, sfondo, rete]) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
    cam = cameraPartita(w, h, alto)
    const a = sfondo.getContext('2d'); a.setTransform(d, 0, 0, d, 0, 0)
    // bordo alto del telone: sopra c'è posto per il nome del colpo; se non c'è, si scrive sul telone lasciandolo pulito
    cima = cam.p(0, 3.2, CT.fondo + 5.5).y
    disegnaCampo(a, cam, w, h, superficie, { scritta: h <= w || cima > 128 })
    const b = rete.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0)
    disegnaRete(b, cam)
  }

  // mondo: { scambio, segni, superficie, mano, manoAvv, aiuto, mostraColpo, mostraTu, fermi: { tu, avv }, posto }
  function disegna(mondo, t) {
    if (!cam) return
    const s = mondo.scambio
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(sfondo, 0, 0)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    for (const m of mondo.segni) disegnaSegno(ctx, cam, m[0], m[1], mondo.superficie, m[2] ?? 1)

    // nascondi: da questo istante la palla dell'avversario non si vede più (gioco del tempo d'impatto)
    const vive = s ? s.legs.filter((l) => t >= l.t0 && t <= l.tf && !(mondo.nascondi != null && l.chi === 'avv' && t > mondo.nascondi)) : []
    const arriva = s ? s.legs.find((l) => l.chi === 'avv' && t >= l.t0 && t <= l.t1 + 220) : null
    // zona illuminata: subito, quando la palla passa la rete, oppure mai
    let mostra = null
    if (arriva && mondo.aiuto !== 'mai') {
      const passa = mondo.aiuto === 'rete' ? arriva.t0 + (arriva.t1 - arriva.t0) * 0.42 : arriva.t0
      if (t >= passa) mostra = { l: arriva, da: passa }
    }
    if (mostra && t <= mostra.l.t1 + 60) {
      const l = mostra.l
      const lampo = Math.max(0, 1 - (t - mostra.da) / 240)
      ctx.globalAlpha = 0.62 + 0.38 * lampo
      rettangolo(ctx, cam, l.zona[0], l.zona[1], l.zona[2], l.zona[3], l.colore)
      ctx.globalAlpha = 1
      if (l.arrivo) {
        const u = Math.min(1, (t - l.t0) / (l.t1 - l.t0))
        disegnaCerchio(ctx, cam, l.arrivo[0], l.arrivo[1], 0.55 + 1.5 * (1 - u), '#FFFFFF', 3.5, 'rgba(255,255,255,.12)')
      }
    }
    if (mondo.posto) disegnaCerchio(ctx, cam, mondo.posto[0], mondo.posto[1], 0.75 + 0.1 * Math.sin(t / 180), '#EEE300', 4, 'rgba(238,227,0,.25)')

    const tu = s ? giocatoreAl(s.tu, s.gesti, t) : { ...(mondo.fermi?.tu || { x: 0, z: -12.6 }), posa: POSE.pronto }
    const avv = s ? giocatoreAl(s.avv, s.gestiAvv, t) : { ...(mondo.fermi?.avv || { x: 0, z: 12.6 }), posa: POSE.pronto }
    const ombraG = (g, k) => { const c = cam.p(g.x, 0, g.z); ctx.beginPath(); ctx.ellipse(c.x, c.y, c.s * 0.42 * k, c.s * 0.2 * k, 0, 0, 7); ctx.fillStyle = 'rgba(20,8,2,.35)'; ctx.fill() }
    ombraG(avv, KA)
    if (mondo.mostraTu !== false) ombraG(tu, KT)

    // vicino all'impatto la palla si aggancia al piatto corde: così la vedi colpire proprio lì
    const specchi = { tu: mondo.mano === 'sx', avv: mondo.manoAvv !== 'sx' }
    const aggancio = (l) => {
      const o = [0, 0]
      for (const [tc, chi] of [[l.t0, l.chi], [l.t1, l.chi === 'tu' ? 'avv' : 'tu']]) {
        const w = 1 - Math.abs(t - tc) / 170
        if (w <= 0 || (chi === 'tu' && mondo.mostraTu === false)) continue
        const g = (chi === 'tu' ? s.gesti : s.gestiAvv).find((x) => x.g !== 'split' && Math.abs(x.t - tc) < 2)
        if (!g) continue
        const f = posizione(chi === 'tu' ? s.tu : s.avv, tc), c = cam.p(f.x, 0, f.z)
        const r = puntoFigura(c.x, c.y, c.s * (chi === 'tu' ? KT : KA), posaGesto(g.g, 0), specchi[chi])
        const b = cam.p(...posPalla(l, tc)), e = w * w * (3 - 2 * w)
        o[0] += (r[0] - b.x) * e; o[1] += (r[1] - b.y) * e
      }
      return o
    }
    const palle = vive.map((l) => ({ l, p: posPalla(l, t), d: aggancio(l) }))
    // la palla in mano al battitore durante il lancio
    const g0 = s && s.legs[0]?.servizio ? s.legs[0] : null
    let lancio = null
    if (g0 && t > g0.t0 - 640 && t < g0.t0) {
      const u = (t - g0.t0 + 640) / 640, mio = g0.chi === 'tu'
      const f = mio ? tu : avv, c = cam.p(f.x, 0, f.z), k = c.s * (mio ? KT : KA), sp = specchi[g0.chi]
      const m = puntoFigura(c.x, c.y, k, POSE.trofeo, sp, 'mano'), r = puntoFigura(c.x, c.y, k, posaGesto('servizio', 0), sp)
      lancio = { x: m[0] + (r[0] - m[0]) * u, y: m[1] - 0.12 * k + (r[1] - m[1] + 0.12 * k) * u - 4 * 0.55 * k * u * (1 - u), z: f.z, mio }
    }
    const pallaLancio = (o) => { if (lancio && lancio.mio === o) { const q = cam.p(0, 0, lancio.z); disegnaPalla(ctx, cam, [0, 0, lancio.z], 4.5, 7, [lancio.x - q.x, lancio.y - q.y]) } }
    for (const b of palle) disegnaOmbra(ctx, cam, b.p[0], b.p[2], b.p[1], 7)

    const chi = (g, k, o) => { const c = cam.p(g.x, 0, g.z); disegnaGiocatore(ctx, c.x, c.y, c.s * k, g.posa, o) }
    const scia = (b) => {
      const n = 7
      for (let i = n; i > 0; i--) {
        const q = t - i * 16
        if (q < b.l.t0) continue
        const p = posPalla(b.l, q); const c = cam.p(...p)
        ctx.beginPath(); ctx.arc(c.x + b.d[0] * (1 - i / 12), c.y + b.d[1] * (1 - i / 12), Math.max(2, 0.0335 * 7 * c.s * (1 - i / (n + 3))), 0, 7)
        ctx.fillStyle = `rgba(255,250,120,${0.26 * (1 - i / (n + 1))})`; ctx.fill()
      }
    }
    const palla = (b) => { scia(b); disegnaPalla(ctx, cam, b.p, 4.5, 7, b.d) }
    for (const b of palle) if (b.p[2] > avv.z) palla(b)
    chi(avv, KA, { specchio: specchi.avv, maglia: '#008037', contorno: verde, racDavanti: true })
    pallaLancio(false)
    for (const b of palle) if (b.p[2] <= avv.z && b.p[2] > 0) palla(b)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(rete, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    for (const b of palle) if (b.p[2] <= 0 && b.p[2] > tu.z) palla(b)
    if (mondo.mostraTu !== false) { chi(tu, KT, { specchio: specchi.tu, maglia: '#EEE300', contorno: verde }); pallaLancio(true) }
    for (const b of palle) if (b.p[2] <= 0 && b.p[2] <= tu.z) palla(b)

    // anello nel punto d'impatto e palla «fantasma» dove si trovava davvero al momento del tocco
    if (mondo.anello) {
      const c = cam.p(...mondo.anello)
      const r = Math.max(20, c.s * 0.52)
      ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill()
      ctx.lineWidth = Math.max(4, c.s * 0.1); ctx.strokeStyle = '#06281A'; ctx.stroke()
      ctx.lineWidth = Math.max(3, c.s * 0.065); ctx.strokeStyle = mondo.anelloColore || '#FFFFFF'; ctx.stroke()
    }
    if (mondo.fantasma) disegnaPalla(ctx, cam, mondo.fantasma, 6, 7)

    // scritta del colpo, dalla parte dove arriva la palla
    if (mondo.mostraColpo !== false && mostra) scritta(mostra.l.testo, mostra.l.colore, mostra.l.P1[0])
    const sol = s?.legs.find((l) => l.soluzione && t >= l.t0 && t <= l.t0 + 1300)
    if (sol) scritta({ g: { incrociato: 'Incrociato!', lungolinea: 'Lungolinea!', pallonetto: 'Pallonetto!' }[sol.soluzione], p: '' }, '#FFFFFF', H > W ? 0 : sol.B[0])
  }

  function scritta(testo, colore, x) {
    const verticale = H > W
    const alt = verticale ? (cima > 128 ? Math.min(92, (cima - 66) * 0.72, W * 0.235) : Math.min(92, W * 0.14)) : Math.min(120, H * 0.15)
    ctx.textBaseline = 'alphabetic'
    let X, Y
    if (verticale) {
      ctx.textAlign = Math.abs(x) < 1.2 ? 'center' : x < 0 ? 'left' : 'right'
      X = Math.abs(x) < 1.2 ? W / 2 : x < 0 ? 16 : W - 16
      Y = cima > 128 ? cima - 13 : cima + alt * 0.95
    } else {
      // in orizzontale la scritta sta di fianco al campo, dalla parte della palla
      ctx.textAlign = x <= 0.6 ? 'left' : 'right'
      X = x <= 0.6 ? 22 : W - 22
      Y = H * 0.5
    }
    ctx.font = `800 ${alt}px "Barlow Condensed", sans-serif`
    let largo = ctx.measureText(testo.g).width
    if (largo > W - 32) { const f = (W - 32) / largo; ctx.font = `800 ${alt * f}px "Barlow Condensed", sans-serif`; largo = W - 32 }
    ctx.lineJoin = 'round'
    ctx.lineWidth = alt * 0.14; ctx.strokeStyle = '#06281A'
    ctx.strokeText(testo.g, X, Y); ctx.fillStyle = colore; ctx.fillText(testo.g, X, Y)
  }

  return { ridimensiona, disegna, get cam() { return cam }, get W() { return W }, get H() { return H } }
}
