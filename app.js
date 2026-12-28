/* Rundown - page.
   Copyright (C) 2026 GNeUR. This program is free software: you can redistribute it and/or modify it under the terms of the
   GNU General Public License as published by the Free Software Foundation, either version 3 of the
   License, or (at your option) any later version. It comes with ABSOLUTELY NO WARRANTY.
   See the LICENSE file or <https://www.gnu.org/licenses/>.
   SPDX-License-Identifier: GPL-3.0-or-later */
{
const L = Logic, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const VERSION = '0.8.0';

const TXT = {
  it: { home: 'Squadra', games: 'Partite', table: 'Classifica', news: 'Avvisi', settings: 'Opzioni', replay: 'Prova con la stagione 2026', prev: 'Giorno precedente', next: 'Giorno successivo', goGame: 'Vai alla prossima partita',
    today: 'oggi', tomorrow: 'domani', inDays: n => `tra ${n} giorni`, go: 'Portami lì', cal: 'Aggiungi al calendario', last: 'Ultimo risultato', myTeam: 'La tua squadra', change: 'Cambia', full: 'Classifica', win: 'Vittoria', loss: 'Sconfitta', stopped: 'Interrotta', off: 'Non disputata',
    then: 'Dopo questa', noNext: 'Nessuna partita in programma', noNextTip: 'Quando esce il nuovo calendario lo trovi qui.', tabCalc: 'Solo per questa simulazione: classifica ricostruita dai risultati FIBS fino a questo giorno.', tabOff: 'Classifica ufficiale, come pubblicata su fibs.it.', logos: 'Loghi delle squadre', logosT: 'Vengono scaricati da static.wbsc.org, il sito che ospita le pagine FIBS. Se li spegni, l’app non contatta siti esterni.', site: 'Apri il calendario ufficiale FIBS', noLast: 'La stagione non è ancora iniziata.', place: (n, g) => `${n}° nel ${g}`, record: (w, l) => `${w} vinte, ${l} perse`,
    mine: 'La mia squadra', all: 'Tutto il girone', played: 'Risultati', coming: 'In programma', round: 'Ultima giornata', allRes: 'Tutti i risultati', noPlayed: 'Nessun risultato ancora.', theme: 'Tema', system: 'Sistema', light: 'Chiaro', dark: 'Scuro', after1: 'dopo gara 1', regular: 'Stagione regolare', semi: 'Semifinali', final: 'Finali', w: 'V', l: 'P', pct: 'Media', gb: 'Dist.', gbTip: 'V vinte, P perse. Dist.: partite di distacco dalla prima. Le partite interrotte non contano.',
    h2h: 'Precedenti in stagione', noH2h: 'Nessun precedente in questa stagione.', close: 'Chiudi', choose: 'Scegli la tua squadra', lang: 'Lingua', nTitle: 'Notifiche sul telefono', soon: 'Partita in arrivo (il giorno prima)', result: 'Risultato finale', moved: 'Rinvii e cambi di orario o campo',
    nOn: 'Attiva le notifiche', nTest: 'Invia una notifica di prova', nInstall: 'Le notifiche funzionano quando l’app è installata sul telefono. Qui le vedi come messaggi in basso.', nDenied: 'Le notifiche sono bloccate. Riattivale nelle impostazioni del telefono, alla voce Rundown.', nReplay: 'In questa prova arrivano quando avanzi di giorno. Con la stagione vera, il telefono controlla da solo circa due volte al giorno.', nLive: 'Il telefono controlla da solo circa due volte al giorno, anche con l’app chiusa.', nNoBg: 'Questo browser non controlla in background: gli avvisi arrivano quando apri l’app.',
    testT: 'Rundown è pronta', testB: 'Le notifiche funzionano su questo telefono.', empty: 'Ancora nessun avviso. Il primo arriva il giorno prima della partita.', ver: 'Versione', vLatest: 'È la più recente', vNew: 'È uscita la', vCheck: 'Controllo aggiornamenti…', vOff: 'Senza connessione non posso controllare se è la più recente', vGo: 'Aggiorna', vWait: 'Aggiornamento…', about: 'Informazioni', aboutT: 'App gratuita per appassionati, senza pubblicità e senza account. La squadra scelta resta su questo telefono. Prototipo fatto da appassionati: non è un’app ufficiale e non è legata alla FIBS né alle società. I dati possono contenere errori: fa fede il sito FIBS.', src: 'Dati: fibs.it, aggiornati al', fail: 'Dati non disponibili. Controlla la connessione e riapri l’app.' },
  en: { home: 'Team', games: 'Games', table: 'Table', news: 'Alerts', settings: 'Settings', replay: 'Trying it on the 2026 season', prev: 'Previous day', next: 'Next day', goGame: 'Go to next game',
    today: 'today', tomorrow: 'tomorrow', inDays: n => `in ${n} days`, go: 'Take me there', cal: 'Add to calendar', last: 'Last result', myTeam: 'Your team', change: 'Change', full: 'Full table', win: 'Win', loss: 'Loss', stopped: 'Stopped', off: 'Not played',
    then: 'Coming up', noNext: 'No games scheduled', noNextTip: 'The new schedule will appear here once it is out.', tabCalc: 'Only for this replay: table rebuilt from the FIBS results up to this day.', tabOff: 'Official table, as published on fibs.it.', logos: 'Club logos', logosT: 'They are downloaded from static.wbsc.org, the site behind the FIBS pages. Turn them off and the app contacts no outside site.', site: 'Open the official FIBS schedule', noLast: 'The season has not started yet.', place: (n, g) => `No. ${n} in ${g}`, record: (w, l) => `${w} won, ${l} lost`,
    mine: 'My team', all: 'Whole group', played: 'Results', coming: 'Upcoming', round: 'Latest round', allRes: 'All results', noPlayed: 'No results yet.', theme: 'Theme', system: 'System', light: 'Light', dark: 'Dark', after1: 'after game 1', regular: 'Regular season', semi: 'Semifinals', final: 'Finals', w: 'W', l: 'L', pct: 'Pct', gb: 'GB', gbTip: 'W won, L lost. GB: games behind the leader. Stopped games do not count.',
    h2h: 'Earlier this season', noH2h: 'They have not met yet this season.', close: 'Close', choose: 'Choose your team', lang: 'Language', nTitle: 'Phone notifications', soon: 'Upcoming game (the day before)', result: 'Final score', moved: 'Postponements, time or field changes',
    nOn: 'Turn on notifications', nTest: 'Send a test notification', nInstall: 'Notifications work once the app is installed on your phone. Here they show as messages at the bottom.', nDenied: 'Notifications are blocked. Turn them back on in your phone settings, under Rundown.', nReplay: 'In this trial they arrive as you move forward a day. In a real season, the phone checks by itself about twice a day.', nLive: 'The phone checks by itself about twice a day, even with the app closed.', nNoBg: 'This browser does not check in the background: alerts arrive when you open the app.',
    testT: 'Rundown is ready', testB: 'Notifications work on this phone.', empty: 'No alerts yet. The first one arrives the day before a game.', ver: 'Version', vLatest: 'This is the latest', vNew: 'Now available:', vCheck: 'Checking for updates…', vOff: 'Offline, so it can’t check whether this is the latest', vGo: 'Update', vWait: 'Updating…', about: 'About', aboutT: 'A free app for fans, with no ads and no account. Your team stays on this phone. A prototype made by fans: it is not official and has no ties to FIBS or the clubs. Data may contain errors: the FIBS site is the reference.', src: 'Data: fibs.it, updated', fail: 'Data is not available. Check your connection and reopen the app.' }
};
const I = { home: '<path d="M12 21 5 14V5h14v9z"/>', games: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', table: '<path d="M4 20v-7h5v7M9 20V5h6v15M15 20v-9h5v9M3 20h18"/>', news: '<path d="M6 17V10a6 6 0 0 1 12 0v7l2 1H4zM10 21h4"/>', settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>' };
const icon = (k, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[k]}</svg>`;
const plate = (k, s = 40) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${k === prefs.team ? '#ffc9a3' : '#e2f1f1'}"/><text x="20" y="25" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="700" font-size="13.5" fill="#0b2f33">${esc(k)}</text></svg>`;
const mark = `<svg width="38" height="38" viewBox="90 90 332 332" aria-hidden="true"><path d="M102 102h308v154L256 410 102 256z" fill="#fff" stroke="#fff" stroke-width="16" stroke-linejoin="round"/><path d="M146 138h220v38H146z" fill="#ff9f68"/><path d="M146 200h220v38H146zM194 262h124v38H194z" fill="#0b6e73"/></svg>`;

const lost = new Set(); // logos that did not load: show the plate with the code
const badge = (k, s = 40) => prefs.logos && comp.teams[k].logo && !lost.has(k) ? `<img class="logo" data-club="${esc(k)}" src="${esc(comp.teams[k].logo)}" alt="" width="${s}" height="${s}" referrerpolicy="no-referrer">` : plate(k, s);
document.addEventListener('error', e => { const k = e.target.dataset?.club; if (!k) return; lost.add(k); e.target.outerHTML = plate(k, e.target.width); }, true);

const store = { get: k => { try { return JSON.parse(localStorage.getItem('rundown.' + k) ?? localStorage.getItem('casabase.' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('rundown.' + k, JSON.stringify(v)); } catch { /* storage off */ } } };
const prefs = Object.assign({ team: 'EBC', lang: (navigator.language || 'it').startsWith('it') ? 'it' : 'en', notify: false, theme: 'system', logos: true }, store.get('prefs'));
prefs.kinds = Object.assign({ soon: true, result: true, moved: true }, prefs.kinds);
if (!TXT[prefs.lang]) prefs.lang = 'it';
let index, comp, today, replay, games, tab = 'home', scope = 'mine', listing = 'coming', reg = null, bg = false;
const hostTheme = document.documentElement.dataset.theme;
const applyTheme = () => { const r = document.documentElement, v = prefs.theme === 'system' ? hostTheme : prefs.theme; if (v) r.dataset.theme = v; else delete r.dataset.theme; };
const t = () => TXT[prefs.lang];
const fmt = (d, o) => new Intl.DateTimeFormat(prefs.lang === 'it' ? 'it-IT' : 'en-GB', { ...o, timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
const long = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });
const team = k => comp.teams[k], venue = g => comp.venues[g.venue];
const when = d => { const n = L.daysBetween(today, d); return n === 0 ? t().today : n === 1 ? t().tomorrow : t().inDays(n); };
const maps = g => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${venue(g).name}, ${venue(g).town}`);
const gcal = g => {
  const day = g.date.replaceAll('-', '');
  let dates = `${day}/${L.addDays(g.date, 1).replaceAll('-', '')}`;
  if (g.time) { const h = +g.time.slice(0, 2), m = g.time.slice(3); dates = `${day}T${g.time.slice(0, 2)}${m}00/${day}T${String(h + 3).padStart(2, '0')}${m}00`; }
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${team(g.away).short} @ ${team(g.home).short}`, dates, ctz: 'Europe/Rome', location: `${venue(g).name}, ${venue(g).town}`, details: comp.source });
};
const link = (href, cls, label) => `<a class="btn ${cls}" target="_blank" rel="noopener noreferrer" href="${esc(href)}">${esc(label)}</a>`;
const acts = g => `<div class="acts">${link(maps(g), 'go', t().go)}${link(gcal(g), '', t().cal)}</div>`;

