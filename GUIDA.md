# Visual Training Tennis · Circolo Tennis Scaligero

Web app per smartphone di visual training per il tennis, rifatta dalla versione pallavolo (mrandrea2/arena-visual-training).
React 18 + Vite 4, una sola pagina, nessun server. **Nessun dato salvato** (niente localStorage né cookie). Firma solo «Preparatori CT Scaligero».

## Home
1. **Allenamento veloce** (con play): stimolo visibile 1", intervallo 1,2" tra uno stimolo e l'altro, serie 30", 3 serie, pausa 30".
2. **Esercizi di tennis** (Imposta ›): risposta al servizio, leggi il servizio (esterno/corpo/T), dritto o rovescio, copertura del campo 1-6, spostamento laterale da fondo, attacca o resta, smorzata o pallonetto, spalle al campo, tempo di reazione.
3. **Metronomo · esercizi pronti** (con play): scaletta (corpo libero) e palline e racchetta.
4. **Metronomo manuale**: BPM 30-240, «Tocca il ritmo», gruppo di 1-8 battiti con suono per ogni gesto (alto = click/beep/legno, diverso = battito di mani, muto), serie a tempo o libera, recupero, aumento di BPM a ogni serie, BPM ±5 anche durante l'esercizio.
5. **Funzioni cognitive**: 5 giochi (SART, Flanker, Stroop, cambio di compito, N-back) con testi «In campo» del tennis.
6. **Crea il tuo esercizio**: tutte le modalità; le zone sono sul mezzo campo da tennis (1-2-3 vicino alla rete, 4-5-6 a fondo).

## File principali
| File | Contenuto |
| --- | --- |
| `src/data.js` | zone del campo, VELOCI (pronti), TENNIS, METRONOMO e MET_DEFAULT |
| `src/metronomo.js` | motore del metronomo (colpi programmati sul clock audio) |
| `src/components/Metronomo.jsx` | impostazioni, schermo e fine del metronomo |
| `src/components/Stimolo.jsx` | disegno del campo da tennis |
| `src/styles.css` | verde #06281A e giallo pallina #EEE300 (logo CTS) |

## Pubblicazione
Andrea crea il repository vuoto su GitHub, Claude carica il codice; poi una sola volta su Vercel: `vercel.com/new/import?s=https://github.com/mrandrea2/NOME-REPO` → Deploy.

## Installare l'app
Tasto «Installa l'app» in home: su Android/Chrome apre l'installazione, su iPhone mostra i passaggi (Safari → Condividi → Aggiungi alla schermata Home).

## Risultati dei giochi
Grafico «Velocità nel tempo»: tempo di reazione di ogni tocco giusto, andamento (media di 5 tocchi), errori e tocco subito dopo un errore. Sotto: primo terzo contro ultimo terzo (calo o crescita, soglia 25 ms), velocità dopo un errore rispetto a dopo una risposta giusta, errori di fila.
Stroop: confronto parola e colore uguali / diversi (tempo, precisione), costo del trucco in ms e %, errori in cui si è seguita la parola, trucco dopo trucco (adattamento), costo nella prima e seconda metà.

## Mix di stimoli
In «Crea il tuo esercizio», prima scheda: si scelgono i tipi da mescolare (frecce, colori, zone, numeri e simboli, Go/No-Go, Stroop, periferica, solo voce) e ognuno ha le sue impostazioni; a ogni comparsa se ne pesca uno a caso. Con risposta al tocco i risultati mostrano il tempo medio per tipo.

## Home (dal 20/12)
Banner luminoso «Metronomo» in alto (e in fondo) che apre la pagina del metronomo (manuale + esercizi pronti). Sezioni: 1 Allenamento veloce, 2 Crea il tuo mix (Mix + modalità singole), 3 Funzioni cognitive, 4 Esercizi specifici di tennis. Esercizio veloce 2: frecce = mano, colori = piede.
