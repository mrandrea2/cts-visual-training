// Dati di base: colori, direzioni, zone, forme, modalità e allenamenti pronti.
// Niente viene salvato: tutto vive solo in memoria finché l'app è aperta.

export const COLORI = [
  { id: 'rosso', nome: 'Rosso', hex: '#E53935', testo: '#FFFFFF' },
  { id: 'blu', nome: 'Blu', hex: '#1E5BC6', testo: '#FFFFFF' },
  { id: 'giallo', nome: 'Giallo', hex: '#FFD200', testo: '#0B1E3F' },
  { id: 'verde', nome: 'Verde', hex: '#22A447', testo: '#FFFFFF' },
  { id: 'arancio', nome: 'Arancione', hex: '#FF8A00', testo: '#0B1E3F' },
  { id: 'viola', nome: 'Viola', hex: '#8E44AD', testo: '#FFFFFF' },
  { id: 'rosa', nome: 'Rosa', hex: '#FF4FA3', testo: '#FFFFFF' },
  { id: 'azzurro', nome: 'Azzurro', hex: '#29B6F6', testo: '#0B1E3F' },
  { id: 'bianco', nome: 'Bianco', hex: '#FFFFFF', testo: '#0B1E3F' },
]
export const COL = Object.fromEntries(COLORI.map((c) => [c.id, c]))

export const DIREZIONI = [
  { id: 'su', nome: 'Avanti', ang: 0 },
  { id: 'giu', nome: 'Indietro', ang: 180 },
  { id: 'sx', nome: 'Sinistra', ang: -90 },
  { id: 'dx', nome: 'Destra', ang: 90 },
  { id: 'su-sx', nome: 'Avanti sinistra', ang: -45 },
  { id: 'su-dx', nome: 'Avanti destra', ang: 45 },
  { id: 'giu-sx', nome: 'Indietro sinistra', ang: -135 },
  { id: 'giu-dx', nome: 'Indietro destra', ang: 135 },
]
export const DIR = Object.fromEntries(DIREZIONI.map((d) => [d.id, d]))

// Mezzo campo da tennis visto da dietro la linea di fondo: rete in alto,
// prima fila vicino alla rete 1-2-3 (sinistra, centro, destra), seconda fila a fondo campo 4-5-6
export const ZONE_GRIGLIA = [1, 2, 3, 4, 5, 6]

export const FORME = [
  { id: 'cerchio', nome: 'Cerchio' },
  { id: 'quadrato', nome: 'Quadrato' },
  { id: 'triangolo', nome: 'Triangolo' },
  { id: 'stella', nome: 'Stella' },
  { id: 'rombo', nome: 'Rombo' },
  { id: 'croce', nome: 'Croce' },
]
export const FOR = Object.fromEntries(FORME.map((f) => [f.id, f]))

export const LETTERE = 'ABCDEFGHILMNOPRSTUVZ'.split('')

export const MODI = [
  { id: 'misto', gruppo: 'mix', nome: 'Mix di stimoli', desc: 'Scegli tu cosa mescolare: frecce, colori, zone, numeri, Go/No-Go, Stroop, periferica, voce' },
  { id: 'colori', gruppo: 'reattivita', nome: 'Colori', desc: "Ogni colore è un'azione" },
  { id: 'frecce', gruppo: 'reattivita', nome: 'Frecce', desc: 'Direzione dello spostamento' },
  { id: 'zone', gruppo: 'reattivita', nome: 'Zone del campo', desc: 'Zone 1-6 sul campo da tennis' },
  { id: 'simboli', gruppo: 'reattivita', nome: 'Numeri e simboli', desc: 'Numeri, lettere o forme' },
  { id: 'gonogo', gruppo: 'frontali', nome: 'Go / No-Go', desc: 'Reagisci solo al segnale giusto' },
  { id: 'stroop', gruppo: 'frontali', nome: 'Stroop', desc: 'Conta il colore, non la parola' },
  { id: 'memoria', gruppo: 'frontali', nome: 'Memoria di sequenza', desc: 'Guarda, ricorda, esegui' },
  { id: 'periferica', gruppo: 'percezione', nome: 'Visione periferica', desc: 'Stimoli ai bordi, sguardo al centro' },
  { id: 'audio', gruppo: 'percezione', nome: 'Solo audio', desc: 'Comandi sonori, senza guardare' },
]
export const MOD = Object.fromEntries(MODI.map((m) => [m.id, m]))