const page = (top, body) => `<div class="top"><div class="wrap">${top}</div></div><div class="sheet"><div class="wrap">${body}</div></div>`;
const seg = (name, opts, cur) => `<div class="seg">${opts.map(o => `<button data-${name}="${o}" aria-pressed="${cur === o}">${t()[o]}</button>`).join('')}</div>`;
const bigName = k => `<div class="name ${k === prefs.team ? 'mine' : ''}"><span data-fit>${esc(team(k).short)}</span>${badge(k, 56)}</div>`;
const tableRows = rows => rows.map(r => `<tr class="${r.team === prefs.team ? 'me' : ''}"><td>${r.pos}</td><td><span class="side">${badge(r.team, 30)}${esc(team(r.team).short)}</span></td>${r.cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
// Long club names shrink until they fit on one line.
const fit = () => document.querySelectorAll('[data-fit]').forEach(e => { e.style.fontSize = ''; for (let s = 64; s > 26 && e.scrollWidth > e.clientWidth; s -= 2) e.style.fontSize = s + 'px'; });

const num = n => `<span class="num" role="img" aria-label="${+n}">${[...String(+n)].map(d => `<i>${d}</i>`).join('')}</span>`;
const label = g => g.status === 'final' ? '' : g.status === 'suspended' ? t().stopped : g.status === 'cancelled' ? t().off : '';
const gameRow = (g, showDate) => {
  const s = g.score && g.status !== 'cancelled' ? [0, 1].map(i => `<span class="${g.score[i] < g.score[1 - i] ? 'dim' : ''}">${num(g.score[i])}</span>`).join('<br>') : '';
  const r = L.outcome(g, prefs.team);
  const nm = k => `<span class="side ${k === prefs.team ? 'mine' : ''}">${badge(k, 28)}${esc(team(k).short)}</span>`;
  return `<button class="game" data-game="${esc(g.id)}"><span class="h small">${showDate ? esc(fmt(g.date, { day: 'numeric', month: 'short' })) + '<br>' : ''}<span class="${showDate ? 'soft' : ''}">${esc(g.time || t().after1)}</span></span><span>${nm(g.away)}${nm(g.home)}<span class="soft small">${esc(label(g) || venue(g).town)}</span></span><span class="s ${r && L.has(g, prefs.team) ? r : ''}">${s}</span></button>`;
};

const views = {
  home() {
    const card = l => { const r = L.outcome(l, prefs.team); return `<button class="last" data-game="${esc(l.id)}">${[0, 1].map(i => { const k = i ? l.home : l.away, d = l.score[i] < l.score[1 - i] ? 'dim' : ''; return `<span class="t side ${d}">${badge(k, 32)}${esc(team(k).short)}</span><span class="n ${d}">${num(l.score[i])}</span>`; }).join('')}<span class="foot small"><b class="${r || ''}">${r === 'W' ? t().win : r === 'L' ? t().loss : esc(l.note?.[prefs.lang] || t().stopped)}</b>, ${esc(long(l.date))}</span></button>`; };
    const n = L.nextGame(games, prefs.team, today), l = L.lastGame(games, prefs.team);
    const st = L.standings(comp, games, replay), pos = st.findIndex(r => r.team === prefs.team), me = st[pos];
    const after = n ? L.teamGames(games, prefs.team).filter(g => g.status === 'scheduled' && g !== n && g.date >= today).slice(0, 3) : [];
    const done = games.filter(g => g.status !== 'scheduled'), lastDay = done.at(-1)?.date, round = done.filter(g => g.date === lastDay), mine = round.filter(g => L.has(g, prefs.team) && g.score && g.status !== 'cancelled'), rest = round.filter(g => !mine.includes(g));
    const rows = st.map((x, i) => ({ team: x.team, pos: x.pos || i + 1, cells: [`${x.w} - ${x.l}`] })), short = rows.filter((x, i) => i < 3 || x.team === prefs.team);
    return page(n
      ? `<div class="when"><b>${esc(long(n.date).replace(/^./, c => c.toUpperCase()))}</b><span>${esc(when(n.date))}</span></div><h1 class="names" style="font:inherit" aria-label="${esc(team(n.away).short)} @ ${esc(team(n.home).short)}">${bigName(n.away)}${bigName(n.home)}</h1><div class="at"><strong class="${n.time ? '' : 'word'}">${esc(n.time || t().after1)}</strong><span>${esc(venue(n).name)}, ${esc(venue(n).town)}</span></div>${acts(n)}`
      : `<div class="none"><h1>${t().noNext}</h1><p>${t().noNextTip}</p></div>`,
    `${round.length ? `<section><div class="head"><h2>${t().round}</h2><button class="text" data-act="results">${t().allRes}</button></div>${mine.map(card).join('')}${rest.map(g => gameRow(g, true)).join('')}</section>` : `<section><h2>${t().round}</h2><p class="soft">${t().noLast}</p></section>`}
    ${l && !mine.includes(l) ? `<section><h2>${t().last}</h2>${card(l)}</section>` : ''}
    <section><div class="head"><h2>${esc(comp.group)}</h2><button class="text" data-tab="table">${t().full}</button></div>${me ? `<table><tbody>${tableRows(short)}</tbody></table>` : ''}</section>
    ${after.length ? `<section><h2>${t().then}</h2>${after.map(g => gameRow(g, true)).join('')}</section>` : ''}`);
  },
  games() {
    let list = (scope === 'mine' ? L.teamGames(games, prefs.team) : games).filter(g => (g.status === 'scheduled') === (listing === 'coming')), out = '', key = '';
    if (listing === 'played') list = list.reverse(); // latest first
    for (const g of list) {
      const k = scope === 'mine' ? g.phase : g.date;
      if (k !== key) { out += `<h3 class="day">${esc(scope === 'mine' ? t()[k] : long(k))}</h3>`; key = k; }
      out += gameRow(g, scope === 'mine');
    }
    return page(seg('list', ['coming', 'played'], listing) + seg('scope', ['mine', 'all'], scope), out || `<section><p class="soft">${listing === 'coming' ? t().noNext : t().noPlayed}</p></section>`);
  },
  table() {
    const p = r => prefs.lang === 'it' ? Math.round(r.pct * 1000) : r.pct.toFixed(3).replace(/^0/, '');
    const st = L.standings(comp, games, replay), rows = st.map((r, i) => ({ team: r.team, pos: r.pos || i + 1, cells: [r.w, r.l, p(r), r.gb ? r.gb.toLocaleString(prefs.lang) : '-'] }));
    return page(`<p class="lead">${esc(comp.league)}, ${esc(comp.group)}</p>`, `<section><table><thead><tr><th></th><th></th><th>${t().w}</th><th>${t().l}</th><th>${t().pct}</th><th>${t().gb}</th></tr></thead><tbody>${tableRows(rows)}</tbody></table><p class="soft small" style="margin-top:14px">${st.official ? t().tabOff : t().tabCalc} ${t().gbTip}</p></section>`);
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
    return page(`<div id="ver" class="ver">${versionLine()}</div>`, `<section><h2>${t().myTeam}</h2><button class="pick" data-act="team">${badge(prefs.team)}<span>${esc(team(prefs.team).name)}</span><i>${t().change}</i></button></section><section><h2>${t().lang}</h2><div class="seg">${[['it', 'Italiano'], ['en', 'English']].map(([k, n]) => `<button data-lang="${k}" aria-pressed="${prefs.lang === k}">${n}</button>`).join('')}</div></section><section><h2>${t().theme}</h2><div class="seg">${['system', 'light', 'dark'].map(k => `<button data-theme-pick="${k}" aria-pressed="${prefs.theme === k}">${t()[k]}</button>`).join('')}</div></section><section><label class="row"><span>${t().logos}</span><input type="checkbox" role="switch" id="logos" ${prefs.logos ? 'checked' : ''}></label><p class="soft small">${t().logosT}</p></section><section><h2>${t().about}</h2><p>${t().aboutT}</p><p style="margin-top:12px"><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(comp.source)}calendars">${t().site}</a></p><p class="soft small" style="margin-top:10px">${t().src} ${esc(fmt(comp.updated, { day: 'numeric', month: 'long', year: 'numeric' }))}. Rundown ${VERSION}, GNeUR, GPL-3.0.</p></section>`);
  }
};
// Compares this copy with the version number published next to the app.
let latest = '';
const newer = (a, b) => { const x = a.split('.'), y = b.split('.'), i = [0, 1, 2].find(k => +x[k] !== +y[k]); return i !== undefined && +x[i] > +y[i]; };
const versionLine = () => {
  const out = /^\d/.test(latest) && newer(latest, VERSION);
  return `<p role="status"><b>${t().ver} ${VERSION}</b><span>${out ? `${t().vNew} ${latest}` : latest === 'offline' ? t().vOff : latest ? t().vLatest : t().vCheck}</span></p>${out ? `<button class="btn go" data-act="update">${t().vGo}</button>` : ''}`;
};
async function checkVersion() {
  try {
    const r = await fetch('version.json', { cache: 'no-store' }), v = r.ok ? (await r.json()).version : '';
    latest = /^\d+\.\d+\.\d+$/.test(v) ? v : 'offline';
  } catch { latest = 'offline'; }
  if ($('ver')) $('ver').innerHTML = versionLine();
}
const wanted = n => prefs.kinds[n.kind === 'cancelled' ? 'moved' : n.kind];

