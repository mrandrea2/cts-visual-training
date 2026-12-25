// Il giocatore: una figura semplice fatta di segmenti, con le pose dei colpi del tennis.
// Le pose sono quelle di un destro visto da dietro; il mancino e l'avversario (visto davanti) sono allo specchio.
// Punti in metri rispetto ai piedi: [x, y]. rac = angolo della racchetta (0 = destra, 90 = in alto).

const P = (o) => o
const POSE = {
  pronto: P({ an: [0, 0.84], sp: [0, 1.32], te: [0, 1.6], gD: [0.22, 0.44], pD: [0.29, 0], gS: [-0.22, 0.44], pS: [-0.29, 0], cD: [0.33, 1.04], mD: [0.14, 0.92], cS: [-0.33, 1.06], mS: [-0.06, 1.02], rac: 124, rl: 0.95, rw: 0.6 }),
  salto: P({ an: [0, 1.02], sp: [0, 1.5], te: [0, 1.78], gD: [0.24, 0.6], pD: [0.3, 0.17], gS: [-0.24, 0.6], pS: [-0.3, 0.17], cD: [0.35, 1.22], mD: [0.15, 1.1], cS: [-0.35, 1.24], mS: [-0.06, 1.2], rac: 124, rl: 0.95, rw: 0.6 }),
  atterra: P({ an: [0, 0.7], sp: [0, 1.17], te: [0, 1.45], gD: [0.34, 0.42], pD: [0.46, 0], gS: [-0.34, 0.42], pS: [-0.46, 0], cD: [0.36, 0.9], mD: [0.15, 0.8], cS: [-0.36, 0.92], mS: [-0.06, 0.9], rac: 124, rl: 0.95, rw: 0.6 }),
  drPrep: P({ an: [0.02, 0.82], sp: [0.06, 1.32], te: [0.0, 1.6], gD: [0.3, 0.44], pD: [0.38, 0], gS: [-0.14, 0.46], pS: [-0.3, 0], cD: [0.42, 1.2], mD: [0.64, 1.32], cS: [0.02, 1.08], mS: [0.4, 1.16], rac: 82, rl: 0.95, rw: 0.6 }),
  drBasso: P({ an: [0.02, 0.78], sp: [0.05, 1.28], te: [0.0, 1.56], gD: [0.3, 0.42], pD: [0.38, 0], gS: [-0.16, 0.44], pS: [-0.32, 0], cD: [0.42, 0.98], mD: [0.68, 0.8], cS: [-0.12, 1.02], mS: [0.18, 1.02], rac: -28, rl: 0.9, rw: 0.45 }),
  drImp: P({ an: [0, 0.86], sp: [-0.02, 1.36], te: [0, 1.64], gD: [0.2, 0.46], pD: [0.34, 0.03], gS: [-0.2, 0.44], pS: [-0.3, 0], cD: [0.33, 1.14], mD: [0.58, 1.02], cS: [-0.31, 1.16], mS: [-0.24, 0.96], rac: 6, rl: 1, rw: 0.9 }),
  drFine: P({ an: [-0.02, 0.9], sp: [-0.04, 1.4], te: [0, 1.68], gD: [0.16, 0.47], pD: [0.3, 0.08], gS: [-0.18, 0.46], pS: [-0.28, 0], cD: [0.2, 1.46], mD: [-0.2, 1.52], cS: [-0.36, 1.24], mS: [-0.28, 1.46], rac: 168, rl: 0.75, rw: 0.45 }),
  roPrep: P({ an: [-0.02, 0.82], sp: [-0.06, 1.32], te: [0, 1.6], gD: [0.14, 0.46], pD: [0.3, 0], gS: [-0.3, 0.44], pS: [-0.38, 0], cD: [-0.12, 1.06], mD: [-0.52, 1.14], cS: [-0.44, 1.04], mS: [-0.6, 1.2], rac: 104, rl: 0.95, rw: 0.6 }),
  roBasso: P({ an: [-0.02, 0.78], sp: [-0.05, 1.28], te: [0, 1.56], gD: [0.16, 0.44], pD: [0.32, 0], gS: [-0.3, 0.42], pS: [-0.38, 0], cD: [-0.14, 0.96], mD: [-0.54, 0.82], cS: [-0.46, 0.94], mS: [-0.62, 0.86], rac: 206, rl: 0.9, rw: 0.45 }),
  roImp: P({ an: [0, 0.86], sp: [0.02, 1.36], te: [0, 1.64], gD: [0.2, 0.44], pD: [0.3, 0], gS: [-0.2, 0.46], pS: [-0.34, 0.03], cD: [-0.08, 1.12], mD: [-0.44, 1.0], cS: [-0.38, 1.14], mS: [-0.54, 1.02], rac: 174, rl: 1, rw: 0.9 }),
  roFine: P({ an: [0.02, 0.9], sp: [0.04, 1.4], te: [0, 1.68], gD: [0.18, 0.46], pD: [0.28, 0], gS: [-0.16, 0.47], pS: [-0.3, 0.08], cD: [0.36, 1.34], mD: [0.22, 1.54], cS: [0.0, 1.42], mS: [0.12, 1.56], rac: 14, rl: 0.75, rw: 0.45 }),
  trofeo: P({ an: [-0.02, 0.86], sp: [0.02, 1.38], te: [-0.04, 1.66], gD: [0.18, 0.44], pD: [0.22, 0], gS: [-0.14, 0.44], pS: [-0.2, 0], cD: [0.42, 1.44], mD: [0.4, 1.76], cS: [-0.22, 1.72], mS: [-0.2, 2.06], rac: 78, rl: 0.9, rw: 0.5 }),
  schiena: P({ an: [-0.02, 0.92], sp: [0.02, 1.44], te: [-0.05, 1.7], gD: [0.16, 0.5], pD: [0.2, 0.04], gS: [-0.12, 0.5], pS: [-0.16, 0.02], cD: [0.36, 1.68], mD: [0.24, 1.5], cS: [-0.28, 1.62], mS: [-0.24, 1.84], rac: -66, rl: 0.75, rw: 0.4 }),
  seImp: P({ an: [0, 1.08], sp: [0.02, 1.6], te: [-0.08, 1.86], gD: [0.1, 0.62], pD: [0.14, 0.2], gS: [-0.08, 0.62], pS: [-0.12, 0.17], cD: [0.16, 1.92], mD: [0.2, 2.18], cS: [-0.28, 1.46], mS: [-0.12, 1.32], rac: 86, rl: 1, rw: 0.9 }),
  seFine: P({ an: [0, 0.82], sp: [-0.08, 1.28], te: [-0.12, 1.54], gD: [0.18, 0.5], pD: [0.36, 0.2], gS: [-0.18, 0.42], pS: [-0.24, 0], cD: [-0.12, 1.02], mD: [-0.36, 0.84], cS: [-0.34, 1.1], mS: [-0.24, 0.92], rac: 224, rl: 0.85, rw: 0.45 }),
  vdPrep: P({ an: [0.03, 0.78], sp: [0.06, 1.27], te: [0.04, 1.54], gD: [0.28, 0.42], pD: [0.36, 0], gS: [-0.2, 0.42], pS: [-0.32, 0], cD: [0.36, 1.14], mD: [0.46, 1.32], cS: [-0.26, 1.04], mS: [0.0, 1.12], rac: 78, rl: 0.95, rw: 0.75 }),
  vdImp: P({ an: [0.1, 0.72], sp: [0.14, 1.2], te: [0.12, 1.47], gD: [0.42, 0.42], pD: [0.64, 0], gS: [-0.14, 0.36], pS: [-0.4, 0], cD: [0.44, 1.1], mD: [0.64, 1.18], cS: [-0.18, 1.02], mS: [0.04, 1.04], rac: 48, rl: 0.98, rw: 0.95 }),
  vrPrep: P({ an: [-0.03, 0.78], sp: [-0.06, 1.27], te: [-0.04, 1.54], gD: [0.2, 0.42], pD: [0.32, 0], gS: [-0.28, 0.42], pS: [-0.36, 0], cD: [0.0, 1.06], mD: [-0.36, 1.26], cS: [-0.38, 1.1], mS: [-0.4, 1.42], rac: 108, rl: 0.95, rw: 0.75 }),
  vrImp: P({ an: [-0.1, 0.72], sp: [-0.14, 1.2], te: [-0.12, 1.47], gD: [0.14, 0.36], pD: [0.4, 0], gS: [-0.42, 0.42], pS: [-0.64, 0], cD: [-0.24, 1.08], mD: [-0.56, 1.14], cS: [-0.32, 1.0], mS: [-0.1, 0.98], rac: 134, rl: 0.98, rw: 0.95 }),
}

