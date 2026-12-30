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

  const byDate = (a, b) => (a.date + (a.time || '99') + a.id).localeCompare(b.date + (b.time || '99') + b.id);
  const rules = comp => root.Rules?.[comp.season]?.[comp.id];
  const code = g => g.id.slice(5, 7); // B00SC-S1-A0111: Serie C, semifinal 1

  // Number of each game inside its series. A stopped game and its continuation are the same game.
  function numbers(comp) {
    const no = {}, last = {};
    for (const g of comp.games.filter(g => g.phase !== 'regular').sort(byDate)) {
      const k = g.phase + code(g), p = last[k], again = p && (p.status === 'suspended' || p.status === 'postponed');
      no[g.id] = { no: p ? no[p.id].no + (again ? 0 : 1) : 1, after: again ? p.date : null }; last[k] = g;
    }
    return no;
  }

  // The series played after the regular season, in order, with games won so far.
  function seriesOf(comp, games) {
    const map = new Map(), r = rules(comp);
    for (const g of games) {
      if (g.phase === 'regular') continue;
      const k = g.phase + code(g);
      if (!map.has(k)) map.set(k, { key: k, code: code(g), phase: g.phase, rule: r?.phases[g.phase], teams: [g.away, g.home], wins: [0, 0], games: [] });
      const s = map.get(k); s.games.push(g);
      const w = outcome(g, s.teams[0]); if (w) s.wins[w === 'W' ? 0 : 1]++;
    }
    const order = r ? Object.keys(r.phases) : [];
    return [...map.values()].map(s => {
      s.need = s.rule ? (s.rule.best + 1) / 2 : null;
      const i = s.need ? s.wins.indexOf(s.need) : -1;
      s.winner = i < 0 ? null : s.teams[i]; s.loser = i < 0 ? null : s.teams[1 - i];
      return s;
    }).sort((a, b) => order.indexOf(a.phase) - order.indexOf(b.phase) || a.code.localeCompare(b.code));
  }
  // A game that is played only if the series is still open by then.
  const ifNeeded = (s, g) => !!s.need && g.status === 'scheduled' && g.no > s.wins[0] + s.wins[1] + s.need - Math.max(...s.wins);
  // Who the winner meets next: one team, or the two still playing for it.
  const nextRivals = (comp, all, s) => {
    const to = rules(comp)?.next[s.code], other = to && all.find(x => x.key !== s.key && rules(comp).next[x.code] === to);
    return !other ? [] : other.winner ? [other.winner] : other.teams;
  };

  // A group is over when FIBS lists no more games to play in it. In the replay, games that were never played are not waited for.
  const groupOver = (comp, games, id) => { const g = games.filter(inGroup(comp, id)); return g.length > 0 && !g.some(x => x.status === 'scheduled' && !x.idle); };
  // One place of the rules, like 1E: { pos, group, team }. The team is there only when the group is over and nobody shares the place;
  // leader is who holds it for now, in the published table.
  function slot(comp, games, s, replay) {
    if (comp.teams[s]) return { team: s };
    const pos = parseInt(s), group = s.slice(String(pos).length), rows = standings(comp, games, group, replay).filter(r => r.pos === pos);
    const only = rows.length === 1 && rows[0].w + rows[0].l > 0 ? rows[0].team : null, over = groupOver(comp, games, group);
    return { pos, group, team: over ? only : null, leader: over ? null : only };
  }
  // The series the rules plan for a phase, before FIBS publishes its games.
  function planned(comp, games, phase, replay) {
    const seeds = rules(comp)?.seeds?.[phase] || {}, out = new Set(seriesOf(comp, games).filter(s => s.phase === phase).map(s => s.code));
    return Object.entries(seeds).filter(([c]) => !out.has(c)).map(([c, x]) => ({ code: c, phase, slots: x.map(s => slot(comp, games, s, replay)), names: x }));
  }
  // What the rules and the final table of the group say about a team with no games left:
  // next (a place in a series), tie (shares a place that counts), wait (the group is still playing), end (season over).
  function outlook(comp, games, team, replay) {
    const r = rules(comp), id = comp.teams[team].group;
    if (!r?.seeds) return null;
    const find = s => Object.keys(r.seeds).flatMap(p => planned(comp, games, p, replay)).find(x => x.names.includes(s));
    const at = (x, s, row) => ({ kind: 'next', phase: x.phase, pos: row?.pos, group: id, rival: x.slots[1 - x.names.indexOf(s)] });
    if (!id) { const x = find(team); return x ? at(x, team) : null; }
    const mine = games.filter(g => g.phase === 'regular' && has(g, team));
    if (!mine.length || mine.some(g => g.status === 'scheduled' && !g.idle)) return null;
    if (!groupOver(comp, games, id)) return { kind: 'wait', group: id };
    const table = standings(comp, games, id, replay), row = table.find(x => x.team === team), same = table.filter(x => x.pos === row?.pos).length;
    if (!row) return null;
    const last = r.down?.last[id] || 0, counts = Object.values(r.seeds).flatMap(p => Object.values(p)).flat(), places = Array.from({ length: same }, (_, i) => row.pos + i);
    // The place leads to a series, but FIBS has already published it with another team: a tie that was settled, or a withdrawal.
    const taken = places.some(p => counts.includes(p + id)) && places.every(p => !counts.includes(p + id) || !find(p + id));
    if (taken) return { kind: 'end', pos: row.pos, group: id, skipped: true };
    if (same > 1 && (places.some(p => counts.includes(p + id)) || places.includes(table.length - last) && places.includes(table.length - last + 1))) return { kind: 'tie', pos: row.pos, group: id };
    const s = row.pos + id, x = find(s);
    return x ? at(x, s, row) : { kind: 'end', pos: row.pos, group: id };
  }

  // Where a team stands after the regular season: { kind, phase, to, rival }, or null when there is nothing to say.
  function fate(comp, games, team, replay) {
    const r = rules(comp), s = seriesOf(comp, games).filter(x => x.teams.includes(team)).pop();
    if (!r) return null;
    if (s) {
      const rival = s.teams.find(x => x !== team), out = { phase: s.phase, rival, series: s };
      if (!s.winner) return { ...out, kind: 'playing' };
      const o = s.winner === team ? s.rule.win : s.rule.lose, won = s.winner === team;
      return o.next ? { kind: 'through', phase: o.next, series: s } : o.title ? { ...out, kind: 'title' } : o.up ? { ...out, kind: 'up', to: o.up } : o.down ? { ...out, kind: 'down', to: o.down } : { ...out, kind: won ? 'safe' : 'out', to: o.stay };
    }
    const group = comp.teams[team].group, n = r.down?.last[group], o = outlook(comp, games, team, replay);
    if (!n || !o || o.kind !== 'end') return o;
    const table = standings(comp, games, group, replay);
    return table.slice(-n).some(x => x.team === team) ? { kind: 'down', to: r.down.to } : o;
  }

  // The whole league is done: no games left and every series of the rules played and won.
  function seasonOver(comp, games) {
    const r = rules(comp), all = seriesOf(comp, games);
    return !!r && !games.some(g => g.status === 'scheduled' && !g.idle) && all.every(s => s.winner) && Object.keys(r.phases).every(p => all.some(s => s.phase === p));
  }

  // The season as it was known on the morning of `today`.
  // Replay hides scores and cancellations of games not played yet.
  function seasonAt(comp, today, replay) {
    const no = numbers(comp);
    const list = comp.games
      .filter(g => !replay || ((!g.since || g.since <= today) && !(no[g.id]?.after >= today)))
      .map(g => {
        const future = replay && g.date >= today;
        return { ...g, no: no[g.id]?.no, idle: future && g.status === 'cancelled', status: future ? 'scheduled' : g.status, score: future ? null : g.score, note: future ? null : g.note };
      })
      .sort(byDate);
    // Once a series is won, the games left in it are not played.
    for (const s of seriesOf(comp, list)) if (s.winner) for (const g of s.games) if (g.status === 'scheduled') { g.status = 'cancelled'; g.note = { it: 'non più necessaria', en: 'no longer needed' }; }
    return list;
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
    if (group.table && reg.length && reg.every(g => g.status !== 'scheduled' || g.idle))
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
    // The group is over and the rules give the team a place in a series: said once, before the schedule is out.
    const id = comp.teams[team].group, last = id && games.filter(inGroup(comp, id)).filter(g => !g.idle && g.status !== 'cancelled').pop();
    if (last) {
      const day = replay ? addDays(last.date, 1) : today;
      const o = day <= today ? outlook(comp, replay ? seasonAt(comp, day, true) : games, team, replay) : null;
      if (o?.kind === 'next') out.push({ id: `${comp.season}:${o.phase}:next`, kind: 'next', day, outlook: o });
    }
    const order = n => n.game?.id || '';
    return out.sort((a, b) => b.day.localeCompare(a.day) || order(b).localeCompare(order(a)));
  }
  // Some fields are published with just the name of the town.
  const placeText = v => v.name.replace(/\W/g, '') === v.town.replace(/\W/g, '') ? v.town : `${v.name}, ${v.town}`;
  const STAGE = {
    it: { quarter: 'Quarti di finale', semi: 'Semifinale', final: 'Finale', series: 'Finale scudetto', promo: 'Playoff promozione', playoff: 'Playoff promozione', playout: 'Play-out salvezza', game: 'gara' },
    en: { quarter: 'Quarterfinal', semi: 'Semifinal', final: 'Final', series: 'Title series', promo: 'Promotion playoff', playoff: 'Promotion playoff', playout: 'Relegation playoff', game: 'game' }
  };
  const ORD = { it: ['', 'prima', 'seconda', 'terza', 'quarta', 'quinta', 'sesta', 'settima', 'ottava'], en: ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'] };
  const slotName = (comp, s, lang) => s.team ? comp.teams[s.team].short : lang === 'it' ? `la ${ORD.it[s.pos]} del Girone ${s.group}` : `the ${ORD.en[s.pos]} of Group ${s.group}`;
  const TOWARDS = {
    it: { quarter: 'Verso i quarti di finale', semi: 'Verso la semifinale', promo: 'Verso i playoff promozione', playoff: 'Verso i playoff promozione', playout: 'Verso i play-out salvezza' },
    en: { quarter: 'Next: the quarterfinals', semi: 'Next: the semifinals', promo: 'Next: the promotion playoffs', playoff: 'Next: the promotion playoffs', playout: 'Next: the relegation playoffs' }
  };
  // First game day of a phase in the rules, in words, or '' when they do not give it.
  function planDate(comp, phase, lang) {
    const d = rules(comp)?.dates?.[phase]; if (!d) return '';
    const f = (x, i) => i < d.length - 1 && x.slice(0, 7) === d[i + 1].slice(0, 7) ? String(+x.slice(8)) : new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(x)));
    return d.map(f).join(lang === 'it' ? ' o ' : ' or ');
  }
  function outlookText(comp, o, lang) {
    const it = lang === 'it', d = planDate(comp, o.phase, lang), r = slotName(comp, o.rival, lang);
    const now = o.rival.leader ? (it ? `, al momento ${comp.teams[o.rival.leader].short}` : `, for now ${comp.teams[o.rival.leader].short}`) : '';
    return (it ? `Avversaria: ${r}${now}.` : `Opponent: ${r}${now}.`) + (d ? (it ? ` Gara 1 prevista il ${d}.` : ` Game 1 is planned for ${d}.`) : '');
  }
  const stage = (g, lang) => g.phase === 'regular' ? '' : `${STAGE[lang][g.phase]}, ${STAGE[lang].game} ${g.no}`;
  const stamp = g => [g.date, g.time || '', g.venue].join('|');
  const stamps = games => Object.fromEntries(games.map(g => [g.id, stamp(g)]));

  function noticeText(n, comp, team, lang) {
    if (n.kind === 'next') return { title: TOWARDS[lang][n.outlook.phase], body: `${comp.teams[team].short}: ${outlookText(comp, n.outlook, lang)}` };
    const g = n.game, it = lang === 'it', v = comp.venues[g.venue], T = t => comp.teams[t].short;
    const vs = `${T(g.away)} @ ${T(g.home)}`;
    const when = new Intl.DateTimeFormat(it ? 'it-IT' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(g.date)));
    const hour = g.time || (it ? 'dopo gara 1' : 'after game 1');
    const place = placeText(v), st = stage(g, lang), pre = st ? st + '. ' : '';
    if (n.kind === 'result') {
      const r = outcome(g, team), s = `${T(g.away)} ${g.score[0]} - ${g.score[1]} ${T(g.home)}`;
      const title = r === 'W' ? (it ? `Vittoria ${T(team)}!` : `${T(team)} win!`) : r === 'L' ? (it ? `Sconfitta ${T(team)}` : `${T(team)} lose`) : (it ? 'Partita interrotta' : 'Game stopped');
      return { title, body: pre + s + (g.note ? ` (${g.note[lang]})` : '') };
    }
    if (n.kind === 'cancelled') return { title: g.status === 'postponed' ? (it ? 'Partita rinviata' : 'Game postponed') : (it ? 'Partita non disputata' : 'Game not played'), body: `${pre}${vs}, ${when}${g.note ? ` (${g.note[lang]})` : ''}` };
    if (n.kind === 'moved') return { title: it ? 'Partita cambiata' : 'Game changed', body: `${pre}${vs}: ${when}, ${hour}. ${place}` };
    return { title: vs, body: `${pre}${when}, ${hour}. ${place}` };
  }

  root.Logic = { seasonOver, planned, planDate, slotName, outlookText, TOWARDS, wantedKind: k => k === 'cancelled' ? 'moved' : k === 'next' ? 'soon' : k, rules, seriesOf, ifNeeded, nextRivals, fate, stage, STAGE, addDays, daysBetween, localToday, seasonAt, inGroup, teamGames, nextGame, lastGame, outcome, standings, notices, noticeText, placeText, stamps, has };
})(typeof self !== 'undefined' ? self : globalThis);
