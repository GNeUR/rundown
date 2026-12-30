/* Rundown - what the games after the regular season are worth, one entry per season and league.
   Copyright (C) 2026 GNeUR. This program is free software: you can redistribute it and/or modify it under the terms of the
   GNU General Public License as published by the Free Software Foundation, either version 3 of the
   License, or (at your option) any later version. It comes with ABSOLUTELY NO WARRANTY.
   See the LICENSE file or <https://www.gnu.org/licenses/>.
   SPDX-License-Identifier: GPL-3.0-or-later

   Copied from the FIBS rules of the season. A season that is not here still shows phases and series,
   but the app says nothing about promotions: it never guesses.
   best: longest a series can be. win and lose: what happens to the two teams
   (next: goes on; up, down: changes league; stay: remains; title: champion).
   seeds: series code -> the two places that meet, known before the schedule is out (1E: first of group E).
   dates: first game day of a phase, first and last possible, where the rules give it.
   next: series code -> series its winner goes to. The code is in the FIBS game number. */
(function (root) {
  const doc = 'https://static.wbsc.org/uploads/federations/2/cms/documents/4766336e-deef-1bae-8dd0-2a256c1ee68b.pdf';
  root.Rules = {
    2026: {
      'a-gold': {
        doc, down: { to: 'Serie A Silver', last: { A: 1, B: 1 } },
        phases: { quarter: { best: 5, win: { next: 'semi' }, lose: { stay: 'Serie A Gold' } }, semi: { best: 7, win: { next: 'series' }, lose: { stay: 'Serie A Gold' } }, series: { best: 7, win: { title: true }, lose: { stay: 'Serie A Gold' } } },
        dates: { quarter: ['2026-07-31'], semi: ['2026-08-14'], series: ['2026-08-27'] },
        seeds: { quarter: { QA: ['1A', '4B'], QB: ['1B', '4A'], QC: ['2A', '3B'], QD: ['2B', '3A'] } }, next: { QA: 'SA', QD: 'SA', QB: 'SB', QC: 'SB', SA: 'FA', SB: 'FA' },
        it: { intro: 'Le prime quattro di ogni girone si giocano lo scudetto. L’ultima di ogni girone scende in Serie A Silver.', quarter: 'Chi vince 3 partite va in semifinale. Chi perde ha finito la stagione.', semi: 'Chi vince 4 partite va in finale. Chi perde ha finito la stagione.', series: 'La finale scudetto: chi vince 4 partite è campione d’Italia.' },
        en: { intro: 'The top four of each group play for the title. The last of each group goes down to Serie A Silver.', quarter: 'Three wins take a team to the semifinals. The loser’s season is over.', semi: 'Four wins take a team to the final. The loser’s season is over.', series: 'The title series: four wins make the champion of Italy.' }
      },
      'a-silver': {
        doc, down: { to: 'Serie B', last: { A: 2, B: 1 } },
        phases: { promo: { best: 5, win: { up: 'Serie A Gold' }, lose: { stay: 'Serie A Silver' } } }, next: {},
        dates: { promo: ['2026-10-03', '2026-10-04'] }, seeds: { promo: { FA: ['1A', '2B'], FB: ['1B', '2A'] } },
        it: { intro: 'Le prime due di ogni girone si giocano 2 posti in Serie A Gold. Le ultime due del girone A e l’ultima del girone B scendono in Serie B.', promo: 'Due sfide separate, ognuna vale una promozione. Chi vince 3 partite sale in Serie A Gold, chi perde resta in Serie A Silver.' },
        en: { intro: 'The top two of each group play for 2 places in Serie A Gold. The last two of group A and the last of group B go down to Serie B.', promo: 'Two separate series, each worth a promotion. Three wins mean Serie A Gold; the loser stays in Serie A Silver.' }
      },
      b: {
        doc,
        phases: { playoff: { best: 5, win: { up: 'Serie A Silver' }, lose: { stay: 'Serie B' } }, playout: { best: 5, win: { stay: 'Serie B' }, lose: { down: 'Serie C' } } }, next: {},
        dates: { playout: ['2026-08-22', '2026-08-23'] }, seeds: { playoff: { HA: ['1A', '1B'], HB: ['1C', '1D'] }, playout: { EA: ['7A', '8B'], EC: ['7C', '8D'], ED: ['7D', '8C'] } },
        it: { intro: 'Le prime dei 4 gironi si giocano 2 posti in Serie A Silver. Sei squadre in fondo alla classifica si giocano la salvezza: 3 scendono in Serie C.', playoff: 'Due sfide separate, ognuna vale una promozione. Chi vince 3 partite sale in Serie A Silver, chi perde resta in Serie B.', playout: 'Le ultime due dei gironi C e D e l’ultima dei gironi A e B, in tre sfide. Chi vince 3 partite resta in Serie B, chi perde scende in Serie C.' },
        en: { intro: 'The winners of the 4 groups play for 2 places in Serie A Silver. Six teams at the bottom play to stay up: 3 go down to Serie C.', playoff: 'Two separate series, each worth a promotion. Three wins mean Serie A Silver; the loser stays in Serie B.', playout: 'The last two of groups C and D and the last of groups A and B, in three series. Three wins keep a team in Serie B; the loser goes down to Serie C.' }
      },
      c: {
        doc,
        phases: { semi: { best: 3, win: { next: 'final' }, lose: { stay: 'Serie C' } }, final: { best: 3, win: { up: 'Serie B' }, lose: { stay: 'Serie C' } } },
        dates: { semi: ['2026-08-30'], final: ['2026-09-13'] },
        seeds: { semi: { S1: ['1A', '1B'], S2: ['1C', '1D'], S3: ['1E', '1F'], S4: ['1G', '1H'], S5: ['1I', '1J'], S6: ['1K', 'SHA'] } },
        next: { S1: 'FA', S2: 'FA', S3: 'FB', S4: 'FB', S5: 'FC', S6: 'FC' },
        it: { intro: 'Dodici squadre si giocano 3 posti in Serie B: le prime degli 11 gironi e la Shardana Iglesias, ammessa direttamente. Dalla Serie C non si retrocede.', semi: 'Chi vince 2 partite va in finale. Chi perde è eliminato e resta in Serie C. Per il girone K ha giocato la seconda, Unime Messina, e non la prima, Bulldogs.', final: 'Tre finali separate, ognuna vale una promozione. Chi vince 2 partite sale in Serie B, chi perde resta in Serie C.' },
        en: { intro: 'Twelve teams play for 3 places in Serie B: the winners of the 11 groups and Shardana Iglesias, admitted directly. Nobody goes down from Serie C.', semi: 'Two wins take a team to the final. The loser is out and stays in Serie C. For group K the runner-up, Unime Messina, played instead of the winner, Bulldogs.', final: 'Three separate finals, each worth a promotion. Two wins mean Serie B; the loser stays in Serie C.' }
      }
    }
  };
})(typeof self !== 'undefined' ? self : globalThis);