const CHIAVI = ['an', 'sp', 'te', 'gD', 'pD', 'gS', 'pS', 'cD', 'mD', 'cS', 'mS']
function misto(a, b, u) {
  const o = { rac: a.rac + (b.rac - a.rac) * u, rl: a.rl + (b.rl - a.rl) * u, rw: a.rw + (b.rw - a.rw) * u }
  for (const k of CHIAVI) o[k] = [a[k][0] + (b[k][0] - a[k][0]) * u, a[k][1] + (b[k][1] - a[k][1]) * u]
  return o
}
const dolce = (u) => u * u * (3 - 2 * u)

// Fotogrammi chiave dei colpi: [ms rispetto all'impatto, posa]
const GESTI = {
  dritto: [[-700, 'pronto'], [-430, 'drPrep'], [-150, 'drBasso'], [0, 'drImp'], [170, 'drFine'], [380, 'drFine'], [640, 'pronto']],
  rovescio: [[-700, 'pronto'], [-430, 'roPrep'], [-150, 'roBasso'], [0, 'roImp'], [170, 'roFine'], [380, 'roFine'], [640, 'pronto']],
  servizio: [[-1150, 'pronto'], [-520, 'trofeo'], [-330, 'trofeo'], [-130, 'schiena'], [0, 'seImp'], [230, 'seFine'], [420, 'seFine'], [760, 'pronto']],
  volee_dritto: [[-360, 'pronto'], [-170, 'vdPrep'], [0, 'vdImp'], [140, 'vdImp'], [380, 'pronto']],
  volee_rovescio: [[-360, 'pronto'], [-170, 'vrPrep'], [0, 'vrImp'], [140, 'vrImp'], [380, 'pronto']],
  // split step: stacca sul colpo dell'avversario, atterra circa 150 ms dopo
  split: [[-160, 'pronto'], [10, 'salto'], [90, 'salto'], [155, 'atterra'], [300, 'pronto']],
}
GESTI.smash = GESTI.servizio