export const SUONI = [
  { id: 'off', nome: 'Muto' },
  { id: 'beep', nome: 'Beep' },
  { id: 'toni', nome: 'Toni' },
  { id: 'voce', nome: 'Voce' },
  { id: 'voce_beep', nome: 'Voce + beep' },
]

export const DEFAULT = {
  modo: 'colori',
  promemoria: '', // regola ricordata durante il conto alla rovescia
  // stimoli
  mix: ['frecce', 'colori', 'zone'], // tipi mescolati nel Mix di stimoli
  colori: ['rosso', 'blu', 'giallo', 'verde'],
  azioni: {},
  direzioni: ['sx', 'dx', 'su-sx', 'su-dx'],
  frecciaColori: ['giallo'],
  zone: [1, 3, 4, 6],
  zonaColore: 'giallo',
  simboliTipo: 'numeri',
  numMax: 6,
  lettereNum: 6,
  forme: ['cerchio', 'quadrato', 'triangolo', 'stella'],
  simboloColori: ['bianco'],
  goColori: ['verde'],
  nogoColori: ['rosso'],
  nogoPerc: 30,
  durataNogo: 0, // 0 = come gli altri stimoli
  stroopColori: ['rosso', 'blu', 'giallo', 'verde'],
  stroopCongruenti: 25,
  perifColori: ['giallo', 'rosso'],
  perifDim: 'M',
  memoriaFonte: 'zone',
  memoriaLung: 3,
  esecuzione: 6,
  audioFonte: 'frecce',
  audioMostra: false,
  conflitto: 0,
  // visualizzazione
  visual: 'pieno',
  posizione: 'centro',
  dimensione: 'M',
  sfondo: 'scuro',
  mostraAzione: true,
  mostraTesto: false,
  // suono
  suono: 'beep',
  volume: 0.8,
  preavviso: false,
  fischio: true,
  conteggio: true,
  vibrazione: false,
  // frecce: al contrario e mescolate ai colori
  inversoPerc: 0,
  misti: false,
  // tempi
  durataSerie: 30, // secondi di ogni serie
  intMin: 1, // intervallo tra la fine di uno stimolo e il successivo
  intMax: 2,
  durata: 0.8, // comparsa: quanto resta visibile lo stimolo
  stimoli: 10,
  serie: 3,
  recupero: 30,
  countdown: 3,
  noRipetizioni: true,
  // risposta e schermo
  risposta: 'nessuna',
  hud: true,
  schermoIntero: true,
}

const TEMPI_PRONTI = { durataSerie: 30, durata: 1, intMin: 1.2, intMax: 1.2, serie: 3, recupero: 30, countdown: 3, suono: 'off' }

