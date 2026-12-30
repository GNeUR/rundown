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

  // Games without a time are played right after another one of the same teams that day.
  // The number of that game: its place in the series, or 1 for the first of a regular season doubleheader. Null if there is none.
  function follows(comp, no, g) {
    if (g.time) return null;
    const p = comp.games.filter(x => x.id !== g.id && x.time && x.date === g.date && x.phase === g.phase && has(x, g.away) && has(x, g.home)).sort(byDate).pop();
    return p ? no[p.id]?.no || 1 : null;
  }
  const timeText = (g, lang) => g.time || (g.after ? (lang === 'it' ? `dopo gara ${g.after}` : `after game ${g.after}`) : lang === 'it' ? 'orario da definire' : 'time to be set');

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
    const left = games.filter(inGroup(comp, group)).filter(g => g.status === 'scheduled' && !g.idle), only = rows.length === 1 && rows[0].w + rows[0].l > 0 ? rows[0].team : null;
    return { pos, group, left, team: groupOver(comp, games, group) ? only : null };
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
        return { ...g, no: no[g.id]?.no, after: follows(comp, no, g), idle: future && g.status === 'cancelled', status: future ? 'scheduled' : g.status, score: future ? null : g.score, note: future ? null : g.note };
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
      // Said again when an opponent that was still open gets its name.
      const i = rivalInfo(comp, games, team, replay);
      if (i?.later && i.day <= today && (replay || daysBetween(i.day, today) <= 7)) out.push({ id: `${comp.season}:${i.phase}:rival`, kind: 'next', day: replay ? i.day : today, rival: i });
    }
    const order = n => n.game?.id || '';
    return out.sort((a, b) => b.day.localeCompare(a.day) || order(b).localeCompare(order(a)));
  }
  // Some fields are published with just the name of the town.
  const placeText = v => v.name.replace(/\W/g, '') === v.town.replace(/\W/g, '') ? v.town : `${v.name}, ${v.town}`;
  const STAGE = {
    it: { quarter: 'Quarti di finale', semi: 'Semifinale', final: 'Finale', series: 'Finale scudetto', promo: 'Playoff promozione', playoff: 'Playoff promozione', playout: 'Playout salvezza', game: 'gara' },
    en: { quarter: 'Quarterfinal', semi: 'Semifinal', final: 'Final', series: 'Championship series', promo: 'Promotion playoff', playoff: 'Promotion playoff', playout: 'Relegation playoff', game: 'game' }
  };
  const ORD = { it: ['', 'prima', 'seconda', 'terza', 'quarta', 'quinta', 'sesta', 'settima', 'ottava'], en: ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'] };
  const slotName = (comp, s, lang) => s.team ? comp.teams[s.team].short : lang === 'it' ? `la ${ORD.it[s.pos]} del Girone ${s.group}` : `the team in ${ORD.en[s.pos]} place in Group ${s.group}`;
  const TOWARDS = {
    it: { quarter: 'Verso i quarti di finale', semi: 'Verso la semifinale', promo: 'Verso i playoff promozione', playoff: 'Verso i playoff promozione', playout: 'Verso i playout salvezza' },
    en: { quarter: 'Heading for the quarterfinals', semi: 'Heading for the semifinals', promo: 'Heading for the promotion playoffs', playoff: 'Heading for the promotion playoffs', playout: 'Heading for the relegation playoffs' }
  };
  const GOES = {
    it: { quarter: 'va ai quarti di finale', semi: 'va in semifinale', promo: 'va ai playoff promozione', playoff: 'va ai playoff promozione', playout: 'va ai playout per non retrocedere' },
    en: { quarter: 'goes to the quarterfinals', semi: 'goes to the semifinals', promo: 'goes to the promotion playoffs', playoff: 'goes to the promotion playoffs', playout: 'goes to the relegation playoffs' }
  };
  // First game day of a phase in the rules, in words, or '' when they do not give it.
  function planDate(comp, phase, lang) {
    const d = rules(comp)?.dates?.[phase]; if (!d) return '';
    const f = (x, i) => i < d.length - 1 && x.slice(0, 7) === d[i + 1].slice(0, 7) ? String(+x.slice(8)) : new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(x)));
    return d.map(f).join(lang === 'it' ? ' o ' : ' or ');
  }
  // Dates inside a sentence. Italian changes the article before 8 and 11.
  const dayName = (d, lang) => new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(d)));
  const onDay = (text, lang) => lang === 'en' ? `on ${text}` : /^(8|11)\b/.test(text) ? `l’${text}` : `il ${text}`;
  const untilDay = (text, lang) => lang === 'en' ? `until ${text}` : /^(8|11)\b/.test(text) ? `fino all’${text}` : `fino al ${text}`;
  const finished = (name, pos, group, lang) => lang === 'it' ? `${name} ha finito il Girone ${group} ${pos === 8 || pos === 11 ? 'all’' : 'al '}${pos}° posto` : `${name} finished ${ORD.en[pos] || `number ${pos}`} in Group ${group}`;
  // Three plain sentences or so: where the team finished, who it meets, when. The opponent is named only when it is certain.
  function outlookText(comp, o, team, today, lang) {
    const it = lang === 'it', T = k => comp.teams[k].short, r = o.rival, out = [], d = planDate(comp, o.phase, lang), me = T(team);
    out.push(o.pos ? finished(me, o.pos, o.group, lang) + (it ? ` e per regolamento ${GOES.it[o.phase]}.` : ` and, under the rules, ${GOES.en[o.phase]}.`) : it ? `${me} ${GOES.it[o.phase]}, ammessa direttamente dal regolamento.` : `${me} ${GOES.en[o.phase]} directly, as the rules say.`);
    if (r.team) out.push(!r.pos ? (it ? `Giocherà contro ${T(r.team)}, ammessa direttamente dal regolamento.` : `The opponent is ${T(r.team)}, let in directly by the rules.`) : (it ? `Giocherà contro ${T(r.team)}, che ha finito il Girone ${r.group} al ${r.pos}° posto.` : `The opponent is ${T(r.team)}, who finished ${ORD.en[r.pos]} in Group ${r.group}.`));
    else {
      const who = slotName(comp, r, lang), last = r.left.length ? r.left.at(-1).date : null, x = r.left[0], day = y => y === today ? (it ? 'oggi' : 'today') : onDay(dayName(y, lang), lang);
      out.push(it ? 'L’avversaria non è ancora decisa.' : 'The opponent is not decided yet.');
      out.push(!last ? (it ? `Sarà ${who}, ma più squadre sono a pari merito e deve scegliere la FIBS.` : `It will be ${who}, but teams are level there and FIBS has to choose.`)
        : r.left.length === 1 ? (it ? `Sarà ${who}, dove manca solo ${T(x.away)} contro ${T(x.home)}, che si gioca ${day(x.date)}.` : `It will be ${who}. The only game left there is ${T(x.away)} against ${T(x.home)}, ${day(x.date)}.`)
          : (it ? `Sarà ${who}, dove si gioca ancora ${untilDay(dayName(last, lang), lang)}.` : `It will be ${who}, which plays ${untilDay(dayName(last, lang), lang)}.`));
    }
    if (d) out.push(it ? `La prima partita è prevista ${onDay(d, lang)}.` : `The first game is planned for ${d}.`);
    return out;
  }
  // Who the team met when the opponent came out of a group that ended later, and how that team got there.
  function rivalInfo(comp, games, team, replay) {
    const r = rules(comp), id = comp.teams[team].group, s = seriesOf(comp, games).find(x => x.teams.includes(team) && r?.seeds?.[x.phase]), o = s ? null : outlook(comp, games, team, replay);
    const rival = s ? s.teams.find(x => x !== team) : o?.kind === 'next' ? o.rival.team : null, other = rival && comp.teams[rival].group;
    if (!id || !other) return null;
    const end = g => games.filter(inGroup(comp, g)).filter(x => x.status !== 'scheduled' && x.status !== 'cancelled').pop(), last = end(other), row = standings(comp, games, other, replay).find(x => x.team === rival);
    if (!last || !row || !groupOver(comp, games, other)) return null;
    return { rival, phase: s ? s.phase : o.phase, group: other, pos: row.pos, last, later: last.date > end(id).date, alone: games.filter(inGroup(comp, other)).filter(x => x.score && x.date === last.date).length === 1, day: addDays(last.date, 1), started: !!s && s.games.some(g => g.score) };
  }
  function rivalText(comp, i, lang) {
    const it = lang === 'it', T = k => comp.teams[k].short, g = i.last, won = outcome(g, i.rival) === 'W', sc = g.score && [Math.max(...g.score), Math.min(...g.score)], foe = T(g.away === i.rival ? g.home : g.away);
    return finished(T(i.rival), i.pos, i.group, lang) + '.' + (won && i.alone ? (it ? ` Nell’ultima partita del girone, ${onDay(dayName(g.date, lang), lang)}, ha battuto ${foe} ${sc[0]} a ${sc[1]}.` : ` In the last game of the group, ${onDay(dayName(g.date, lang), lang)}, they beat ${foe} ${sc[0]}-${sc[1]}.`) : '');
  }
  const stage = (g, lang) => g.phase === 'regular' ? '' : `${STAGE[lang][g.phase]}, ${STAGE[lang].game} ${g.no}`;
  const stamp = g => [g.date, g.time || '', g.venue].join('|');
  const stamps = games => Object.fromEntries(games.map(g => [g.id, stamp(g)]));

  function noticeText(n, comp, team, lang) {
    if (n.rival) return { title: lang === 'it' ? `L’avversaria è ${comp.teams[n.rival.rival].short}` : `The opponent is ${comp.teams[n.rival.rival].short}`, body: rivalText(comp, n.rival, lang) };
    if (n.kind === 'next') return { title: TOWARDS[lang][n.outlook.phase], body: outlookText(comp, n.outlook, team, n.day, lang).join(' ') };
    const g = n.game, it = lang === 'it', v = comp.venues[g.venue], T = t => comp.teams[t].short;
    const vs = `${T(g.away)} @ ${T(g.home)}`;
    const when = new Intl.DateTimeFormat(it ? 'it-IT' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(g.date)));
    const hour = g.time ? (it ? ` alle ${g.time}` : ` at ${g.time}`) : `, ${timeText(g, lang)}`;
    const place = placeText(v), st = stage(g, lang), pre = st ? st + '. ' : '';
    if (n.kind === 'result') {
      const r = outcome(g, team), s = `${T(g.away)} ${g.score[0]} - ${g.score[1]} ${T(g.home)}`;
      const title = r === 'W' ? (it ? `Vittoria ${T(team)}!` : `Win for ${T(team)}!`) : r === 'L' ? (it ? `Sconfitta ${T(team)}` : `Loss for ${T(team)}`) : (it ? 'Partita interrotta' : 'Game stopped');
      return { title, body: pre + s + (g.note ? ` (${g.note[lang]})` : '') };
    }
    if (n.kind === 'cancelled') return { title: g.status === 'postponed' ? (it ? 'Partita rinviata' : 'Game postponed') : (it ? 'Partita non disputata' : 'Game not played'), body: `${pre}${vs}, ${when}${g.note ? ` (${g.note[lang]})` : ''}` };
    if (n.kind === 'moved') return { title: it ? 'Partita cambiata' : 'Game changed', body: it ? `${pre}${vs} ora si gioca ${when}${hour}. Il campo è ${place}.` : `${pre}${vs} is now on ${when}${hour}. The field is ${place}.` };
    return { title: vs, body: `${pre}${when.replace(/^./, c => c.toUpperCase())}${hour}. ${place}` };
  }

  // Notices that arrive at the same moment become one, with a title that sums them up and one line each. Phones drop the sound of
  // notifications sent together, so a separate one for each would go unheard.
  const COUNT = { it: ['', 'una', 'due', 'tre', 'quattro', 'cinque', 'sei'], en: ['', 'one', 'two', 'three', 'four', 'five', 'six'] };
  function bundle(list, comp, team, lang) {
    if (!list.length) return null;
    // A game that changed or is off already says so, and its reminder would only repeat or contradict it.
    const all = list.filter(n => n.kind !== 'soon' || !list.some(m => ['moved', 'cancelled'].includes(m.kind) && m.game.id === n.game.id)), tag = all.map(n => n.id).sort().join('|');
    if (all.length === 1) return { ...noticeText(all[0], comp, team, lang), tag };
    const it = lang === 'it', T = k => comp.teams[k].short, me = T(team), order = ['result', 'cancelled', 'moved', 'next', 'soon'];
    const count = n => COUNT[lang][n] || String(n), cap = s => s.replace(/^./, c => c.toUpperCase()), and = x => x.length < 2 ? x.join('') : x.slice(0, -1).join(', ') + (it ? ' e ' : ' and ') + x.at(-1);
    const when = g => new Intl.DateTimeFormat(it ? 'it-IT' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(ms(g.date)));
    const vs = g => `${T(g.away)} @ ${T(g.home)}`, pre = (g, nos) => g.phase === 'regular' ? '' : `${STAGE[lang][g.phase]}, ${it ? (nos.length > 1 ? 'gare' : 'gara') : nos.length > 1 ? 'games' : 'game'} ${and(nos)}. `;
    const sorted = [...all].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || (a.game?.date || '').localeCompare(b.game?.date || '') || (a.game?.time || '99').localeCompare(b.game?.time || '99') || (a.game?.id || '').localeCompare(b.game?.id || ''));
    const lines = [], same = new Map(); // two games between the same teams on the same day share one line
    for (const n of sorted) {
      const g = n.game;
      if (n.kind === 'soon' || n.kind === 'cancelled') {
        const key = [n.kind, g.phase, vs(g), g.date, ...(n.kind === 'soon' ? [g.venue] : [g.status, g.note?.[lang]])].join('|');
        if (same.has(key)) same.get(key).push(g); else { same.set(key, [g]); lines.push({ kind: n.kind, gs: same.get(key) }); }
      } else if (n.kind === 'result' || n.kind === 'moved') lines.push(noticeText(n, comp, team, lang).body);
      else { const x = noticeText(n, comp, team, lang); lines.push(`${x.title}. ${x.body}`); }
    }
    const off = gs => {
      const g = gs[0], n = gs.length, late = g.status === 'postponed', day = `${vs(g)} ${it ? 'di' : 'on'} ${when(g)}`;
      const what = it ? (n > 1 ? `Le ${count(n)} partite ${day} ${late ? 'sono state rinviate' : 'non sono state giocate'}` : `${day} ${late ? 'è stata rinviata' : 'non è stata giocata'}`)
        : n > 1 ? `The ${count(n)} games ${day} were ${late ? 'postponed' : 'not played'}` : `${day} was ${late ? 'postponed' : 'not played'}`;
      return pre(g, gs.map(x => x.no)) + what + (g.note ? ` (${n > 1 ? g.note[lang].replace('non più necessaria', 'non più necessarie') : g.note[lang]})` : '');
    };
    const text = gs => {
      const g = gs[0], hours = gs.filter(x => x.time || x.after).map(x => x.time ? (it ? `alle ${x.time}` : `at ${x.time}`) : timeText(x, lang));
      return `${pre(g, gs.map(x => x.no))}${vs(g)}, ${when(g)}${g.time || g.after ? ' ' + and(hours) : ', ' + timeText(g, lang)}. ${placeText(comp.venues[g.venue])}`;
    };
    const kinds = new Set(all.map(n => n.kind)), res = all.map(n => n.kind === 'result' ? outcome(n.game, team) : ''), won = res.filter(r => r === 'W').length, lost = res.filter(r => r === 'L').length;
    const title = kinds.size > 1 ? (it ? `${cap(count(all.length))} novità per ${me}` : `${cap(count(all.length))} updates for ${me}`)
      : kinds.has('soon') ? (it ? `${cap(count(all.length))} partite in arrivo per ${me}` : `${cap(count(all.length))} games coming up for ${me}`)
        : !kinds.has('result') ? (it ? `${cap(count(all.length))} cambi di programma per ${me}` : `${cap(count(all.length))} schedule changes for ${me}`)
          : won === all.length ? (it ? `${cap(count(won))} vittorie per ${me}!` : `${cap(count(won))} wins for ${me}!`)
            : lost === all.length ? (it ? `${cap(count(lost))} sconfitte per ${me}` : `${cap(count(lost))} losses for ${me}`)
              : won === 1 && lost === 1 && all.length === 2 ? (it ? `Una vittoria e una sconfitta per ${me}` : `A win and a loss for ${me}`)
                : (it ? `${cap(count(all.length))} risultati per ${me}` : `${cap(count(all.length))} results for ${me}`);
    return { title, body: lines.map(x => typeof x === 'string' ? x : x.kind === 'soon' ? text(x.gs) : off(x.gs)).join('\n'), tag };
  }

  root.Logic = { bundle, timeText, seasonOver, planned, planDate, slotName, outlookText, rivalInfo, rivalText, finished, onDay, untilDay, dayName, inOpen: (comp, games, id) => games.filter(inGroup(comp, id)).filter(g => g.status === 'scheduled' && !g.idle), TOWARDS, wantedKind: k => k === 'cancelled' ? 'moved' : k === 'next' ? 'soon' : k, rules, seriesOf, ifNeeded, nextRivals, fate, stage, STAGE, addDays, daysBetween, localToday, seasonAt, inGroup, teamGames, nextGame, lastGame, outcome, standings, notices, noticeText, placeText, stamps, has };
})(typeof self !== 'undefined' ? self : globalThis);
