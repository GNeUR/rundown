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
  const inGroup = (comp, id) => { const g = comp.groups.find(x => x.id === id), k = new Set(g ? g.teams : []); return x => x.phase === 'regular' && (k.has(x.away) || k.has(x.home)); };
  const teamGames = (games, t) => games.filter(g => has(g, t));
  const nextGame = (games, t, today) => teamGames(games, t).find(g => g.status === 'scheduled' && g.date >= today);
  const lastGame = (games, t) => teamGames(games, t).filter(g => g.score && g.status !== 'scheduled').pop();
  const outcome = (g, t) => {
    if (g.status !== 'final' || !g.score) return null;
    const [mine, theirs] = g.away === t ? g.score : [g.score[1], g.score[0]];
    return mine > theirs ? 'W' : mine < theirs ? 'L' : null;
  };

  function standings(comp, games, groupId, replay) {
    // Real season, or group phase over: the official table exactly as published on fibs.it.
    // Only the replay of past days works a table out, because FIBS does not publish past ones.
    const group = comp.groups.find(g => g.id === groupId);
    if (!group) return [];
    if (!replay) return Object.assign((group.table || []).slice(), { official: true });
    const reg = games.filter(inGroup(comp, groupId));
    if (group.table && reg.length && reg.every(g => g.status !== 'scheduled'))
      return Object.assign(group.table.slice(), { official: true });
    const rows = group.teams.map(t => {
      const res = teamGames(reg, t).map(g => outcome(g, t)).filter(Boolean);
      const w = res.filter(r => r === 'W').length, l = res.length - w;
      return { team: t, w, l, pct: res.length ? w / res.length : 0 };
    }).sort((a, b) => b.pct - a.pct || b.w - a.w || a.team.localeCompare(b.team));
    const top = rows[0];
    rows.forEach((r, i) => { r.pos = i && r.pct === rows[i - 1].pct && r.w === rows[i - 1].w ? rows[i - 1].pos : i + 1; r.gb = ((top.w - r.w) + (r.l - top.l)) / 2; });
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
      if ((g.status === 'cancelled' || g.status === 'postponed') && (replay || d >= -7))
        out.push({ id: g.id + ':cancelled', kind: 'cancelled', day: replay ? addDays(g.date, 1) : today, game: g });
      const old = seenGames && seenGames[g.id], now = stamp(g);
      if (old && old !== now && g.status === 'scheduled')
        out.push({ id: g.id + ':moved:' + now, kind: 'moved', day: today, game: g });
    }
    return out.sort((a, b) => b.day.localeCompare(a.day) || b.game.id.localeCompare(a.game.id));
  }
  // Some fields are published with just the name of the town.
  const placeText = v => v.name.replace(/\W/g, '') === v.town.replace(/\W/g, '') ? v.town : `${v.name}, ${v.town}`;
  const stamp = g => [g.date, g.time || '', g.venue].join('|');
  const stamps = games => Object.fromEntries(games.map(g => [g.id, stamp(g)]));

  function noticeText(n, comp, team, lang) {
    const g = n.game, it = lang === 'it', v = comp.venues[g.venue], T = t => comp.teams[t].short;
    const vs = `${T(g.away)} @ ${T(g.home)}`;
    const when = new Intl.DateTimeFormat(it ? 'it-IT' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(g.date)));
    const hour = g.time || (it ? 'dopo gara 1' : 'after game 1');
    const place = placeText(v);
    if (n.kind === 'result') {
      const r = outcome(g, team), s = `${T(g.away)} ${g.score[0]} - ${g.score[1]} ${T(g.home)}`;
      const title = r === 'W' ? (it ? `Vittoria ${T(team)}!` : `${T(team)} win!`) : r === 'L' ? (it ? `Sconfitta ${T(team)}` : `${T(team)} lose`) : (it ? 'Partita interrotta' : 'Game stopped');
      return { title, body: s + (g.note ? ` (${g.note[lang]})` : '') };
    }
    if (n.kind === 'cancelled') return { title: g.status === 'postponed' ? (it ? 'Partita rinviata' : 'Game postponed') : (it ? 'Partita non disputata' : 'Game not played'), body: `${vs}, ${when}${g.note ? ` (${g.note[lang]})` : ''}` };
    if (n.kind === 'moved') return { title: it ? 'Partita cambiata' : 'Game changed', body: `${vs}: ${when}, ${hour}. ${place}` };
    return { title: vs, body: `${when}, ${hour}. ${place}` };
  }

  root.Logic = { addDays, daysBetween, localToday, seasonAt, inGroup, teamGames, nextGame, lastGame, outcome, standings, notices, noticeText, placeText, stamps, has };
})(typeof self !== 'undefined' ? self : globalThis);
