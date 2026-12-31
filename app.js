/* Rundown - page.
   Copyright (C) 2026 GNeUR. This program is free software: you can redistribute it and/or modify it under the terms of the
   GNU General Public License as published by the Free Software Foundation, either version 3 of the
   License, or (at your option) any later version. It comes with ABSOLUTELY NO WARRANTY.
   See the LICENSE file or <https://www.gnu.org/licenses/>.
   SPDX-License-Identifier: GPL-3.0-or-later */
{
const L = Logic, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const VERSION = '0.15.1';

const TXT = {
  it: { home: 'Squadra', yearOver: y => `Stagione ${y} finita`, seeYou: y => `Ci vediamo nel ${y}! Siamo in attesa del calendario FIBS, quando esce lo trovi qui.`, goesOn: l => `La ${l} però non è finita e ci sono ancora sfide da seguire.`, recapLink: y => `Rivedi tutta la stagione ${y}`, recap: y => `Riepilogo ${y}`, recapTeam: 'La tua stagione', recapOpen: l => `La ${l} è ancora in corso. Qui trovi quello che è già successo.`, back: 'Indietro', recapLeague: l => `Com’è finita la ${l}`,
    ending: { title: () => 'Campioni d’Italia!', up: (r, to) => `Promozione in ${to}, conquistata contro ${r}. Che stagione!`, safe: r => `Salvezza conquistata ai playout contro ${r}.`, down: (r, to) => r ? `Retrocessione in ${to} dopo i playout contro ${r}. Si riparte da qui.` : `Retrocessione in ${to}. Si riparte da qui.`, out: { quarter: r => `Il cammino si è fermato ai quarti di finale, contro ${r}.`, semi: r => `Il cammino si è fermato in semifinale, contro ${r}.`, final: r => `Arrivata fino alla finale, persa contro ${r}.`, series: r => `Arrivata fino alla finale scudetto, persa contro ${r}.`, promo: r => `Arrivata ai playoff promozione, persi contro ${r}.`, playoff: r => `Arrivata ai playoff promozione, persi contro ${r}.` } }, overSeason: 'Stagione finita', overRegular: 'Stagione regolare finita', overTip: 'Quando esce il calendario della prossima stagione lo trovi qui.', overStay: 'Per questa squadra la stagione finisce qui, senza playoff né playout.', overSkipped: 'È un posto che porta alle fasi finali, ma nel calendario FIBS al suo posto c’è un’altra squadra.', waitTip: (n, g, d) => `${n} ha giocato tutte le sue partite, ma nel ${g} si gioca ancora ${d}. Il posto finale si saprà solo allora.`, tieTip: (n, p, g) => `${n} è al ${p}° posto nel ${g} a pari merito con un’altra squadra. Chi passa lo decide la FIBS.`, notOfficial: 'Campi e orari arriveranno con il calendario ufficiale. Fino ad allora una rinuncia può cambiare le cose.', guessed: 'In questa prova il giorno in cui esce il calendario è una stima.', plan: 'Abbinamenti previsti dal regolamento', planGame: d => `La prima partita è prevista ${d}.`, undecided: 'non ancora decisa', wonThrough: (n, p) => `${n} ha vinto ${{ quarter: 'i quarti di finale', semi: 'la semifinale' }[p]}.`, nextFoe: r => r.length > 1 ? `Giocherà contro chi vince tra ${r[0]} e ${r[1]}.` : `Giocherà contro ${r[0]}.`, why: n => `Perché ${n}?`, notYetNext: 'Le squadre si conoscono quando finisce il turno prima.', groups: 'Gironi', seeFinals: 'Vedi le fasi finali', soFar: 'Già deciso', ifNeeded: 'solo se serve', bestOf: n => `Al meglio delle ${n} partite`, wonGames: 'partite vinte', howTitle: 'Come funziona', earnedUp: to => `Promozione in ${to}`, earnedDown: to => `Retrocessione in ${to}`, champ: 'Campione d’Italia', rulesSrc: 'Regolamento FIBS della stagione', onField: 'Promozioni e retrocessioni sono quelle decise sul campo. Rinunce e ripescaggi possono cambiare le squadre iscritte l’anno dopo.', notYet: 'Le squadre si conoscono alla fine della stagione regolare.', ifWin: 'Se vince', ifLose: 'Se perde', series_: 'La sfida', winners: 'Chi vince', losers: 'Chi perde',
    leads: (n, a, b) => `${n} avanti ${a} a ${b}`, tied: (a, b) => a + b ? `In parità, ${a} a ${b}` : 'Ancora da iniziare', wonBy: (n, a, b) => `Vinta da ${n}, ${a} a ${b}`,
    dest: { next: { semi: 'va in semifinale', final: 'va in finale', series: 'va in finale scudetto' }, up: x => `sale in ${x}`, down: x => `scende in ${x}`, stay: x => `resta in ${x}`, title: 'è campione d’Italia' }, meets: r => r.length > 1 ? `, contro la vincente tra ${r[0]} e ${r[1]}` : r.length ? `, contro ${r[0]}` : '',
    fate: { playing: { quarter: 'Ai quarti di finale', semi: 'In semifinale', final: 'In finale', series: 'In finale scudetto', promo: 'Ai playoff promozione', playoff: 'Ai playoff promozione', playout: 'Ai playout salvezza' }, out: { quarter: 'Eliminata ai quarti', semi: 'Eliminata in semifinale', final: 'Finale persa', series: 'Finale scudetto persa', promo: 'Playoff persi', playoff: 'Playoff persi' }, safe: 'Salva ai playout' }, games: 'Partite', table: 'Classifica', news: 'Avvisi', settings: 'Opzioni', replay: 'Prova con la stagione 2026', prev: 'Giorno precedente', next: 'Giorno successivo', goGame: 'Vai alla prossima partita',
    today: 'oggi', tomorrow: 'domani', inDays: n => `tra ${n} giorni`, go: 'Portami lì', cal: 'Aggiungi al calendario', last: 'Ultimo risultato', lasts: 'Ultimi risultati', myTeam: 'La tua squadra', change: 'Cambia', full: 'Classifica', win: 'Vittoria', loss: 'Sconfitta', stopped: 'Interrotta', off: 'Non disputata', postponed: 'Rinviata',
    then: 'Dopo questa', noNext: 'Nessuna partita in programma', idle: n => `Per ora ${n} non ha partite in programma.`, idleOver: n => `La stagione di ${n} è finita.`, seeNext: 'Vedi cosa succede adesso', seeEnd: 'Vedi com’è andata', noNextTip: 'Quando esce il nuovo calendario lo trovi qui.', tabCalc: 'In questa simulazione la classifica è ricostruita dai risultati FIBS fino a questo giorno.', tabOff: 'Classifica ufficiale, come pubblicata su fibs.it.', logos: 'Loghi delle squadre', logosT: 'Vengono scaricati da static.wbsc.org, il sito che ospita le pagine FIBS. Se li spegni, l’app non contatta siti esterni.', site: 'Apri il calendario ufficiale FIBS', noLast: 'La stagione non è ancora iniziata.', place: (n, g) => `${n}° nel ${g}`, record: (w, l) => `${w} vinte, ${l} perse`,
    mine: 'La mia squadra', all: 'Tutta Italia', group: 'Girone', allGroups: 'Tutti i gironi', finals: 'Fasi finali', which: 'Cosa vuoi vedere?', more: 'Mostra altre partite', search: 'Cerca una squadra', none: 'Nessuna squadra con questo nome.', follow: 'Segui questa squadra', following: 'È la tua squadra', welcome: 'Quale squadra segui?', welcomeT: 'Vedrai subito le sue partite. Puoi cambiarla quando vuoi e guardare anche tutte le altre.', loading: 'Carico le partite…', innings: n => `${n} inning`, noTable: 'La classifica arriva con le prime partite.', played: 'Risultati', coming: 'In programma', allRes: 'Tutti i risultati', noPlayed: 'Nessun risultato ancora.', theme: 'Tema', system: 'Sistema', light: 'Chiaro', dark: 'Scuro', regular: 'Stagione regolare', quarter: 'Quarti di finale', semi: 'Semifinali', final: 'Finali', series: 'Finale scudetto (Italian Baseball Series)', promo: 'Playoff promozione', playoff: 'Playoff promozione', playout: 'Playout salvezza', w: 'V', l: 'P', pct: 'Media', gb: 'Dist.', gbTip: 'V sono le partite vinte, P le perse e Dist. il distacco dalla prima, contato in partite. Le partite interrotte non contano.',
    h2h: 'Precedenti in stagione', noH2h: 'Nessun precedente in questa stagione.', close: 'Chiudi', choose: 'Scegli la tua squadra', lang: 'Lingua', nTitle: 'Notifiche sul telefono', soon: 'Partita in arrivo (il giorno prima)', result: 'Risultato finale', moved: 'Rinvii e cambi di orario o campo',
    nOn: 'Attiva le notifiche', nTest: 'Invia una notifica di prova', nInstall: 'Le notifiche funzionano quando l’app è installata sul telefono. Qui le vedi come messaggi in basso.', nDenied: 'Le notifiche sono bloccate. Riattivale nelle impostazioni del telefono, alla voce Rundown.', nReplay: 'In questa prova arrivano quando avanzi di giorno. Con la stagione vera, il telefono controlla da solo circa due volte al giorno.', nLive: 'Il telefono controlla da solo circa due volte al giorno, anche con l’app chiusa.', nNoBg: 'Questo browser non controlla in background, quindi gli avvisi arrivano quando apri l’app.',
    testT: 'Rundown è pronta', testB: 'Le notifiche funzionano su questo telefono.', empty: 'Ancora nessun avviso. Il primo arriva il giorno prima della partita.', ver: 'Versione', license: 'GNeUR, GPL-3.0 o successiva, senza garanzia', vLatest: 'È la più recente.', vNew: 'È uscita la', vCheck: 'Controllo aggiornamenti…', vOff: 'Senza connessione non posso controllare se è la più recente.', vGo: 'Aggiorna', vWait: 'Aggiornamento…', about: 'Informazioni', aboutT: 'App gratuita per appassionati, senza pubblicità e senza account. La squadra scelta resta su questo telefono. È un prototipo fatto da appassionati, non un’app ufficiale, e non è legata alla FIBS né alle società. I dati possono contenere errori, quindi fa fede il sito FIBS.', src: 'Dati di fibs.it aggiornati al', fail: 'Dati non disponibili. Controlla la connessione e riapri l’app.' },
  en: { home: 'Team', yearOver: y => `The ${y} season is over`, seeYou: y => `See you in ${y}! We are waiting for the new FIBS schedule, and you will find it here when it comes out.`, goesOn: l => `${l} is not over yet, and there are still playoffs to follow.`, recapLink: y => `Look back at the whole ${y} season`, recap: y => `${y} recap`, recapTeam: 'Your season', recapOpen: l => `${l} is still being played. Here is what has happened so far.`, back: 'Back', recapLeague: l => `How ${l} ended`,
    ending: { title: () => 'Champions of Italy!', up: (r, to) => `Promoted to ${to} after beating ${r}. What a season!`, safe: r => `They beat ${r} in the relegation playoffs and stay up.`, down: (r, to) => r ? `Relegated to ${to} after the playoffs against ${r}. Time to start again.` : `Relegated to ${to}. Time to start again.`, out: { quarter: r => `The run ended in the quarterfinals, against ${r}.`, semi: r => `The run ended in the semifinals, against ${r}.`, final: r => `They made it all the way to the final and lost to ${r}.`, series: r => `They made it all the way to the championship series and lost to ${r}.`, promo: r => `They reached the promotion playoffs and lost to ${r}.`, playoff: r => `They reached the promotion playoffs and lost to ${r}.` } }, overSeason: 'Season over', overRegular: 'Regular season over', overTip: 'Next season’s schedule will appear here once it is out.', overStay: 'The season ends here for this team, with no playoffs to play.', overSkipped: 'This place normally leads to the playoffs, but the FIBS schedule has another team instead.', waitTip: (n, g, d) => `${n} has played all its games, but ${g} goes on ${d}. We will know the final place then.`, tieTip: (n, p, g) => `${n} shares place number ${p} in ${g} with another team. FIBS decides who goes through.`, notOfficial: 'Fields and times will come with the official schedule. Until then things can change if a team pulls out.', guessed: 'In this replay we had to guess the day the schedule comes out.', plan: 'Who should meet, by the rules', planGame: d => `The first game is planned for ${d.replace(/^on /, '')}.`, undecided: 'not decided yet', wonThrough: (n, p) => `${n} won the ${{ quarter: 'quarterfinal', semi: 'semifinal' }[p]}.`, nextFoe: r => r.length > 1 ? `The next opponent is the winner between ${r[0]} and ${r[1]}.` : `The next opponent is ${r[0]}.`, why: n => `Why ${n}?`, notYetNext: 'We will know the teams when the round before is over.', groups: 'Groups', seeFinals: 'See the playoffs', soFar: 'Decided so far', ifNeeded: 'only if needed', bestOf: n => `Best of ${n} games`, wonGames: 'games won', howTitle: 'How it works', earnedUp: to => `Promoted to ${to}`, earnedDown: to => `Relegated to ${to}`, champ: 'Champions of Italy', rulesSrc: 'FIBS rules of the season', onField: 'These are the promotions and relegations decided on the field. Next year’s teams can still change if a club pulls out and another takes its place.', notYet: 'We will know the teams at the end of the regular season.', ifWin: 'If they win,', ifLose: 'If they lose,', series_: 'The series', winners: 'The winner', losers: 'The loser',
    leads: (n, a, b) => `${n} leads ${a}-${b}`, tied: (a, b) => a + b ? `Tied ${a}-${b}` : 'Not started yet', wonBy: (n, a, b) => `${n} won it ${a}-${b}`,
    dest: { next: { semi: 'goes to the semifinals', final: 'goes to the final', series: 'goes to the championship series' }, up: x => `goes up to ${x}`, down: x => `goes down to ${x}`, stay: x => `stays in ${x}`, title: 'is the champion of Italy' }, they: s => 'they ' + s.replace(/^goes/, 'go').replace(/^stays/, 'stay').replace(/^is the champion/, 'are the champions'), meets: r => r.length > 1 ? `, against the winner of ${r[0]} and ${r[1]}` : r.length ? `, against ${r[0]}` : '',
    fate: { playing: { quarter: 'In the quarterfinals', semi: 'In the semifinals', final: 'In the final', series: 'In the championship series', promo: 'In the promotion playoffs', playoff: 'In the promotion playoffs', playout: 'In the relegation playoffs' }, out: { quarter: 'Out in the quarterfinals', semi: 'Out in the semifinals', final: 'Lost the final', series: 'Lost the championship series', promo: 'Lost the playoffs', playoff: 'Lost the playoffs' }, safe: 'Safe after the relegation playoffs' }, games: 'Games', table: 'Table', news: 'Alerts', settings: 'Settings', replay: 'Trying it on the 2026 season', prev: 'Previous day', next: 'Next day', goGame: 'Go to next game',
    today: 'today', tomorrow: 'tomorrow', inDays: n => `in ${n} days`, go: 'Take me there', cal: 'Add to calendar', last: 'Latest result', lasts: 'Latest results', myTeam: 'Your team', change: 'Change', full: 'Full table', win: 'Win', loss: 'Loss', stopped: 'Stopped', off: 'Not played', postponed: 'Postponed',
    then: 'Coming up', noNext: 'No games scheduled', idle: n => `${n} has no games scheduled for now.`, idleOver: n => `The season is over for ${n}.`, seeNext: 'See what happens next', seeEnd: 'See how it went', noNextTip: 'The new schedule will appear here once it is out.', tabCalc: 'In this replay the table is rebuilt from the FIBS results up to this day.', tabOff: 'Official table, as published on fibs.it.', logos: 'Club logos', logosT: 'They are downloaded from static.wbsc.org, the site behind the FIBS pages. Turn them off and the app contacts no outside site.', site: 'Open the official FIBS schedule', noLast: 'The season has not started yet.', place: (n, g) => `No. ${n} in ${g}`, record: (w, l) => `${w} won, ${l} lost`,
    mine: 'My team', all: 'All of Italy', group: 'Group', allGroups: 'All groups', finals: 'Playoffs', which: 'What do you want to see?', more: 'Show more games', search: 'Search for a team', none: 'No team with this name.', follow: 'Follow this team', following: 'This is your team', welcome: 'Which team do you follow?', welcomeT: 'You will see its games right away. You can change it any time and look at all the others too.', loading: 'Loading games…', innings: n => `${n} innings`, noTable: 'The table comes with the first games.', played: 'Results', coming: 'Upcoming', allRes: 'All results', noPlayed: 'No results yet.', theme: 'Theme', system: 'System', light: 'Light', dark: 'Dark', regular: 'Regular season', quarter: 'Quarterfinals', semi: 'Semifinals', final: 'Finals', series: 'Championship series (Italian Baseball Series)', promo: 'Promotion playoffs', playoff: 'Promotion playoffs', playout: 'Relegation playoffs', w: 'W', l: 'L', pct: 'Pct', gb: 'GB', gbTip: 'W is games won, L is games lost and GB is how many games a team is behind the leader. Stopped games do not count.',
    h2h: 'Earlier this season', noH2h: 'They have not met yet this season.', close: 'Close', choose: 'Choose your team', lang: 'Language', nTitle: 'Phone notifications', soon: 'Upcoming game (the day before)', result: 'Final score', moved: 'Postponements, time or field changes',
    nOn: 'Turn on notifications', nTest: 'Send a test notification', nInstall: 'Notifications work once the app is installed on your phone. Here they show as messages at the bottom.', nDenied: 'Notifications are blocked. Turn them back on in your phone settings, under Rundown.', nReplay: 'In this trial they arrive as you move forward a day. In a real season, the phone checks by itself about twice a day.', nLive: 'The phone checks by itself about twice a day, even with the app closed.', nNoBg: 'This browser does not check in the background, so alerts arrive when you open the app.',
    testT: 'Rundown is ready', testB: 'Notifications work on this phone.', empty: 'No alerts yet. The first one arrives the day before a game.', ver: 'Version', license: 'GNeUR, GPL-3.0 or later, no warranty', vLatest: 'This is the latest.', vNew: 'There is a new version,', vCheck: 'Checking for updates…', vOff: 'Offline, so it can’t check whether this is the latest.', vGo: 'Update', vWait: 'Updating…', about: 'About', aboutT: 'A free app for fans, with no ads and no account. Your team stays on this phone. It is a prototype made by fans. It is not official and has no ties to FIBS or the clubs. Data may contain errors, so always trust the FIBS site.', src: 'Data from fibs.it, updated', fail: 'Data is not available. Check your connection and reopen the app.' }
};
const I = { home: '<path d="M12 21 5 14V5h14v9z"/>', games: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', table: '<path d="M4 20v-7h5v7M9 20V5h6v15M15 20v-9h5v9M3 20h18"/>', news: '<path d="M6 17V10a6 6 0 0 1 12 0v7l2 1H4zM10 21h4"/>', settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>' };
const icon = (k, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[k]}</svg>`;
const plate = (code, me, s = 40) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${me ? '#ffc9a3' : '#e2f1f1'}"/><text x="20" y="25" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="700" font-size="13.5" fill="#0b2f33">${esc(code)}</text></svg>`;
const mark = `<svg width="38" height="38" viewBox="90 90 332 332" aria-hidden="true"><path d="M102 102h308v154L256 410 102 256z" fill="#fff" stroke="#fff" stroke-width="16" stroke-linejoin="round"/><path d="M146 138h220v38H146z" fill="#ff9f68"/><path d="M146 200h220v38H146zM194 262h124v38H194z" fill="#0b6e73"/></svg>`;

const lost = new Set(); // logos that did not load: show the plate with the code
const logo = (x, me, s = 40) => prefs.logos && x.logo && !lost.has(x.logo) ? `<img class="logo" data-code="${esc(x.code)}" ${me ? 'data-me' : ''} src="${esc(x.logo)}" alt="" width="${s}" height="${s}" loading="lazy" referrerpolicy="no-referrer">` : plate(x.code, me, s);
const isMine = k => comp === my && k === prefs.team;
const badge = (k, s = 40) => logo(comp.teams[k], isMine(k), s);
document.addEventListener('error', e => { const d = e.target.dataset; if (!d?.code) return; lost.add(e.target.getAttribute('src')); e.target.outerHTML = plate(d.code, 'me' in d, +e.target.getAttribute('width')); }, true);

const store = { get: k => { try { return JSON.parse(localStorage.getItem('rundown.' + k) ?? localStorage.getItem('casabase.' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('rundown.' + k, JSON.stringify(v)); } catch { /* storage off */ } } };
const prefs = Object.assign({ league: null, team: null, lang: (navigator.language || 'it').startsWith('it') ? 'it' : 'en', notify: false, theme: 'system', logos: true }, store.get('prefs'));
prefs.kinds = Object.assign({ soon: true, result: true, moved: true }, prefs.kinds);
if (!TXT[prefs.lang]) prefs.lang = 'it';
if (prefs.team && !prefs.league) prefs.league = 'c'; // chosen before 0.9.0, when only Serie C was there
// my: the league of the team you follow. comp and games: what the page in view is about.
let index, my, comp, today, replay, games, tab = 'home', scope = 'mine', listing = 'coming', shown = 60, reg = null, bg = false;
let view = { league: null, group: null }; // league and group being browsed; group can also be 'all' or 'finals'
const loaded = new Map();
const entry = id => index.competitions.find(c => c.id === id);
async function loadLeague(id) {
  if (!loaded.has(id)) { const r = await fetch(entry(id).file); if (!r.ok) throw new Error(id); loaded.set(id, await r.json()); }
  return loaded.get(id);
}
const hostTheme = document.documentElement.dataset.theme;
const applyTheme = () => { const r = document.documentElement, v = prefs.theme === 'system' ? hostTheme : prefs.theme; if (v) r.dataset.theme = v; else delete r.dataset.theme; };
const t = () => TXT[prefs.lang];
const fmt = (d, o) => new Intl.DateTimeFormat(prefs.lang === 'it' ? 'it-IT' : 'en-GB', { ...o, timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
const long = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });
const team = k => comp.teams[k], venue = g => comp.venues[g.venue];
const when = d => { const n = L.daysBetween(today, d); return n === 0 ? t().today : n === 1 ? t().tomorrow : t().inDays(n); };
const maps = g => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(L.placeText(venue(g)));
const gcal = g => {
  const day = g.date.replaceAll('-', '');
  let dates = `${day}/${L.addDays(g.date, 1).replaceAll('-', '')}`;
  if (g.time) { const h = +g.time.slice(0, 2), m = g.time.slice(3); dates = `${day}T${g.time.slice(0, 2)}${m}00/${day}T${String(h + 3).padStart(2, '0')}${m}00`; }
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${team(g.away).short} @ ${team(g.home).short}`, dates, ctz: 'Europe/Rome', location: L.placeText(venue(g)), details: comp.source });
};
const link = (href, cls, label) => `<a class="btn ${cls}" target="_blank" rel="noopener noreferrer" href="${esc(href)}">${esc(label)}</a>`;
const acts = g => `<div class="acts">${link(maps(g), 'go', t().go)}${link(gcal(g), '', t().cal)}</div>`;

const page = (top, body) => `<div class="top"><div class="wrap">${top}</div></div><div class="sheet"><div class="wrap">${body}</div></div>`;
const seg = (name, opts, cur) => `<div class="seg">${opts.map(o => `<button data-${name}="${o}" aria-pressed="${cur === o}">${t()[o]}</button>`).join('')}</div>`;
const bigName = k => `<div class="name ${isMine(k) ? 'mine' : ''}"><span data-fit>${esc(team(k).short)}</span>${badge(k, 56)}</div>`;
const tableRows = rows => rows.map(r => `<tr class="${isMine(r.team) ? 'me' : ''}"><td>${r.pos}</td><td><button class="side" data-open="${esc(r.team)}">${badge(r.team, 30)}<span>${esc(team(r.team).short)}${fateTag(r.team)}</span></button></td>${r.cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
// Long club names shrink until they fit on one line.
const fit = () => document.querySelectorAll('[data-fit]').forEach(e => { e.style.fontSize = ''; for (let s = 64; s > 26 && e.scrollWidth > e.clientWidth; s -= 2) e.style.fontSize = s + 'px'; });

const num = n => `<span class="num" role="img" aria-label="${+n}">${[...String(+n)].map(d => `<i>${d}</i>`).join('')}</span>`;
const label = g => g.status === 'final' ? '' : g.status === 'suspended' ? t().stopped : g.status === 'cancelled' ? t().off : g.status === 'postponed' ? t().postponed : '';
const groupName = id => `${t().group} ${id}`;
const place = g => { const a = team(g.away).group, h = team(g.home).group; return (tab === 'games' && scope === 'all' && view.group === 'all' && g.phase === 'regular' && a ? groupName(a === h ? a : `${a}-${h}`) + ', ' : '') + (label(g) || venue(g).town); };
const gameRow = (g, showDate) => {
  const s = g.score && g.status !== 'cancelled' ? [0, 1].map(i => `<span class="${g.score[i] < g.score[1 - i] ? 'dim' : ''}">${num(g.score[i])}</span>`).join('<br>') : '';
  const r = comp === my ? L.outcome(g, prefs.team) : null;
  const nm = k => `<span class="side ${isMine(k) ? 'mine' : ''}">${badge(k, 28)}${esc(team(k).short)}</span>`;
  return `<button class="game" data-game="${esc(g.id)}"><span class="h small">${showDate ? esc(fmt(g.date, { day: 'numeric', month: 'short' })) + '<br>' : ''}<span class="${showDate ? 'soft' : ''}">${esc(L.timeText(g, prefs.lang))}</span></span><span>${nm(g.away)}${nm(g.home)}<span class="soft small">${stageNote(g) ? `<b class="stage">${esc(stageNote(g))}</b><br>` : ''}${esc(place(g))}</span></span><span class="s ${r && L.has(g, prefs.team) ? r : ''}">${s}</span></button>`;
};

// After the regular season: which series, what it is worth, how it ended.
const stageOf = g => L.stage(g, prefs.lang), allSeries = () => L.seriesOf(comp, games), seriesFor = g => g.phase === 'regular' ? null : allSeries().find(s => s.games.some(x => x.id === g.id));
const stageNote = g => { const s = seriesFor(g); return s ? stageOf(g) + (L.ifNeeded(s, g) ? `, ${t().ifNeeded}` : '') : ''; };
const fateText = f => !f || ['wait', 'tie', 'end'].includes(f.kind) ? '' : f.kind === 'next' ? L.TOWARDS[prefs.lang][f.phase] : f.kind === 'up' ? t().earnedUp(f.to) : f.kind === 'down' ? t().earnedDown(f.to) : f.kind === 'title' ? t().champ : f.kind === 'safe' ? t().fate.safe : t().fate[f.kind === 'through' ? 'playing' : f.kind][f.phase];
const fateTag = k => { const f = L.fate(comp, games, k, replay), x = fateText(f); return x ? `<small class="fate ${f.kind}">${esc(fateText(f))}</small>` : ''; };
const destination = (o, rivals) => { const d = t().dest; return o.next ? d.next[o.next] + t().meets(rivals.map(k => team(k).short)) : o.title ? d.title : o.up ? d.up(o.up) : o.down ? d.down(o.down) : d.stay(o.stay); };
const seriesState = s => { const [a, b] = s.wins, hi = Math.max(a, b), lo = Math.min(a, b), n = team(s.teams[a >= b ? 0 : 1]).short; return s.winner ? t().wonBy(n, hi, lo) : a === b ? t().tied(a, b) : t().leads(n, hi, lo); };
// Stakes, in the words of the team followed when it is playing.
const stakes = s => {
  if (!s.rule) return '';
  const me = comp === my && s.teams.includes(prefs.team), dest = o => destination(o, o.next ? L.nextRivals(comp, allSeries(), s) : []);
  const line = (who, o, they) => `<p><b>${esc(who)}</b> ${esc(they && t().they ? t().they(dest(o)) : dest(o))}.</p>`;
  return `<div class="stakes">${s.winner ? line(team(s.winner).short, s.rule.win) + line(team(s.loser).short, s.rule.lose) : line(me ? t().ifWin : t().winners, s.rule.win, me) + line(me ? t().ifLose : t().losers, s.rule.lose, me)}</div>`;
};
const seriesCard = (s, title) => `<button class="last" data-series="${esc(s.key)}"><span class="kick small">${esc((title ? title + ', ' : '') + t().wonGames)}</span>${s.teams.map((k, i) => { const d = s.loser === k ? 'dim' : ''; return `<span class="t side ${d} ${isMine(k) ? 'mine' : ''}">${badge(k, 32)}${esc(team(k).short)}</span><span class="n ${d}">${num(s.wins[i])}</span>`; }).join('')}<span class="foot small"><b>${esc(seriesState(s))}</b>${s.rule ? `<br><span class="soft">${esc(t().bestOf(s.rule.best))}</span>` : ''}</span></button>`;
// No games on the schedule: what the rules and the table already say about what comes next.
const sentence = s => s.replace(/^./, c => c.toUpperCase());
const slotText = s => sentence(L.slotName(comp, s, prefs.lang));
const ending = f => { const e = t().ending, r = f.rival && team(f.rival).short; return f.kind === 'end' ? L.finished(team(prefs.team).short, f.pos, f.group, prefs.lang) + '.' : f.kind === 'out' ? e.out[f.phase](r) : e[f.kind](r, f.to); };
function whatNext(f) {
  if (!f) return { title: t().noNext, text: [t().noNextTip] };
  const g = f.group && groupName(f.group);
  const me = team(prefs.team).short, extra = [t().notOfficial, replay ? t().guessed : ''];
  if (f.kind === 'next') { const [first, ...rest] = L.outlookText(comp, f, prefs.team, today, prefs.lang); return { title: fateText(f), lead: first, text: rest, small: extra, more: true }; }
  if (f.kind === 'through') { const r = L.nextRivals(comp, allSeries(), f.series).map(k => team(k).short); return { title: fateText(f), lead: t().wonThrough(me, f.series.phase), text: [r.length ? t().nextFoe(r) : '', planDay(f.phase)], small: extra, more: true }; }
  if (f.kind === 'wait') return { title: t().overRegular, text: [t().waitTip(me, g, L.untilDay(L.dayName(L.inOpen(comp, games, f.group).at(-1).date, prefs.lang), prefs.lang))] };
  if (f.kind === 'tie') return { title: t().overRegular, text: [t().tieTip(me, f.pos, g)], more: true };
  if (f.kind === 'playing') return { title: t().noNext, text: [t().noNextTip] };
  // This team is done. Until the league is done too, point to the series still open; then say goodbye until next year.
  const over = L.seasonOver(comp, games), lead = ending(f);
  if (over) return { title: t().yearOver(comp.season), lead, text: [f.skipped ? t().overSkipped : '', t().seeYou(comp.season + 1)], recap: true };
  return { title: t().overSeason, lead, text: [f.kind === 'end' ? (f.skipped ? t().overSkipped : t().overStay) : '', t().goesOn(comp.league)], more: true };
}
const nextBlock = f => { const x = whatNext(f); return `${x.lead ? `<p class="lead">${esc(x.lead)}</p>` : ''}<p>${esc(x.text.filter(Boolean).join(' '))}</p>${x.small ? `<p class="small fine">${esc(x.small.filter(Boolean).join(' '))}</p>` : ''}${x.more ? `<button class="btn wide" data-act="bracket" style="margin-top:16px">${t().seeFinals}</button>` : ''}${x.recap ? `<button class="text recap" data-act="recap">${esc(t().recapLink(comp.season))}</button>` : ''}`; };
const planCard = s => `<div class="last plan">${s.slots.map(x => `<span class="t side">${x.team ? badge(x.team, 32) : ''}<span class="${x.team && isMine(x.team) ? 'mine' : ''}">${esc(slotText(x))}${x.team ? '' : `<small class="fate">${esc(t().undecided)}</small>`}</span></span>`).join('')}</div>`;
const planDay = p => { const d = L.planDate(comp, p, prefs.lang); return d ? t().planGame(L.onDay(d, prefs.lang)) + ' ' : ''; };
// The rounds of the league in view, from first to last, as title and content.
function rounds() {
  const r = L.rules(comp), all = allSeries(), words = r?.[prefs.lang], phases = r ? Object.keys(r.phases) : [...new Set(all.map(s => s.phase))];
  const planOf = (p, some) => { const y = L.planned(comp, games, p, replay); return y.length ? `<h3 class="day">${t().plan}</h3><p class="soft small" style="margin-bottom:10px">${esc(planDay(p) + t().notOfficial)}</p>${y.map(planCard).join('')}` : some ? '' : `<p class="soft">${esc(planDay(p))}${r?.seeds && !r.seeds[p] ? t().notYetNext : t().notYet}</p>`; };
  return phases.map(p => { const x = all.filter(s => s.phase === p); return [t()[p], `${words ? `<p class="soft" style="margin-bottom:12px">${esc(words[p])}</p>` : ''}${x.map(s => seriesCard(s)).join('')}${planOf(p, x.length)}`]; });
}
// Who won the title, went up or went down, in this order everywhere.
const outcomes = () => {
  const ends = Object.keys(comp.teams).map(k => ({ k, f: L.fate(comp, games, k, replay) }));
  return [['title', () => t().champ], ['up', t().earnedUp], ['down', t().earnedDown]].map(([kind, title]) => { const x = ends.filter(e => e.f?.kind === kind); return x.length ? `<h3 class="day">${esc(title(x[0].f.to))}</h3>${x.map(e => `<button class="pick" data-open="${esc(e.k)}">${badge(e.k, 32)}<span class="${isMine(e.k) ? 'mine' : ''}">${esc(team(e.k).short)}</span></button>`).join('')}` : ''; }).join('');
};
const endTitle = () => esc(L.seasonOver(comp, games) ? t().recapLeague(comp.league) : t().soFar);
// How it works, the rounds, then the outcomes. Once the league is over only the outcomes stay: the rest is in the recap.
function finalsView() {
  const r = L.rules(comp), over = L.seasonOver(comp, games), ends = outcomes();
  return `${r && !over ? `<section><h2>${t().howTitle}</h2><p>${esc(r[prefs.lang].intro)}</p></section>` : ''}
  ${over ? '' : rounds().map(([name, html]) => `<section><h2>${esc(name)}</h2>${html}</section>`).join('')}
  ${ends ? `<section><h2>${endTitle()}</h2>${ends}</section>` : ''}
  ${over ? `<button class="text recap" data-act="recap" style="margin-top:12px">${esc(t().recapLink(comp.season))}</button>` : ''}
  ${r ? `<p class="soft small" style="margin-top:20px">${t().onField} <a href="${esc(r.doc)}" target="_blank" rel="noopener noreferrer">${t().rulesSrc}</a>.</p>` : ''}`;
}
// The season recap: your team first, then any league. Everything comes from the published tables and results.
let recap = null; // { scope: 'mine' or 'all', league, y } while the recap is open
async function recapSheet() {
  const now = recap, top = seg('recap', ['mine', 'all'], now.scope) + (now.scope === 'all' ? leagueSeg('recap-league', now.league) : ''), title = t().recap(my.season), show = html => sheet(top + html, title, true);
  const id = now.scope === 'all' ? now.league : prefs.league;
  if (!loaded.has(id)) {
    show(`<p class="soft" style="margin-top:16px">${t().loading}</p>`);
    try { await loadLeague(id); } catch { if (recap === now) show(`<p style="margin-top:16px">${t().fail}</p>`); return; }
    if (recap !== now) return;
  }
  comp = loaded.get(id); games = L.seasonAt(comp, today, replay);
  const over = L.seasonOver(comp, games), open = over ? '' : `<p class="lead" style="margin-top:16px">${esc(t().recapOpen(comp.league))}</p>`, ends = outcomes(), last = ends ? `<h3>${endTitle()}</h3>${ends}` : '';
  const tables = `<button class="btn wide" data-act="tables" style="margin-top:20px">${t().groups}</button>`;
  if (now.scope === 'all') {
    const r = L.rules(comp);
    show(`${open}${r ? `<h3>${t().howTitle}</h3><p>${esc(r[prefs.lang].intro)}</p>` : ''}${rounds().map(([name, html]) => `<h3>${esc(name)}</h3>${html}`).join('')}${last}${tables}`);
  } else {
    const k = prefs.team, own = team(k).group, r = L.standings(comp, games, own, replay).find(x => x.team === k), f = L.fate(comp, games, k, replay), path = allSeries().filter(s => s.teams.includes(k));
    show(`${open}<h3>${t().recapTeam}</h3><div class="side club" style="margin-bottom:12px">${badge(k, 56)}<p><b>${esc(team(k).short)}</b>${r ? `<br>${esc(t().place(r.pos, groupName(own)))}, ${esc(t().record(r.w, r.l))}` : ''}</p></div>
    ${path.map(s => seriesCard(s, L.STAGE[prefs.lang][s.phase])).join('')}${['title', 'up', 'safe', 'down', 'out'].includes(f?.kind) ? `<p class="lead" style="margin-top:12px">${esc(ending(f))}</p>` : ''}${last}${tables}`);
  }
  $('sheet').scrollTop = now.y || 0;
}
function seriesSheet(key) {
  const s = allSeries().find(x => x.key === key); if (!s) return;
  sheet(`<div class="last">${s.teams.map((k, i) => `<span class="t side">${badge(k, 32)}${esc(team(k).short)}</span><span class="n">${num(s.wins[i])}</span>`).join('')}<span class="foot small"><b>${esc(seriesState(s))}</b>${s.rule ? `, ${esc(t().bestOf(s.rule.best).toLowerCase())}` : ''}</span></div>${stakes(s)}<h3>${t().games}</h3>${s.games.map(g => gameRow(g, true)).join('')}`, L.STAGE[prefs.lang][s.phase]);
}

const viewName = () => view.group === 'all' ? t().allGroups : view.group === 'finals' ? t().finals : groupName(view.group);
const viewButton = () => `<button class="view" data-act="view"><span><b>${esc(entry(view.league).league)}</b>${esc(viewName())}</span><i>${t().change}</i></button>`;

const views = {
  home() {
    const card = l => { const r = L.outcome(l, prefs.team); return `<button class="last" data-game="${esc(l.id)}">${[0, 1].map(i => { const k = i ? l.home : l.away, d = l.score[i] < l.score[1 - i] ? 'dim' : ''; return `<span class="t side ${d}">${badge(k, 32)}${esc(team(k).short)}</span><span class="n ${d}">${num(l.score[i])}</span>`; }).join('')}<span class="foot small"><b class="${r || ''}">${r === 'W' ? t().win : r === 'L' ? t().loss : esc([t().stopped, l.note?.[prefs.lang]].filter(Boolean).join(', '))}</b>, ${esc(long(l.date))}${stageNote(l) ? `<br>${esc(stageNote(l))}` : ''}</span></button>`; };
    const f = L.fate(comp, games, prefs.team, replay), sr = f?.series || allSeries().filter(s => s.teams.includes(prefs.team)).pop();
    const info = sr && !sr.winner && L.rivalInfo(comp, games, prefs.team, replay), why = info && !info.started && info.phase === sr.phase ? `<div class="stakes"><p><b>${esc(t().why(team(info.rival).short))}</b> ${esc(L.rivalText(comp, info, prefs.lang))}</p></div>` : '';
    const n = L.nextGame(games, prefs.team, today), l = L.lastGame(games, prefs.team);
    const own = team(prefs.team).group;
    const st = L.standings(comp, games, own, replay);
    const after = n ? L.teamGames(games, prefs.team).filter(g => g.status === 'scheduled' && g !== n && g.date >= today).slice(0, 3) : [];
    // Only your team's latest games, the last weekend it played. The rest of the group is in Games.
    const done = L.teamGames(games, prefs.team).filter(g => g.status !== 'scheduled'), latestOwn = done.filter(g => g.date >= L.addDays(done.at(-1).date, -2)).reverse(), scored = g => g.score && g.status !== 'cancelled';
    // Scores first. Series games that were not needed are left out; a rained out one is worth knowing.
    const played = latestOwn.filter(scored), recent = [...(played.length || !l ? played : [l]), ...latestOwn.filter(g => !scored(g) && g.phase === 'regular')];
    const rows = st.map((x, i) => ({ team: x.team, pos: x.pos || i + 1, cells: [`${x.w} - ${x.l}`] })), short = rows.filter((x, i) => i < 3 || x.team === prefs.team);
    return page(n
      ? `${stageNote(n) ? `<p class="stagetop">${esc(stageNote(n))}</p>` : ''}<div class="when"><b>${esc(long(n.date).replace(/^./, c => c.toUpperCase()))}</b><span>${esc(when(n.date))}</span></div><h1 class="names" style="font:inherit" aria-label="${esc(team(n.away).short)} @ ${esc(team(n.home).short)}">${bigName(n.away)}${bigName(n.home)}</h1><div class="at"><strong class="${n.time ? '' : 'word'}">${esc(L.timeText(n, prefs.lang))}</strong><span>${esc(L.placeText(venue(n)))}</span></div>${acts(n)}`
      : `<div class="none"><h1>${esc(whatNext(f).title)}</h1>${nextBlock(f)}</div>`,
    `${sr || fateText(f) && f.kind !== 'next' || n && f?.kind === 'next' ? `<section><div class="head"><h2>${esc(fateText(f) || L.STAGE[prefs.lang][sr.phase])}</h2><button class="text" data-act="bracket">${t().finals}</button></div>${sr ? seriesCard(sr, L.STAGE[prefs.lang][sr.phase]) + why + stakes(sr) : ''}</section>` : ''}
    ${after.length ? `<section><h2>${t().then}</h2>${after.map(g => gameRow(g, true)).join('')}</section>` : ''}
    <section><div class="head"><h2>${recent.length > 1 ? t().lasts : t().last}</h2><button class="text" data-act="results">${t().allRes}</button></div>${recent.map(g => scored(g) ? card(g) : gameRow(g, true)).join('') || `<p class="soft">${t().noLast}</p>`}</section>
    ${own ? `<section><div class="head"><h2>${esc(groupName(own))}</h2><button class="text" data-act="mytable">${t().full}</button></div>${short.length ? `<table><tbody>${tableRows(short)}</tbody></table>` : `<p class="soft">${t().noTable}</p>`}</section>` : ''}`);
  },
  games() {
    const all = scope === 'all', inView = !all ? g => L.has(g, prefs.team) : view.group === 'all' ? () => true : view.group === 'finals' ? g => g.phase !== 'regular' : L.inGroup(comp, view.group);
    let list = games.filter(g => inView(g) && (g.status === 'scheduled') === (listing === 'coming')), out = '', key = '';
    if (listing === 'played') list = list.reverse(); // latest first
    for (const g of list.slice(0, shown)) {
      const k = all ? long(g.date) + (g.phase === 'regular' ? '' : `, ${t()[g.phase]}`) : g.phase === 'regular' ? t().regular : L.STAGE[prefs.lang][g.phase];
      if (k !== key) { out += `<h3 class="day">${esc(k)}</h3>`; key = k; }
      out += gameRow(g, !all);
    }
    const emptyComing = () => {
      if (!all) { const f = L.fate(comp, games, prefs.team, replay); const n = team(prefs.team).short, on = !f || ['next', 'through', 'wait', 'tie', 'playing'].includes(f.kind); return `<section><p>${esc(on ? t().idle(n) : t().idleOver(n))}</p><button class="btn wide" data-tab="home" style="margin-top:16px">${on ? t().seeNext : t().seeEnd}</button></section>`; }
      const plans = view.group === 'finals' && L.rules(comp) ? Object.keys(L.rules(comp).phases).filter(p => L.planned(comp, games, p, replay).length) : [];
      return plans.map(p => `<section><h2>${esc(t()[p])}</h2><p class="soft" style="margin-bottom:12px">${esc(planDay(p) + t().notOfficial)}</p>${L.planned(comp, games, p, replay).map(planCard).join('')}</section>`).join('') || `<section><p class="soft">${t().noNext}</p></section>`;
    };
    if (list.length > shown) out += `<button class="btn wide" data-act="more" style="margin-top:16px">${t().more}</button>`;
    return page(seg('list', ['coming', 'played'], listing) + seg('scope', ['mine', 'all'], scope) + (all ? viewButton() : ''), out || (listing === 'coming' ? emptyComing() : `<section><p class="soft">${t().noPlayed}</p></section>`));
  },
  table() {
    const p = r => prefs.lang === 'it' ? Math.round(r.pct * 1000) : r.pct.toFixed(3).replace(/^0/, '');
    const ids = comp.groups.map(g => g.id).filter(id => view.group === id || !comp.groups.some(g => g.id === view.group));
    const top = viewButton() + (entry(view.league).finals || L.rules(comp) ? `<div class="seg" style="margin-top:8px">${[['groups', t().groups], ['finals', t().finals]].map(([k, n]) => `<button data-part="${k}" aria-pressed="${(view.group === 'finals') === (k === 'finals')}">${n}</button>`).join('')}</div>` : '');
    if (view.group === 'finals') return page(top, finalsView());
    let official = true;
    const tables = ids.map(id => {
      const st = L.standings(comp, games, id, replay), rows = st.map((r, i) => ({ team: r.team, pos: r.pos || i + 1, cells: [r.w, r.l, p(r), r.gb ? r.gb.toLocaleString(prefs.lang) : '-'] }));
      official = official && st.official;
      return `<section>${ids.length > 1 ? `<h2>${esc(groupName(id))}</h2>` : ''}${rows.length ? `<table><thead><tr><th></th><th></th><th>${t().w}</th><th>${t().l}</th><th>${t().pct}</th><th>${t().gb}</th></tr></thead><tbody>${tableRows(rows)}</tbody></table>` : `<p class="soft">${t().noTable}</p>`}</section>`;
    }).join('');
    return page(top, `${tables}<p class="soft small" style="margin-top:14px">${official ? t().tabOff : t().tabCalc} ${t().gbTip}</p>`);
  },
  news() {
    const list = L.notices(comp, games, prefs.team, today, replay).filter(wanted), can = reg && 'Notification' in window;
    const state = !can ? 'none' : Notification.permission === 'denied' ? 'denied' : prefs.notify && Notification.permission === 'granted' ? 'on' : 'off';
    const tip = { none: t().nInstall, denied: t().nDenied, off: replay ? t().nReplay : t().nLive, on: replay ? t().nReplay : bg ? t().nLive : t().nNoBg }[state];
    const feed = `<section>${list.map(n => { const x = L.noticeText(n, comp, prefs.team, prefs.lang); return `<div class="note"><time class="soft small">${esc(fmt(n.day, { day: 'numeric', month: 'short' }))}</time><b>${esc(x.title)}</b>${esc(x.body)}</div>`; }).slice(0, 6).join('') || `<p class="soft">${t().empty}</p>`}</section>`;
    const phone = `<section><h2>${t().nTitle}</h2><p class="soft" style="margin-bottom:12px">${tip}</p>${state === 'off' ? `<button class="btn go wide" data-act="notify">${t().nOn}</button>` : state === 'on' ? `<button class="btn wide" data-act="test">${t().nTest}</button>` : ''}
    <div style="margin-top:14px">${['soon', 'result', 'moved'].map(k => `<label class="row"><span>${t()[k]}</span><input type="checkbox" role="switch" id="k-${k}" data-kind="${k}" ${prefs.kinds[k] ? 'checked' : ''}></label>`).join('')}</div></section>`;
    return page(`<p class="lead">${esc(team(prefs.team).short)}</p>`, state === 'off' ? phone + feed : feed + phone);
  },
  settings() {
    return page('', `<section><h2>${t().myTeam}</h2><button class="pick" data-act="team">${badge(prefs.team)}<span>${esc(team(prefs.team).short)}<small>${esc(where(my, prefs.team))}</small></span><i>${t().change}</i></button></section><section><h2>${t().lang}</h2><div class="seg">${[['it', 'Italiano'], ['en', 'English']].map(([k, n]) => `<button data-lang="${k}" aria-pressed="${prefs.lang === k}">${n}</button>`).join('')}</div></section><section><h2>${t().theme}</h2><div class="seg">${['system', 'light', 'dark'].map(k => `<button data-theme-pick="${k}" aria-pressed="${prefs.theme === k}">${t()[k]}</button>`).join('')}</div></section><section><label class="row"><span>${t().logos}</span><input type="checkbox" role="switch" id="logos" ${prefs.logos ? 'checked' : ''}></label><p class="soft small">${t().logosT}</p></section><section><h2>${t().about}</h2><p>${t().aboutT}</p><p style="margin-top:12px"><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(comp.source)}calendars">${t().site}</a></p><p class="soft small" style="margin-top:10px">${t().src} ${esc(fmt(comp.updated, { day: 'numeric', month: 'long', year: 'numeric' }))}.</p><div id="ver" class="ver soft small">${versionLine()}</div><p class="soft small">${t().license}</p></section>`);
  }
};
// Compares this copy with the version number published next to the app.
let latest = '';
const newer = (a, b) => { const x = a.split('.'), y = b.split('.'), i = [0, 1, 2].find(k => +x[k] !== +y[k]); return i !== undefined && +x[i] > +y[i]; };
const versionLine = () => {
  const out = /^\d/.test(latest) && newer(latest, VERSION);
  return `<p role="status">${t().ver} ${VERSION}. ${out ? `${t().vNew} ${latest}.` : latest === 'offline' ? t().vOff : latest ? t().vLatest : t().vCheck}</p>${out ? `<button class="text" data-act="update">${t().vGo}</button>` : ''}`;
};
async function checkVersion() {
  try {
    const r = await fetch('version.json', { cache: 'no-store' }), v = r.ok ? (await r.json()).version : '';
    latest = /^\d+\.\d+\.\d+$/.test(v) ? v : 'offline';
  } catch { latest = 'offline'; }
  if ($('ver')) $('ver').innerHTML = versionLine();
}
// Team picker, used on the first opening and from the settings.
const where = (c, k) => { const g = (Array.isArray(c.teams) ? c.teams.find(x => x.key === k) : c.teams[k]).group; return `${c.league}, ${g ? groupName(g) : t().finals}`; };
const plain = x => x.normalize('NFD').replace(/[^\p{L}\p{N} ]/gu, '').toLowerCase();
let pick = { league: null, q: '' };
const leagueSeg = (name, cur) => `<div class="seg four">${index.competitions.map(c => `<button data-${name}="${c.id}" aria-pressed="${c.id === cur}">${esc(c.league.replace('Serie ', ''))}</button>`).join('')}</div>`;
function pickList() {
  const row = (c, x, sub) => { const on = c.id === prefs.league && x.key === prefs.team; return `<button class="pick" data-team="${esc(x.key)}" data-of="${c.id}" aria-pressed="${on}">${logo(x, on)}<span>${esc(x.short)}${sub ? `<small>${esc(where(c, x.key))}</small>` : ''}</span>${on ? '<i>✓</i>' : ''}</button>`; };
  const q = plain(pick.q).trim();
  if (q) return index.competitions.flatMap(c => c.teams.filter(x => q.split(' ').every(w => plain(`${x.short} ${x.name} ${x.code}`).includes(w))).map(x => row(c, x, true))).join('') || `<p class="soft" style="padding:16px 0">${t().none}</p>`;
  const c = entry(pick.league);
  return leagueSeg('pick-league', c.id) + [...c.groups, null].map(g => { const ts = c.teams.filter(x => x.group === g).sort((a, b) => a.short.localeCompare(b.short, 'it')); return ts.length ? `<h3 class="day">${esc(g ? groupName(g) : t().finals)}</h3>${ts.map(x => row(c, x)).join('')}` : ''; }).join('');
}
const pickBody = () => `<input id="q" class="search" type="search" placeholder="${t().search}" aria-label="${t().search}" autocomplete="off"><div id="picks">${pickList()}</div>`;
function welcome() {
  document.documentElement.lang = prefs.lang; applyTheme();
  $('replay').hidden = true; document.body.classList.add('first'); $('brand').innerHTML = mark + 'Rundown';
  $('view').innerHTML = page(`<div class="none"><h1>${t().welcome}</h1><p>${t().welcomeT}</p></div>`, `<div style="padding-top:20px">${pickBody()}</div>`);
}
async function follow(league, k) {
  try { my = await loadLeague(league); } catch { $('toast').innerHTML = `<div>${t().fail}</div>`; return; }
  prefs.league = league; prefs.team = k; view = { league, group: my.teams[k].group || 'finals' };
  document.body.classList.remove('first'); $('toast').innerHTML = ''; if ($('sheet').open) $('sheet').close();
  scope = 'mine'; listing = 'coming'; tab = 'home'; draw(); await savePrefs();
}
function viewSheet(league = view.league) {
  const c = entry(league), opt = (id, name) => `<button class="pick" data-view="${esc(id)}" data-of="${c.id}" aria-pressed="${view.league === c.id && view.group === id}"><span>${esc(name)}</span>${view.league === c.id && view.group === id ? '<i>✓</i>' : ''}</button>`;
  sheet(leagueSeg('view-league', c.id) + `<div style="margin-top:12px">${opt('all', t().allGroups)}${c.groups.map(g => opt(g, groupName(g))).join('')}${c.finals ? opt('finals', t().finals) : ''}</div>`, t().which);
}
function teamSheet(k) {
  const x = team(k), all = L.teamGames(games, k), next = all.filter(g => g.status === 'scheduled').slice(0, 3), done = all.filter(g => g.status !== 'scheduled').reverse();
  const st = x.group ? L.standings(comp, games, x.group, replay) : [], r = st.find(q => q.team === k);
  sheet(`<div class="side club">${badge(k, 56)}<p><b>${esc(where(comp, k))}</b>${r ? `<br>${esc(t().place(r.pos, groupName(x.group)))}, ${esc(t().record(r.w, r.l))}` : ''}${fateTag(k)}<br><span class="soft small">${esc(x.name)}</span></p></div>
  ${isMine(k) ? `<p class="soft">${t().following}</p>` : `<button class="btn go wide" data-team="${esc(k)}" data-of="${comp.id}">${t().follow}</button>`}
  ${next.length ? `<h3>${t().coming}</h3>${next.map(g => gameRow(g, true)).join('')}` : ''}<h3>${t().played}</h3>${done.map(g => gameRow(g, true)).join('') || `<p class="soft">${t().noPlayed}</p>`}`, x.short);
}
const wanted = n => prefs.kinds[L.wantedKind(n.kind)];

// The league the page in view is about. The recap can borrow another one while it is open.
function useLeague() {
  comp = tab === 'table' || (tab === 'games' && scope === 'all') ? loaded.get(view.league) : my;
  if (comp) games = L.seasonAt(comp, today, replay);
}
function draw(keepScroll) {
  const y = scrollY; try { sessionStorage.setItem('rundown.tab', tab); } catch { /* storage off */ }
  document.documentElement.lang = prefs.lang; applyTheme();
  useLeague();
  const bar = $('replay'); bar.hidden = !replay;
  bar.innerHTML = `<div><button data-step="-1" aria-label="${t().prev}" ${today <= index.replayFrom ? 'disabled' : ''}>‹</button><p>${t().replay}<b>${esc(long(today))}</b></p><button data-step="1" aria-label="${t().next}" ${today >= index.replayTo ? 'disabled' : ''}>›</button></div>`;
  $('brand').innerHTML = tab === 'home' ? mark + 'Rundown' : esc(t()[tab]);
  $('tabs').innerHTML = `<div>${['home', 'games', 'table', 'news', 'settings'].map(k => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}><i>${icon(k)}</i>${t()[k]}</button>`).join('')}</div>`;
  if (!comp) { // another league, opened for the first time: get it, then draw
    $('view').innerHTML = page(viewButton(), `<section><p class="soft">${t().loading}</p></section>`);
    const id = view.league;
    loadLeague(id).then(() => { if (view.league === id) draw(); }, () => { if (view.league === id && !loaded.has(id)) $('view').innerHTML = page(viewButton(), `<section><p>${t().fail}</p></section>`); });
    return;
  }
  $('view').innerHTML = views[tab](); fit();
  if (keepScroll) return scrollTo(0, y);
  scrollTo(0, 0);
}

function sheet(html, title, isRecap) {
  const inside = recap && !isRecap; // opened from the recap: go back to it
  $('sheet').innerHTML = `<div class="bar"><h2>${esc(title)}</h2><button class="btn" ${inside ? 'data-act="back"' : 'data-close'} style="min-height:44px">${inside ? t().back : t().close}</button></div>${html}`;
  if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0;
}
const pickTeam = () => { pick = { league: prefs.league, q: '' }; sheet(pickBody(), t().choose); };
function gameSheet(id) {
  const g = games.find(x => x.id === id); if (!g) return;
  const before = games.filter(x => x.id !== g.id && L.has(x, g.away) && L.has(x, g.home) && x.score && x.status !== 'scheduled' && x.date <= g.date).reverse();
  const sc = g.score && g.status !== 'cancelled', s = seriesFor(g);
  sheet(`<div class="last">${[0, 1].map(i => `<span class="t side">${badge(i ? g.home : g.away, 32)}${esc(team(i ? g.home : g.away).short)}</span><span class="n">${sc ? num(g.score[i]) : ''}</span>`).join('')}</div>
  <p style="margin:12px 0 0"><b>${esc(long(g.date))}, ${esc(L.timeText(g, prefs.lang))}</b><br>${esc(L.placeText(venue(g)))}${label(g) || g.note ? `<br>${esc([label(g), g.note?.[prefs.lang]].filter(Boolean).join(', '))}` : g.inn ? `<br>${esc(t().innings(g.inn))}` : ''}</p>
  ${g.status === 'scheduled' ? `<div style="margin-top:16px">${acts(g)}</div>` : ''}${s ? `<h3>${t().series_}</h3>${seriesCard(s)}${stakes(s)}` : ''}<h3>${t().h2h}</h3>${before.map(x => gameRow(x, true)).join('') || `<p class="soft">${t().noH2h}</p>`}`, stageNote(g) || t().regular);
}

const savePrefs = async () => {
  store.set('prefs', prefs);
  try { await (await caches.open('rundown-state')).put('prefs', new Response(JSON.stringify(prefs))); } catch { /* not available here */ }
};
function announce(list) {
  const x = L.bundle(list, my, prefs.team, prefs.lang);
  $('toast').innerHTML = x ? `<div><b>${esc(x.title)}</b>${esc(x.body)}</div>` : '';
  clearTimeout(announce.timer); announce.timer = setTimeout(() => { $('toast').innerHTML = ''; }, list.length > 1 ? 8000 : 5000);
  if (x && reg && prefs.notify && window.Notification?.permission === 'granted') reg.showNotification(x.title, { body: x.body, tag: x.tag, renotify: true, icon: 'icons/icon-192.png', badge: 'icons/badge.png' });
}
function step(n) {
  const from = today; today = L.addDays(today, n); store.set('day', today); draw(true);
  if (n > 0) announce(L.notices(my, L.seasonAt(my, today, true), prefs.team, today, true).filter(x => x.day > from && wanted(x)));
}
// Asks for every league once, so the offline copy has them all.
const keepAll = () => index.competitions.forEach(c => fetch(c.file).catch(() => {}));
async function startBackground() {
  bg = false;
  try {
    if (!reg?.periodicSync) return;
    const p = await navigator.permissions.query({ name: 'periodic-background-sync' });
    if (p.state !== 'granted') return;
    await reg.periodicSync.register('check-games', { minInterval: 12 * 36e5 }); bg = true;
  } catch { /* stays off */ }
}

$('sheet').addEventListener('close', () => { if (recap && !$('sheet').open) { recap = null; useLeague(); } });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) { if (e.target === $('sheet')) $('sheet').close(); return; }
  const d = b.dataset;
  if (recap && $('sheet').querySelector('[data-recap]')) recap.y = $('sheet').scrollTop;
  if (d.tab) { tab = d.tab; shown = 60; draw(); if (tab === 'settings') checkVersion(); }
  else if (d.themePick) { prefs.theme = d.themePick; draw(true); await savePrefs(); }
  else if (d.list) { listing = d.list; shown = 60; draw(); }
  else if (d.act === 'results' || d.act === 'mytable') { view = { league: prefs.league, group: my.teams[prefs.team].group || 'finals' }; shown = 60; if (d.act === 'mytable') { tab = 'table'; $('sheet').close(); } else { tab = 'games'; scope = 'all'; listing = 'played'; } draw(); }
  else if (d.scope) { scope = d.scope; shown = 60; draw(); }
  else if (d.act === 'more') { shown += 100; draw(true); }
  else if (d.act === 'view') viewSheet();
  else if (d.viewLeague) viewSheet(d.viewLeague);
  else if (d.view) { view = { league: d.of, group: d.view }; shown = 60; $('sheet').close(); draw(); }
  else if (d.pickLeague) { pick.league = d.pickLeague; $('picks').innerHTML = pickList(); }
  else if (d.open) teamSheet(d.open);
  else if (d.step) step(+d.step);
  else if (d.game) gameSheet(d.game);
  else if (d.series) seriesSheet(d.series);
  else if (d.part) { const own = view.league === prefs.league && my.teams[prefs.team].group; view = { ...view, group: d.part === 'finals' ? 'finals' : own || 'all' }; draw(); }
  else if (d.act === 'recap') { recap = comp === my ? { scope: 'mine', league: prefs.league } : { scope: 'all', league: comp.id }; await recapSheet(); }
  else if (d.recap || d.recapLeague) { recap = { scope: d.recap || 'all', league: d.recapLeague || recap.league }; await recapSheet(); }
  else if (d.act === 'back') await recapSheet();
  else if (d.act === 'tables') { view = recap.scope === 'all' ? { league: recap.league, group: 'all' } : { league: prefs.league, group: my.teams[prefs.team].group || 'all' }; tab = 'table'; $('sheet').close(); draw(); }
  else if (d.act === 'bracket') { $('sheet').close(); view = { league: prefs.league, group: 'finals' }; tab = 'table'; draw(); }
  else if ('close' in d) $('sheet').close();
  else if (d.team) await follow(d.of, d.team);
  else if (d.lang) { prefs.lang = d.lang; await savePrefs(); draw(true); }
  else if (d.act === 'team') pickTeam();
  else if (d.act === 'update') { b.disabled = true; b.textContent = t().vWait; try { await reg?.update(); } catch { /* the reload below still tries */ } setTimeout(() => location.reload(), 4000); }
  else if (d.act === 'notify') {
    prefs.notify = (await Notification.requestPermission()) === 'granted';
    await savePrefs(); if (prefs.notify) await startBackground(); draw(true);
  } else if (d.act === 'test') reg.showNotification(t().testT, { body: t().testB, tag: 'test', renotify: true, icon: 'icons/icon-192.png', badge: 'icons/badge.png' });
});
document.addEventListener('input', e => { if (e.target.id === 'q') { pick.q = e.target.value; $('picks').innerHTML = pickList(); } });
document.addEventListener('change', async e => {
  if (e.target.id === 'logos') { prefs.logos = e.target.checked; draw(true); return savePrefs(); }
  const k = e.target.dataset?.kind; if (!k) return;
  prefs.kinds[k] = e.target.checked; await savePrefs(); draw(true);
});

(async () => {
  try {
    const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.json(); };
    index = await get('data/index.json');
    if (!entry(prefs.league)?.teams.some(x => x.key === prefs.team)) prefs.league = prefs.team = null; // first opening, or a team that is not there any more
    if (prefs.team) my = await loadLeague(prefs.league);
  } catch { $('view').innerHTML = page('', `<section><p>${t().fail}</p></section>`); return; }
  replay = index.mode === 'replay';
  const day = store.get('day');
  today = replay ? (day >= index.replayFrom && day <= index.replayTo ? day : index.replayStart) : L.localToday();
  pick.league = index.competitions.at(-1).id;
  if (my) {
    view = { league: prefs.league, group: my.teams[prefs.team].group || 'finals' };
    try { const k = sessionStorage.getItem('rundown.tab'); if (views[k]) tab = k; } catch { /* storage off */ }
    draw(); await savePrefs(); if (tab === 'settings') checkVersion();
  } else welcome();
  document.fonts?.ready.then(fit); addEventListener('resize', fit);
  try {
    const sw = navigator.serviceWorker, updating = !!sw.controller; let fresh = false, busy = false;
    // A new version starts by itself, but never while someone is using the page: then it waits until the app is left, with nothing open.
    const restart = () => { if (fresh && (!busy || document.hidden) && !$('sheet').open && !$('q')?.value) { fresh = false; location.reload(); } };
    for (const k of ['pointerdown', 'keydown', 'wheel']) addEventListener(k, () => { busy = true; }, { passive: true, capture: true });
    sw.addEventListener('controllerchange', () => { keepAll(); if (updating) { fresh = true; restart(); } });
    await sw.register('sw.js', { updateViaCache: 'none' });
    document.addEventListener('visibilitychange', () => { if (document.hidden) return restart(); reg?.update().catch(() => {}); if (tab === 'settings') checkVersion(); });
    reg = await navigator.serviceWorker.ready;
    if (sw.controller) keepAll();
    if (prefs.notify) { await startBackground(); if (!replay) reg.active.postMessage('check'); }
    if (my && tab === 'news') draw(true);
  } catch { /* preview without a service worker */ }
})();
}