export function posaGesto(gesto, dt) {
  const k = GESTI[gesto] || GESTI.dritto
  if (dt <= k[0][0]) return POSE[k[0][1]]
  for (let i = 1; i < k.length; i++) {
    if (dt <= k[i][0]) return misto(POSE[k[i - 1][1]], POSE[k[i][1]], dolce((dt - k[i - 1][0]) / (k[i][0] - k[i - 1][0])))
  }
  return POSE[k[k.length - 1][1]]
}
export const durataGesto = (gesto) => { const k = GESTI[gesto] || GESTI.dritto; return [k[0][0], k[k.length - 1][0]] }

// Aggiunge la corsa: v = velocità laterale in m/s (o in avanti), fase = metri percorsi
export function conCorsa(posa, v, fase) {
  const forza = Math.min(1, Math.abs(v) / 2.2)
  if (forza < 0.12) return posa
  const d = Math.sign(v) || 1
  const f = fase * 3.6
  const s = Math.sin(f), c = Math.cos(f)
  const o = misto(posa, posa, 0)
  const su = (y) => Math.max(0, y)
  const pD = [0.06 + d * 0.36 * s, su(0.24 * c)], pS = [-0.06 - d * 0.36 * s, su(-0.24 * c)]
  const an = [posa.an[0] + d * 0.02, posa.an[1] + 0.03 * Math.abs(c)]
  const ginocchio = (p, l) => [(an[0] + l * 0.1 + p[0]) / 2 + d * 0.1, (an[1] + p[1]) / 2 + 0.03]
  const m = (a, b) => [a[0] + (b[0] - a[0]) * forza, a[1] + (b[1] - a[1]) * forza]
  o.an = m(posa.an, an)
  o.pD = m(posa.pD, pD); o.pS = m(posa.pS, pS)
  o.gD = m(posa.gD, ginocchio(pD, 1)); o.gS = m(posa.gS, ginocchio(pS, -1))
  const incl = d * 0.09 * forza
  for (const k of ['sp', 'te', 'cD', 'mD', 'cS', 'mS']) o[k] = [posa[k][0] + incl * (k === 'te' ? 1.3 : 1), posa[k][1]]
  return o
}