function draw(keepScroll) {
  const y = scrollY; try { sessionStorage.setItem('rundown.tab', tab); } catch { /* storage off */ }
  document.documentElement.lang = prefs.lang; applyTheme();
  games = L.seasonAt(comp, today, replay);
  const bar = $('replay'); bar.hidden = !replay;
  bar.innerHTML = `<div><button data-step="-1" aria-label="${t().prev}" ${today <= index.replayFrom ? 'disabled' : ''}>‹</button><p>${t().replay}<b>${esc(long(today))}</b></p><button data-step="1" aria-label="${t().next}" ${today >= index.replayTo ? 'disabled' : ''}>›</button></div>`;
  $('brand').innerHTML = tab === 'home' ? mark + 'Rundown' : esc(t()[tab]);
  $('tabs').innerHTML = `<div>${['home', 'games', 'table', 'news', 'settings'].map(k => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}><i>${icon(k)}</i>${t()[k]}</button>`).join('')}</div>`;
  $('view').innerHTML = views[tab](); fit();
  if (keepScroll) return scrollTo(0, y);
  scrollTo(0, 0);
}

function sheet(html, title) {
  $('sheet').innerHTML = `<div class="bar"><h2>${esc(title)}</h2><button class="btn" data-close style="min-height:44px">${t().close}</button></div>${html}`;
  if (!$('sheet').open) $('sheet').showModal();
}
const pickTeam = () => sheet(comp.group_teams.map(k => `<button class="pick" data-team="${k}" aria-pressed="${k === prefs.team}">${badge(k)}<span>${esc(team(k).name)}</span>${k === prefs.team ? '<i>✓</i>' : ''}</button>`).join(''), t().choose);
function gameSheet(id) {
  const g = games.find(x => x.id === id); if (!g) return;
  const before = games.filter(x => x.id !== g.id && L.has(x, g.away) && L.has(x, g.home) && x.score && x.status !== 'scheduled' && x.date <= g.date);
  const sc = g.score && g.status !== 'cancelled';
  sheet(`<div class="last">${[0, 1].map(i => `<span class="t side">${badge(i ? g.home : g.away, 32)}${esc(team(i ? g.home : g.away).short)}</span><span class="n">${sc ? num(g.score[i]) : ''}</span>`).join('')}</div>
  <p style="margin:12px 0 0"><b>${esc(long(g.date))}, ${esc(g.time || t().after1)}</b><br>${esc(venue(g).name)}, ${esc(venue(g).town)}${label(g) ? `<br>${esc(g.note?.[prefs.lang] || label(g))}` : ''}</p>
  ${g.status === 'scheduled' ? `<div style="margin-top:16px">${acts(g)}</div>` : ''}<h3>${t().h2h}</h3>${before.map(x => gameRow(x, true)).join('') || `<p class="soft">${t().noH2h}</p>`}`, t()[g.phase]);
}

const savePrefs = async () => {
  store.set('prefs', prefs);
  try { await (await caches.open('rundown-state')).put('prefs', new Response(JSON.stringify(prefs))); } catch { /* not available here */ }
};
function announce(list) {
  $('toast').innerHTML = list.slice(0, 3).map(n => { const x = L.noticeText(n, comp, prefs.team, prefs.lang); return `<div><b>${esc(x.title)}</b>${esc(x.body)}</div>`; }).join('');
  clearTimeout(announce.timer); announce.timer = setTimeout(() => { $('toast').innerHTML = ''; }, 5000);
  if (reg && prefs.notify && window.Notification?.permission === 'granted')
    for (const n of list) { const x = L.noticeText(n, comp, prefs.team, prefs.lang); reg.showNotification(x.title, { body: x.body, tag: n.id, icon: 'icons/icon-192.png', badge: 'icons/badge.png' }); }
}
function step(n) {
  const from = today; today = L.addDays(today, n); store.set('day', today); draw(true);
  if (n > 0) announce(L.notices(comp, games, prefs.team, today, true).filter(x => x.day > from && wanted(x)));
}
async function startBackground() {
  bg = false;
  try {
    if (!reg?.periodicSync) return;
    const p = await navigator.permissions.query({ name: 'periodic-background-sync' });
    if (p.state !== 'granted') return;
    await reg.periodicSync.register('check-games', { minInterval: 12 * 36e5 }); bg = true;
  } catch { /* stays off */ }
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) { if (e.target === $('sheet')) $('sheet').close(); return; }
  const d = b.dataset;
  if (d.tab) { tab = d.tab; draw(); if (tab === 'settings') checkVersion(); }
  else if (d.themePick) { prefs.theme = d.themePick; draw(true); await savePrefs(); }
  else if (d.list) { listing = d.list; draw(); }
  else if (d.act === 'results') { tab = 'games'; scope = 'all'; listing = 'played'; draw(); }
  else if (d.scope) { scope = d.scope; draw(); }
  else if (d.step) step(+d.step);
  else if (d.game) gameSheet(d.game);
  else if ('close' in d) $('sheet').close();
  else if (d.team) { prefs.team = d.team; $('toast').innerHTML = ''; await savePrefs(); $('sheet').close(); tab = 'home'; draw(); }
  else if (d.lang) { prefs.lang = d.lang; await savePrefs(); draw(true); }
  else if (d.act === 'team') pickTeam();
  else if (d.act === 'update') { b.disabled = true; b.textContent = t().vWait; try { await reg?.update(); } catch { /* the reload below still tries */ } setTimeout(() => location.reload(), 4000); }
  else if (d.act === 'notify') {
    prefs.notify = (await Notification.requestPermission()) === 'granted';
    await savePrefs(); if (prefs.notify) await startBackground(); draw(true);
  } else if (d.act === 'test') reg.showNotification(t().testT, { body: t().testB, tag: 'test', icon: 'icons/icon-192.png', badge: 'icons/badge.png' });
});
document.addEventListener('change', async e => {
  if (e.target.id === 'logos') { prefs.logos = e.target.checked; draw(true); return savePrefs(); }
  const k = e.target.dataset?.kind; if (!k) return;
  prefs.kinds[k] = e.target.checked; await savePrefs(); draw(true);
});

(async () => {
  try {
    const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.json(); };
    index = await get('data/index.json'); comp = await get(index.competitions[0].file);
  } catch { $('view').innerHTML = page('', `<section><p>${t().fail}</p></section>`); return; }
  replay = index.mode === 'replay';
  if (!comp.group_teams.includes(prefs.team)) prefs.team = comp.group_teams[0];
  const day = store.get('day');
  today = replay ? (day >= index.replayFrom && day <= index.replayTo ? day : index.replayStart) : L.localToday();
  try { const k = sessionStorage.getItem('rundown.tab'); if (views[k]) tab = k; } catch { /* storage off */ }
  draw(); await savePrefs(); if (tab === 'settings') checkVersion();
  document.fonts?.ready.then(fit); addEventListener('resize', fit);
  try {
    const sw = navigator.serviceWorker, updating = !!sw.controller; let done = false;
    sw.addEventListener('controllerchange', () => { if (updating && !done) { done = true; location.reload(); } });
    await sw.register('sw.js', { updateViaCache: 'none' });
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; reg?.update().catch(() => {}); if (tab === 'settings') checkVersion(); });
    reg = await navigator.serviceWorker.ready;
    if (prefs.notify) { await startBackground(); if (!replay) reg.active.postMessage('check'); }
    if (tab === 'news') draw(true);
  } catch { /* preview without a service worker */ }
})();
}
