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
        it: { intro: 'Le prime quattro di ogni girone si giocano lo scudetto. L’ultima di ogni girone scende in Serie A Silver.', quarter: 'Chi vince 3 partite va in semifinale. Chi perde ha finito la stagione.', semi: 'Chi vince 4 partite va in finale. Chi perde ha finito la stagione.', series: 'È la finale scudetto. Chi vince 4 partite è campione d’Italia.' },
        en: { intro: 'The top four of each group play for the title. The last of each group goes down to Serie A Silver.', quarter: 'The first team to win 3 games goes to the semifinals. For the other the season is over.', semi: 'The first team to win 4 games goes to the final. For the other the season is over.', series: 'This is the final for the title. The first team to win 4 games is the champion of Italy.' }
      },
      'a-silver': {
        doc, down: { to: 'Serie B', last: { A: 2, B: 1 } },
        phases: { promo: { best: 5, win: { up: 'Serie A Gold' }, lose: { stay: 'Serie A Silver' } } }, next: {},
        dates: { promo: ['2026-10-03', '2026-10-04'] }, seeds: { promo: { FA: ['1A', '2B'], FB: ['1B', '2A'] } },
        it: { intro: 'Le prime due di ogni girone si giocano 2 posti in Serie A Gold. Le ultime due del girone A e l’ultima del girone B scendono in Serie B.', promo: 'Due sfide separate, ognuna vale una promozione. Chi vince 3 partite sale in Serie A Gold, chi perde resta in Serie A Silver.' },
        en: { intro: 'The top two of each group play for 2 places in Serie A Gold. The last two of group A and the last of group B go down to Serie B.', promo: 'Two separate series, each worth a promotion. The first team to win 3 games goes up to Serie A Gold, and the other stays in Serie A Silver.' }
      },
      b: {
        doc,
        phases: { playoff: { best: 5, win: { up: 'Serie A Silver' }, lose: { stay: 'Serie B' } }, playout: { best: 5, win: { stay: 'Serie B' }, lose: { down: 'Serie C' } } }, next: {},
        dates: { playout: ['2026-08-22', '2026-08-23'] }, seeds: { playoff: { HA: ['1A', '1B'], HB: ['1C', '1D'] }, playout: { EA: ['7A', '8B'], EC: ['7C', '8D'], ED: ['7D', '8C'] } },
        it: { intro: 'Le prime dei 4 gironi si giocano 2 posti in Serie A Silver. Sei squadre in fondo alla classifica si giocano la salvezza e 3 di loro scendono in Serie C.', playoff: 'Due sfide separate, ognuna vale una promozione. Chi vince 3 partite sale in Serie A Silver, chi perde resta in Serie B.', playout: 'Le ultime due dei gironi C e D e l’ultima dei gironi A e B, in tre sfide. Chi vince 3 partite resta in Serie B, chi perde scende in Serie C.' },
        en: { intro: 'The winners of the 4 groups play for 2 places in Serie A Silver. Six teams at the bottom play to stay up, and 3 of them go down to Serie C.', playoff: 'Two separate series, each worth a promotion. The first team to win 3 games goes up to Serie A Silver, and the other stays in Serie B.', playout: 'The last two of groups C and D and the last of groups A and B, in three series. The first team to win 3 games stays in Serie B, and the other goes down to Serie C.' }
      },
      c: {
        doc,
        phases: { semi: { best: 3, win: { next: 'final' }, lose: { stay: 'Serie C' } }, final: { best: 3, win: { up: 'Serie B' }, lose: { stay: 'Serie C' } } },
        dates: { semi: ['2026-08-30'], final: ['2026-09-13'] },
        seeds: { semi: { S1: ['1A', '1B'], S2: ['1C', '1D'], S3: ['1E', '1F'], S4: ['1G', '1H'], S5: ['1I', '1J'], S6: ['1K', 'SHA'] } },
        next: { S1: 'FA', S2: 'FA', S3: 'FB', S4: 'FB', S5: 'FC', S6: 'FC' },
        it: { intro: 'Dodici squadre si giocano 3 posti in Serie B. Sono le prime degli 11 gironi più la Shardana Iglesias, ammessa direttamente. Dalla Serie C non si retrocede.', semi: 'Chi vince 2 partite va in finale. Chi perde è eliminato e resta in Serie C. Per il girone K ha giocato la seconda, Unime Messina, e non la prima, Bulldogs.', final: 'Tre finali separate, ognuna vale una promozione. Chi vince 2 partite sale in Serie B, chi perde resta in Serie C.' },
        en: { intro: 'Twelve teams play for 3 places in Serie B. They are the winners of the 11 groups plus Shardana Iglesias, let in directly by the rules. Nobody goes down from Serie C.', semi: 'The first team to win 2 games goes to the final. The other is out and stays in Serie C. For group K the runner-up, Unime Messina, played instead of the winner, Bulldogs.', final: 'Three separate finals, each worth a promotion. The first team to win 2 games goes up to Serie B, and the other stays in Serie C.' }
      }
    }
  };
})(typeof self !== 'undefined' ? self : globalThis);