// Allenamento veloce: si tocca e parte (volendo si modificano)
export const VELOCI = [
  {
    id: 'frecce',
    nome: 'Frecce: tutte le direzioni',
    desc: '8 direzioni. Ogni freccia indica dove spostarsi.',
    imp: { ...TEMPI_PRONTI, promemoria: 'Vai dove indica la freccia', modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'] },
  },
  {
    id: 'frecce-colori',
    nome: 'Frecce e colori: mani e piedi',
    desc: '8 frecce e 4 colori (rosso, blu, giallo, verde) mescolati. FRECCIA = tocca con la MANO il cono nella direzione indicata. COLORE = tocca con il PIEDE il cono di quel colore.',
    imp: { ...TEMPI_PRONTI, promemoria: 'Freccia: tocca con la mano. Colore: tocca con il piede', modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'], misti: true, colori: ['rosso', 'blu', 'giallo', 'verde'], visual: 'pieno', mostraAzione: false },
  },
  {
    id: 'verde-rossa',
    nome: 'Freccia verde o rossa',
    desc: 'Freccia VERDE = vai dove indica. Freccia ROSSA = vai dalla parte opposta.',
    imp: { ...TEMPI_PRONTI, modo: 'frecce', direzioni: ['su', 'giu', 'sx', 'dx', 'su-sx', 'su-dx', 'giu-sx', 'giu-dx'], inversoPerc: 50, promemoria: 'Verde: vai dove indica. Rossa: dalla parte opposta' },
  },
]

// Esercizi per il tennis: si aprono con una proposta di impostazioni
const T = { durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2.5, serie: 4, recupero: 40 }
export const TENNIS = [
  {
    id: 'risposta',
    nome: 'Risposta al servizio',
    desc: 'Frecce a sinistra, a destra e in avanti in diagonale: split step, spostamento e appoggio per la risposta.',
    imp: { promemoria: 'Split step, poi vai dove indica la freccia', ...T, modo: 'frecce', direzioni: ['sx', 'dx', 'su-sx', 'su-dx'], frecciaColori: ['giallo'], suono: 'beep', intMax: 2 },
  },
  {
    id: 'servizio',
    nome: 'Leggi il servizio: esterno, corpo, T',
    desc: 'Tre colori = tre direzioni del servizio avversario. Split step e primo passo verso la palla.',
    imp: { promemoria: 'Split step, poi parti verso il servizio',
      ...T, modo: 'colori', colori: ['blu', 'giallo', 'rosso'], azioni: { blu: 'Esterno', giallo: 'Al corpo', rosso: 'Al T' },
      visual: 'pieno', mostraAzione: true, suono: 'off', durataSerie: 25, recupero: 45,
    },
  },
  {
    id: 'dritto-rovescio',
    nome: 'Dritto o rovescio',
    desc: 'GIALLO = dritto, BLU = rovescio: giro delle spalle e colpo simulato (shadow) dalla parte giusta.',
    imp: { promemoria: 'Giallo: dritto. Blu: rovescio',
      ...T, modo: 'colori', colori: ['giallo', 'blu'], azioni: { giallo: 'Dritto', blu: 'Rovescio' },
      visual: 'pieno', mostraAzione: true, suono: 'off', intMax: 2, serie: 4, recupero: 40,
    },
  },
  {
    id: 'copertura',
    nome: 'Copertura del campo: zone 1-6',
    desc: 'Si accende una zona del campo e la voce la chiama: raggiungila, simula il colpo e torna al centro.',
    imp: { promemoria: 'Vai nella zona, simula il colpo, torna al centro', ...T, modo: 'zone', zone: [1, 2, 3, 4, 5, 6], zonaColore: 'giallo', suono: 'voce', serie: 3, recupero: 45 },
  },
  {
    id: 'fondo',
    nome: 'Spostamento laterale da fondo',
    desc: 'Frecce a sinistra, a destra e indietro in diagonale: passi laterali, incrociati e recupero a centro.',
    imp: { promemoria: 'Passi laterali, poi recupera il centro', ...T, modo: 'frecce', direzioni: ['sx', 'dx', 'giu-sx', 'giu-dx'], frecciaColori: ['giallo'], suono: 'beep', intMax: 2 },
  },
  {
    id: 'attacca',
    nome: 'Attacca o resta',
    desc: 'VERDE = attacca e vai a rete, ROSSO = resta a fondo campo. Decidi in un attimo.',
    imp: { promemoria: 'Verde: attacca. Rosso: resta',
      ...T, modo: 'gonogo', goColori: ['verde'], nogoColori: ['rosso'], nogoPerc: 50, durataNogo: 0,
      azioni: { verde: 'Attacca', rosso: 'Resta' }, visual: 'pieno', mostraAzione: true, suono: 'off', serie: 3,
    },
  },
  {
    id: 'smorzata',
    nome: 'Smorzata o pallonetto',
    desc: 'VERDE = smorzata, corri avanti. VIOLA = pallonetto, arretra di lato. Primo passo esplosivo.',
    imp: { promemoria: 'Verde: smorzata, avanti. Viola: pallonetto, indietro',
      ...T, modo: 'colori', colori: ['verde', 'viola'], azioni: { verde: 'Smorzata', viola: 'Pallonetto' },
      visual: 'pieno', mostraAzione: true, suono: 'off', intMin: 1.5, intMax: 3, serie: 3, recupero: 45,
    },
  },
  {
    id: 'audio',
    nome: 'Spalle al campo: solo voce',
    desc: 'Comandi di direzione a voce, telefono alle spalle: si ascolta e si parte senza guardare.',
    imp: { promemoria: 'Spalle al telefono: ascolta e parti', ...T, modo: 'audio', audioFonte: 'frecce', direzioni: ['sx', 'dx', 'su', 'giu'], suono: 'voce', serie: 3, recupero: 30 },
  },
  {
    id: 'reazione',
    nome: 'Tempo di reazione: solo giallo',
    desc: 'Tocca lo schermo SOLO quando diventa GIALLO. Gli altri colori passano veloci: non toccarli.',
    imp: { promemoria: 'Tocca solo quando diventa giallo',
      modo: 'gonogo', goColori: ['giallo'], nogoColori: ['rosso', 'blu', 'verde', 'viola'], nogoPerc: 50, durataNogo: 0.35,
      azioni: {}, mostraAzione: false, visual: 'pieno', suono: 'off', durataSerie: 30, durata: 0.8, intMin: 1, intMax: 2.5,
      serie: 2, recupero: 20, risposta: 'tocco',
    },
  },
]

// Secondi di una sequenza da ricordare (comparsa degli elementi + tempo per eseguire)
export function cicloMemoria(imp) {
  return imp.memoriaLung * (imp.durata + 0.3) + imp.esecuzione
}

// Quanti stimoli in una serie (circa, se l'intervallo varia)
export function numeroStimoli(imp) {
  const passo = (imp.modo === 'memoria' ? cicloMemoria(imp) : imp.durata) + (imp.intMin + imp.intMax) / 2
  const primo = imp.modo === 'memoria' ? cicloMemoria(imp) : 0.2
  if (imp.durataSerie - 0.3 < primo) return 0
  return Math.max(1, Math.floor((imp.durataSerie - 0.3 - primo) / passo) + 1)
}

// Tipi che si possono mescolare nel Mix (la memoria di sequenza no: ha un ritmo tutto suo)
export const TIPI_MIX = ['frecce', 'colori', 'zone', 'simboli', 'gonogo', 'stroop', 'periferica', 'audio']

export function problema(imp) {
  if (imp.modo === 'misto' && !imp.mix.length) return 'Scegli almeno un tipo di stimolo da mescolare.'
  if (numeroStimoli(imp) < 1) {
    return imp.modo === 'memoria'
      ? `Una sequenza dura circa ${Math.ceil(cicloMemoria(imp))} s: allunga la serie o accorcia la sequenza.`
      : 'La serie è troppo corta per questi tempi.'
  }
  return null
}

export function stimaDurata(imp) {
  return Math.round(imp.countdown + imp.serie * imp.durataSerie + (imp.serie - 1) * imp.recupero)
}

// ---------- Metronomo ----------
// Ogni battito di un gruppo ha il suo suono e, se serve, una parola:
// ALTO = il suono scelto (click, beep o legno), DIVERSO = battito di mani, MUTO = nessun suono.
export const LIVELLI_METRO = [
  { id: 'alto', nome: 'Alto' },
  { id: 'diverso', nome: 'Diverso' },
  { id: 'muto', nome: 'Muto' },
]
const B = (s, p = '') => ({ s, p })
export function patternBase(n) {
  return Array.from({ length: n }, (_, i) => B(n > 1 && i === 0 ? 'diverso' : 'alto'))
}

export const MET_DEFAULT = {
  bpm: 120, // battiti al minuto
  gruppo: 4, // battiti in un gruppo (1 = tutti uguali)
  pattern: patternBase(4),
  doppio: false, // doppio tempo: un colpo in più a metà di ogni battito
  durataSerie: 30, // 0 = libera, fino a Stop
  serie: 4,
  recupero: 45,
  aumento: 0, // BPM in più a ogni serie
  countdown: 3,
  suonoM: 'click',
  volume: 0.9,
  lampo: true,
  vibrazione: false,
  schermoIntero: true,
}

const UNO = { gruppo: 1, pattern: [B('alto')] }
const SC = { durataSerie: 20, serie: 5, recupero: 40, aumento: 5, ...UNO }
const PR = { durataSerie: 30, serie: 4, recupero: 30, aumento: 5, ...UNO }

// Esercizi a tempo di metronomo già impostati: si toccano e partono
export const METRONOMO = [
  {
    id: 'run', gruppo: 'scaletta',
    nome: 'Scaletta: un appoggio per quadrato',
    desc: 'Corsa in avanti, un piede in ogni quadrato: un appoggio a ogni battito.',
    imp: { ...SC, bpm: 160 },
  },
  {
    id: 'due-dentro', gruppo: 'scaletta',
    nome: 'Scaletta: due appoggi dentro',
    desc: 'Tutti e due i piedi in ogni quadrato: un appoggio a ogni battito.',
    imp: { ...SC, bpm: 180 },
  },
  {
    id: 'laterale', gruppo: 'scaletta',
    nome: 'Scaletta laterale: dentro-dentro-fuori-fuori',
    desc: 'Di fianco alla scaletta. Suono ALTO = i due appoggi dentro, suono DIVERSO (battito di mani) = i due appoggi fuori.',
    imp: { ...SC, bpm: 150, gruppo: 4, pattern: [B('alto'), B('alto'), B('diverso'), B('diverso')] },
  },
  {
    id: 'ickey', gruppo: 'scaletta',
    nome: 'Scaletta: Ickey shuffle',
    desc: 'Dentro-dentro-fuori, alternando il lato. Suono ALTO = i due appoggi dentro, suono DIVERSO = fuori.',
    imp: { ...SC, bpm: 150, gruppo: 3, pattern: [B('alto'), B('alto'), B('diverso')] },
  },
  {
    id: 'crossover', gruppo: 'scaletta',
    nome: 'Scaletta: passo incrociato',
    desc: 'Di lato. Suono ALTO = il piede esterno incrocia davanti ed entra, suono DIVERSO = l\u2019altro piede esce.',
    imp: { ...SC, bpm: 130, gruppo: 2, pattern: [B('alto'), B('diverso')] },
  },
  {
    id: 'saltelli', gruppo: 'scaletta',
    nome: 'Scaletta: saltelli dentro e fuori',
    desc: 'Piedi pari. Suono ALTO = salto dentro il quadrato, suono DIVERSO = salto fuori a gambe divaricate.',
    imp: { ...SC, bpm: 120, gruppo: 2, pattern: [B('alto', 'Dentro'), B('diverso', 'Fuori')] },
  },
  {
    id: 'piatto', gruppo: 'racchetta',
    nome: 'Palleggio sul piatto corde',
    desc: 'Pallina verso l\u2019alto sul piatto corde: un colpo a ogni battito, altezza sempre uguale.',
    imp: { ...PR, bpm: 70 },
  },
  {
    id: 'terra', gruppo: 'racchetta',
    nome: 'Palleggio a terra con la racchetta',
    desc: 'Pallina spinta verso terra con le corde: un colpo a ogni battito, ginocchia piegate.',
    imp: { ...PR, bpm: 80 },
  },
  {
    id: 'alternato', gruppo: 'racchetta',
    nome: 'Palleggio alternato: dritto e rovescio del piatto',
    desc: 'Verso l\u2019alto, girando la racchetta a ogni colpo. Suono ALTO = faccia del dritto, suono DIVERSO = faccia del rovescio.',
    imp: { ...PR, bpm: 66, gruppo: 2, pattern: [B('alto', 'Dritto'), B('diverso', 'Rovescio')] },
  },
  {
    id: 'muro', gruppo: 'racchetta',
    nome: 'Volée al muro a tempo',
    desc: 'A 2-3 metri dal muro, volée senza far cadere la pallina: un colpo a ogni battito.',
    imp: { ...PR, bpm: 60 },
  },
  {
    id: 'shadow', gruppo: 'racchetta',
    nome: 'Shadow tennis a tempo',
    desc: 'Racchetta in mano. Suono ALTO = split step, due battiti muti = passi di aggiustamento, suono DIVERSO = colpo simulato.',
    imp: {
      ...PR, bpm: 96, gruppo: 4, pattern: [B('alto', 'Split'), B('muto'), B('muto'), B('diverso', 'Colpo')],
      durataSerie: 40, recupero: 40, aumento: 4,
    },
  },
]
export const GRUPPI_METRO = [
  { id: 'scaletta', nome: 'Corpo libero con la scaletta' },
  { id: 'racchetta', nome: 'Palline e racchetta' },
]

export function stimaMetronomo(m) {
  if (!m.durataSerie) return null
  return Math.round(m.countdown + m.serie * m.durataSerie + (m.serie - 1) * m.recupero)
}
