# Visual Training Tennis · Circolo Tennis Scaligero

Web app per smartphone di visual training per il tennis. React 18 + Vite 4, una sola pagina, nessun server.
**Nessun dato salvato** (niente localStorage né cookie): impostazioni, risultati e record restano in memoria finché l'app è aperta. Nessun link esterno. Firma «A cura dei preparatori del Circolo Tennis Scaligero», in `Pezzi.jsx`.

La versione precedente (20 dicembre 2026) è nel ramo `versione-20-dicembre`.

## L'idea
La home è un campo da tennis. In alto la tua metà con i tre esercizi veloci, a bordo rete il tabellone luminoso del metronomo, in basso la metà dell'avversario (partita simulata). Poi, fuori campo: mix, allenamento cognitivo, esercizi di tennis.
Regola grafica: solo righe dritte e palle rotonde. La pallina con il play fa partire subito, il testo sottolineato apre le impostazioni. Il colore dell'app è quello della superficie scelta (terra, cemento, erba).

## Contenuti
1. **Allenamento veloce**: 3 esercizi con le frecce. Stimolo 1", intervallo 1,2", serie 30", 3 serie, pausa 30".
2. **Crea il tuo mix**: 8 tipi di stimolo come palline in un cesto. Una pallina sola = solo quello. A parte «Memoria di sequenza».
3. **Allenamento cognitivo**
   - Nati dal tennis: Dentro o fuori, Dove va il servizio?, Tempo d'impatto, Punteggio a mente. La difficoltà si adatta (due giuste di fila = più difficile, un errore = più facile).
   - Test classici: SART, Flanker, Stroop, cambio di compito, N-back, con grafico della velocità nel tempo e analisi dello Stroop.
4. **Esercizi di tennis**, divisi nelle cinque situazioni di gioco FITP (servizio, risposta, da fondo, io a rete, lui a rete) più la reattività.
   - Sul campo animato: servizio + 1, servizio e volée, risposta + 1, tergicristallo, diagonale poi lungolinea, aperture di campo, attacco e volée, riflessi a rete, passante, smorzata e pallonetto.
   - Con stimoli: i 9 esercizi già presenti (risposta, leggi il servizio, dritto o rovescio, copertura...).
   - Split step misurato: telefono in tasca, il sensore di movimento misura quando si atterra rispetto al colpo.
5. **Partita simulata**: punteggio vero, chi serve, recuperi tra i punti (10-25"), cambio campo, guida in 4 fasi tra un punto e l'altro, arbitro a voce, resoconto finale con mappa dei rimbalzi. L'esito del punto è simulato: il preparatore può correggerlo con «Il punto era suo / mio».
6. **Metronomo** (anche a doppio tempo, attivabile mentre suona: due colpi per battito, il suono diverso resta sul battito): manuale + 11 esercizi pronti (scaletta, palline e racchetta). Suoni: click, beep, legno o racchetta; «diverso» = battito di mani.

Mano, livello e superficie si scelgono in alto nella home e valgono per partita, esercizi sul campo e giochi.

## Ritmi usati
| Livello | Dal suo colpo al tuo | Servizio-risposta |
| --- | --- | --- |
| Scuola tennis | 2,1 s | 1,4 s |
| Agonisti | 1,7 s | 1,05 s |
| Pro | 1,35 s | 0,82 s |

Sulla terra +7%, sull'erba -8%. Si cambiano in `LIVELLI` (`src/scena/scambi.js`) e `SUPERFICI` (`src/scena/campo3d.js`).

## File principali
| File | Contenuto |
| --- | --- |
| `src/App.jsx` | navigazione, avvio degli esercizi, link diretti |
| `src/components/Home.jsx` | la home a forma di campo |
| `src/situazioni.js` | partita, esercizi sul campo, situazioni, stime di durata |
| `src/partita.js` | motore: punteggio, recuperi, serie, rotazione dei giocatori |
| `src/scena/` | campo in prospettiva, giocatori, scambi e disegno di ogni fotogramma |
| `src/components/Campo.jsx` | impostazioni, schermo e resoconto di partita ed esercizi |
| `src/giochiTennis.js`, `src/components/GiocoTennis.jsx` | i quattro giochi da tennista |
| `src/splitstep.js`, `src/components/SplitStep.jsx` | split step misurato |
| `src/data.js`, `src/motore.js` | stimoli: veloci, mix, 9 esercizi, preset del metronomo |
| `src/audio.js` | tutti i suoni (sintetizzati, nessun file) |
| `public/sw.js` | copia dell'app sul telefono per usarla senza rete |

## Link diretti
`?campo=partita` (o l'id di un esercizio sul campo, o `split`), `?esercizio=risposta`, `?modo=colori`, `?gioco=dentro`, `?metronomo=1`. Aprono le impostazioni: per partire si tocca Avvia.

## Pubblicazione
Ogni modifica sul ramo `main` viene pubblicata da Vercel su cts-visual-training.vercel.app.
Se si cambiano i file in `public/`, aumentare il numero di `CACHE` in `public/sw.js`.

## Fonti
- Split step: Mecheri e colleghi, Journal of Sports Sciences, 2019 (atterraggio 152 ± 25 ms dopo il colpo).
- Durata di scambi e colpi: meta-analisi sul singolare maschile, Sports Medicine, 2023. Tempi servizio-risposta per età: dati FITP.
- Recuperi: Regole del tennis ITF 2026, regola 29. Fasi tra i punti: Jim Loehr.
- Chiamate sulla riga: Whitney e colleghi, Current Biology, 2008.
- Lettura del servizio: Farrow, Abernethy e Jackson, Motor Control, 2005.
- Tempo d'impatto: Williams, Katene e Fleming, Research Quarterly for Exercise and Sport, 2002.
- Memoria del punteggio: Morris e Jones, British Journal of Psychology, 1990.