// Disegna la figura con i piedi in (X, Y) sullo schermo; k = pixel per metro
export function disegnaGiocatore(ctx, X, Y, k, posa, { specchio = false, colore = '#FFFFFF', contorno = '#0B2B1C', maglia = null, racchetta = '#0B2B1C', corde = 'rgba(255,255,255,.55)', alfa = 1, racDavanti = false } = {}) {
  const m = specchio ? -1 : 1
  const q = (p) => [X + m * p[0] * k, Y - p[1] * k]
  const te = q(posa.te)
  const larg = 0.17, fia = 0.1
  const sD = q([posa.sp[0] + larg, posa.sp[1] - 0.02]), sS = q([posa.sp[0] - larg, posa.sp[1] - 0.02])
  const aD = q([posa.an[0] + fia, posa.an[1]]), aS = q([posa.an[0] - fia, posa.an[1]])
  const linee = [
    [[aS, q(posa.gS), q(posa.pS)], 0.13], [[aD, q(posa.gD), q(posa.pD)], 0.13],
    [[sS, q(posa.cS), q(posa.mS)], 0.1], [[sD, q(posa.cD), q(posa.mD)], 0.1],
  ]
  ctx.save()
  ctx.globalAlpha = alfa
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  // racchetta
  const a = ((m > 0 ? posa.rac : 180 - posa.rac) * Math.PI) / 180
  const mano = q(posa.mD)
  const L = posa.rl * k
  const dir = [Math.cos(a), -Math.sin(a)]
  const pt = (d) => [mano[0] + dir[0] * d * L, mano[1] + dir[1] * d * L]
  const disRac = () => {
    const c = pt(0.52)
    ctx.beginPath(); ctx.ellipse(c[0], c[1], 0.175 * L, Math.max(0.03 * k, 0.135 * k * posa.rw), -a, 0, 7)
    ctx.fillStyle = corde; ctx.fill()
    ctx.strokeStyle = contorno; ctx.lineWidth = 0.085 * k; ctx.stroke()
    ctx.strokeStyle = racchetta; ctx.lineWidth = 0.045 * k; ctx.stroke()
    const g = pt(0.35)
    ctx.beginPath(); ctx.moveTo(mano[0], mano[1]); ctx.lineTo(g[0], g[1])
    ctx.strokeStyle = contorno; ctx.lineWidth = 0.1 * k; ctx.stroke()
    ctx.strokeStyle = racchetta; ctx.lineWidth = 0.055 * k; ctx.stroke()
  }
  const tratto = (pts, w, col) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.strokeStyle = col; ctx.lineWidth = w * k; ctx.stroke() }
  const busto = (gonfia, col) => {
    ctx.beginPath(); ctx.moveTo(...sS); ctx.lineTo(...sD); ctx.lineTo(...aD); ctx.lineTo(...aS); ctx.closePath()
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = (0.1 + gonfia) * k; ctx.stroke()
  }
  const b = 0.07
  if (!racDavanti) disRac()
  for (const [pts, w] of linee) tratto(pts, w + b, contorno)
  busto(b, contorno)
  ctx.beginPath(); ctx.arc(te[0], te[1], (0.135 + b / 2) * k, 0, 7); ctx.fillStyle = contorno; ctx.fill()
  for (const [pts, w] of linee) tratto(pts, w, colore)
  busto(0, maglia || colore)
  ctx.beginPath(); ctx.arc(te[0], te[1], 0.135 * k, 0, 7); ctx.fillStyle = colore; ctx.fill()
  if (racDavanti) { disRac(); tratto([q(posa.cD), mano], 0.1, colore) }
  ctx.restore()
  return { mano, testaRacchetta: pt(0.52) }
}
// Dove si trova sullo schermo il centro del piatto corde (o la mano libera), senza disegnare
export function puntoFigura(X, Y, k, posa, specchio, cosa = 'racchetta') {
  const m = specchio ? -1 : 1
  if (cosa === 'mano') return [X + m * posa.mS[0] * k, Y - posa.mS[1] * k]
  const a = ((m > 0 ? posa.rac : 180 - posa.rac) * Math.PI) / 180
  return [X + m * posa.mD[0] * k + Math.cos(a) * 0.52 * posa.rl * k, Y - posa.mD[1] * k - Math.sin(a) * 0.52 * posa.rl * k]
}
export { POSE }
