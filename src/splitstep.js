// Split step misurato: il telefono in tasca sente quando stacchi e quando atterri, rispetto al colpo dell'avversario.
// Riferimento: giocatori di livello mondiale staccano sul colpo e atterrano circa 150 ms dopo
// (Mecheri e colleghi, Journal of Sports Sciences, 2019: 152 ± 25 ms).
export const RIF = { atterra: 150, scarto: 25, da: 90, a: 230 }

const G = 9.81
// campioni: [{ t (ms), a (m/s², modulo con la gravità) }], colpo = istante del colpo (ms)
export function analizzaSalto(campioni, colpo) {
  const c = campioni.filter((x) => x.t > colpo - 650 && x.t < colpo + 950)
  if (c.length < 12) return null
  // in volo il telefono «non pesa»: accelerazione vicina a zero per almeno 40 ms
  let migliore = null
  for (let i = 0; i < c.length; i++) {
    if (c[i].a >= 5.5) continue
    let j = i, min = c[i].a
    while (j + 1 < c.length && c[j + 1].a < 5.5) { j++; min = Math.min(min, c[j].a) }
    const durata = c[j].t - c[i].t
    if (durata >= 40 && min < 4 && c[i].t > colpo - 420 && c[i].t < colpo + 520 && (!migliore || durata > migliore.durata)) migliore = { i, j, durata }
    i = j
  }
  if (!migliore) return null
  const taglio = (p, q) => p.t + ((G - p.a) / (q.a - p.a || 1e-6)) * (q.t - p.t)
  let i = migliore.i; while (i > 0 && c[i - 1].a < G) i--
  let j = migliore.j; while (j + 1 < c.length && c[j + 1].a < G) j++
  if (i === 0 || j + 1 >= c.length) return null
  const stacco = taglio(c[i - 1], c[i]) - colpo
  const atterra = taglio(c[j], c[j + 1]) - colpo
  const volo = atterra - stacco
  if (volo < 60 || volo > 520) return null
  return { stacco: Math.round(stacco), atterra: Math.round(atterra), volo: Math.round(volo) }
}
export const giudizio = (at) => (at < RIF.da ? 'presto' : at > RIF.a ? 'tardi' : 'in tempo')

const media = (a) => a.reduce((x, y) => x + y, 0) / a.length
export function riassumiSplit(prove) {
  const m = prove.filter((p) => p.salto).map((p) => p.salto)
  if (!m.length) return { misurati: 0, tot: prove.length }
  const at = m.map((x) => x.atterra)
  const med = media(at)
  const sd = Math.sqrt(media(at.map((x) => (x - med) ** 2)))
  const d = Math.round(med - RIF.atterra)
  return {
    misurati: m.length, tot: prove.length, atterra: Math.round(med), scarto: Math.round(sd), volo: Math.round(media(m.map((x) => x.volo))), stacco: Math.round(media(m.map((x) => x.stacco))),
    inTempo: at.filter((x) => giudizio(x) === 'in tempo').length,
    testo: Math.abs(d) <= 40 ? 'Atterri quando serve: hai i piedi carichi mentre leggi la direzione della palla.'
      : d > 0 ? `Atterri circa ${d} ms più tardi dei professionisti: stacca un attimo prima, mentre lui porta avanti la racchetta.`
        : `Atterri circa ${-d} ms prima dei professionisti: sei già fermo quando la palla parte. Aspetta il colpo.`,
  }
}
