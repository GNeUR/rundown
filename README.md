# Rundown

*[English version](README.en.md)*

Rundown è un'app gratuita per seguire il baseball italiano: quando gioca la tua squadra, dove, e com'è finita.

> **Prototipo non ufficiale.** Rundown è fatta da semplici appassionati di baseball. Non è un'app della FIBS e non è collegata, approvata o sponsorizzata dalla FIBS, dalla WBSC o dalle società sportive.

<p>
<img src="docs/screenshots/team.png" width="230" alt="Prossima partita della squadra, con data, ora e campo">
<img src="docs/screenshots/results.png" width="230" alt="Risultati di tutto il girone">
<img src="docs/screenshots/table.png" width="230" alt="Classifica del girone">
<img src="docs/screenshots/team-dark.png" width="230" alt="La stessa schermata con il tema scuro">
</p>

## Cosa contiene il prototipo

Il prototipo ripercorre la stagione **2026** di tutta Italia: **Serie A Gold, Serie A Silver, Serie B e Serie C**, con tutti i 19 gironi e le fasi finali. La stagione è finita: con le frecce in alto si avanza giorno per giorno, come se fosse in corso. Non mostra partite attuali.

## Come funziona

- **Prima apertura:** scegli la tua squadra, cercandola per nome oppure per serie e girone.
- **Squadra:** la prossima partita con data, ora e campo, le indicazioni stradali, l'aggiunta al calendario, gli ultimi risultati della tua squadra e la classifica del girone.
- **Partite:** quelle in programma e i risultati, della tua squadra o di qualsiasi serie e girone. Toccando una partita vedi i precedenti in stagione.
- **Classifica:** la situazione di ogni girone nel giorno scelto. Toccando una squadra vedi la sua stagione e puoi iniziare a seguirla.
- **Cosa viene dopo:** appena finisce il girone, l'app dice se la squadra va ai playoff o ai playout, contro chi e in che data secondo il regolamento, anche prima del calendario ufficiale. A stagione finita c'è il riepilogo completo.
- **Fasi finali:** in Classifica, come funzionano playoff e playout, tutte le sfide, chi sale e chi scende. Ogni partita dice che fase è e cosa succede a chi vince o perde. Le regole del 2026 sono in `rules.js`, copiate dal regolamento FIBS.
- **Riepilogo della stagione:** a stagione finita rivedi il cammino della tua squadra e, scegliendo Tutta Italia, le sfide, le promozioni e le retrocessioni di ogni serie.
- **Avvisi:** promemoria il giorno prima, risultati e cambi di programma, anche come notifiche sul telefono. Le novità che arrivano insieme stanno in una sola notifica.
- **Opzioni:** squadra, lingua (italiano o inglese), tema (sistema, chiaro o scuro) e loghi.

Dopo la prima apertura la serie della tua squadra si vede anche senza connessione.

## Installazione su Android

1. Apri la pagina dell'app con Chrome.
2. Nel menu ⋮ scegli **Aggiungi a schermata Home**, poi **Installa**.
3. Per le notifiche, apri **Avvisi** e tocca **Attiva le notifiche**.

## Privacy

- Nessun account, nessuna pubblicità, nessuna statistica d'uso, nessun cookie.
- Squadra, lingua e altre preferenze restano sul tuo dispositivo e non vengono inviate a nessuno.
- Le notifiche sono create dal telefono: nessun server conserva un identificativo del dispositivo.
- I loghi delle squadre vengono scaricati da `static.wbsc.org`. Come per ogni immagine sul web, quel sito vede l'indirizzo IP di chi la scarica. Puoi spegnerli nelle opzioni.
- "Portami lì" e "Aggiungi al calendario" aprono Google Maps e Google Calendar solo quando li tocchi, inviando a Google i dati della partita.
- Chi ospita la pagina (per esempio GitHub Pages) può registrare gli indirizzi IP dei visitatori, come ogni sito web.

## Dati

Calendario e risultati provengono da [fibs.it](https://www.fibs.it). La classifica finale è quella ufficiale; quelle dei giorni precedenti sono ricostruite dai risultati solo per questa simulazione, perché la FIBS pubblica solo la classifica attuale.

I dati possono contenere errori o non essere aggiornati. **Fa sempre fede il sito della FIBS**: controllalo prima di metterti in viaggio.

## Licenze e marchi

- **Codice:** Copyright (C) 2026 GNeUR, licenza [GNU GPL versione 3 o successiva](LICENSE). Il programma è distribuito senza alcuna garanzia.
- **Dati delle partite:** fonte FIBS, licenza [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it), uso non commerciale. Dettagli e modifiche in [data/LICENSE.txt](data/LICENSE.txt).
- **Caratteri:** Figtree e Big Shoulders, SIL Open Font License (testi nella cartella `fonts`).
- **Nomi e loghi** di FIBS, WBSC e società appartengono ai rispettivi proprietari. Servono solo a riconoscere le squadre e non sono inclusi nei file del progetto.

Se rappresenti una società o la federazione e vuoi una correzione o la rimozione di un contenuto, apri una segnalazione nella sezione **Issues**.
