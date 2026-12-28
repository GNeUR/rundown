/* Rundown - shared rules, used by the page and by the service worker.
   Copyright (C) 2026 GNeUR. This program is free software: you can redistribute it and/or modify it under the terms of the
   GNU General Public License as published by the Free Software Foundation, either version 3 of the
   License, or (at your option) any later version. It comes with ABSOLUTELY NO WARRANTY.
   See the LICENSE file or <https://www.gnu.org/licenses/>.
   SPDX-License-Identifier: GPL-3.0-or-later */
(function (root) {
  const DAY = 864e5;
  const ms = d => Date.parse(d + 'T12:00:00Z');
  const addDays = (d, n) => new Date(ms(d) + n * DAY).toISOString().slice(0, 10);
  const daysBetween = (a, b) => Math.round((ms(b) - ms(a)) / DAY);
  const localToday = () => {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };

  // The season as it was known on the morning of `today`.
  // Replay hides scores and cancellations of games not played yet.
  function seasonAt(comp, today, replay) {
    return comp.games
      .filter(g => !replay || !g.since || g.since <= today)
      .map(g => {
        const future = replay && g.date >= today;
        return { ...g, status: future ? 'scheduled' : g.status, score: future ? null : g.score, note: future ? null : g.note };
      })
      .sort((a, b) => (a.date + (a.time || '99') + a.id).localeCompare(b.date + (b.time || '99') + b.id));
  }

  const has = (g, t) => g.away === t || g.home === t;
  const teamGames = (games, t) => games.filter(g => has(g, t));
  const nextGame = (games, t, today) => teamGames(games, t).find(g => g.status === 'scheduled' && g.date >= today);
  const lastGame = (games, t) => teamGames(games, t).filter(g => g.score && g.status !== 'scheduled').pop();
  const outcome = (g, t) => {
    if (g.status !== 'final' || !g.score) return null;
    const [mine, theirs] = g.away === t ? g.score : [g.score[1], g.score[0]];
    return mine > theirs ? 'W' : mine < theirs ? 'L' : null;
  };

  function standings(comp, games, replay) {
    // Real season, or season over: the official table exactly as published on fibs.it.
    // Only the replay of past days works a table out, because FIBS does not publish past ones.
    if (!replay) return Object.assign((comp.official_standings || []).slice(), { official: true });
    const reg = games.filter(g => g.phase === 'regular');
    if (comp.official_standings && reg.length && reg.every(g => g.status !== 'scheduled'))
      return Object.assign(comp.official_standings.slice(), { official: true });
    const rows = comp.group_teams.map(t => {
      const all = teamGames(games, t).filter(g => g.phase === 'regular');
      const res = all.map(g => outcome(g, t)).filter(Boolean);
      const w = res.filter(r => r === 'W').length, l = res.length - w;
      return { team: t, w, l, pct: res.length ? w / res.length : 0, last: res.slice(-5) };
    }).sort((a, b) => b.pct - a.pct || b.w - a.w || a.team.localeCompare(b.team));
    const top = rows[0];
    rows.forEach(r => { r.gb = ((top.w - r.w) + (r.l - top.l)) / 2; });
    return rows;
  }

  // Notices for one team. Replay: the full history up to today.
  // Live: only what is worth telling now (the caller skips ids already sent).
  function notices(comp, games, team, today, replay, seenGames) {
    const out = [];
    for (const g of teamGames(games, team)) {
      const d = daysBetween(today, g.date);
      if (replay ? d <= 1 : (d === 0 || d === 1) && g.status === 'scheduled')
        out.push({ id: g.id + ':soon', kind: 'soon', day: addDays(g.date, -1), game: g });
      if (g.score && g.status !== 'scheduled' && (replay || d >= -7))
        out.push({ id: g.id + ':result', kind: 'result', day: replay ? addDays(g.date, 1) : today, game: g });
      if (g.status === 'cancelled' && (replay || d >= -7))
        out.push({ id: g.id + ':cancelled', kind: 'cancelled', day: replay ? addDays(g.date, 1) : today, game: g });
      const old = seenGames && seenGames[g.id], now = stamp(g);
      if (old && old !== now && g.status === 'scheduled')
        out.push({ id: g.id + ':moved:' + now, kind: 'moved', day: today, game: g });
    }
    return out.sort((a, b) => b.day.localeCompare(a.day) || b.game.id.localeCompare(a.game.id));
  }
  const stamp = g => [g.date, g.time || '', g.venue].join('|');
  const stamps = games => Object.fromEntries(games.map(g => [g.id, stamp(g)]));

  function noticeText(n, comp, team, lang) {
    const g = n.game, it = lang === 'it', v = comp.venues[g.venue], T = t => comp.teams[t].short;
    const vs = `${T(g.away)} @ ${T(g.home)}`;
    const when = new Intl.DateTimeFormat(it ? 'it-IT' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(g.date)));
    const hour = g.time || (it ? 'dopo gara 1' : 'after game 1');
    const place = `${v.name}, ${v.town}`;
    if (n.kind === 'result') {
      const r = outcome(g, team), s = `${T(g.away)} ${g.score[0]} - ${g.score[1]} ${T(g.home)}`;
      const title = r === 'W' ? (it ? `Vittoria ${T(team)}!` : `${T(team)} win!`) : r === 'L' ? (it ? `Sconfitta ${T(team)}` : `${T(team)} lose`) : (it ? 'Partita interrotta' : 'Game stopped');
      return { title, body: s + (g.note ? ` (${g.note[lang]})` : '') };
    }
    if (n.kind === 'cancelled') return { title: it ? 'Partita non disputata' : 'Game not played', body: `${vs}, ${when}` };
    if (n.kind === 'moved') return { title: it ? 'Partita cambiata' : 'Game changed', body: `${vs}: ${when}, ${hour}. ${place}` };
    return { title: vs, body: `${when}, ${hour}. ${place}` };
  }

  root.Logic = { addDays, daysBetween, localToday, seasonAt, teamGames, nextGame, lastGame, outcome, standings, notices, noticeText, stamps, has };
})(typeof self !== 'undefined' ? self : globalThis);
