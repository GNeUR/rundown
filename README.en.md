# Rundown

*[Versione italiana](README.md)*

Rundown is a free app to follow Italian baseball: when your team plays, where, and how it ended.

> **Unofficial prototype.** Rundown is made by baseball fans. It is not a FIBS app and is not connected to, approved or sponsored by FIBS, WBSC or any club.

<p>
<img src="docs/screenshots/team.png" width="230" alt="Next game of the chosen team, with date, time and field">
<img src="docs/screenshots/results.png" width="230" alt="Results of the whole group">
<img src="docs/screenshots/table.png" width="230" alt="Group table">
<img src="docs/screenshots/team-dark.png" width="230" alt="The same screen in the dark theme">
</p>

## What the prototype covers

It replays the **2026** season of the whole country: **Serie A Gold, Serie A Silver, Serie B and Serie C**, all 19 groups and the playoffs. That season is over: use the arrows at the top to move day by day. It does not show current games.

## How it works

- **First opening:** choose your team by name, or by league and group.
- **Team:** next game with date, time and field, directions, calendar, your team's latest results and the group table.
- **Games:** upcoming games and results, for your team or any league and group. Tap a game for earlier meetings.
- **Table:** any group on the chosen day. Tap a team to see its season and follow it.
- **What comes next:** as soon as the group is over, the app says whether the team goes to the promotion or relegation playoffs, against whom and on what date by the rules, even before the official schedule. Once the season is over there is a full recap.
- **Playoffs:** in Table, how promotion and relegation playoffs work, all the series, who goes up and who goes down. Every game says its stage and what happens to who wins or loses. The 2026 rules are in `rules.js`, copied from the FIBS rules.
- **Season recap:** once the season is over, look back at your team, or pick All of Italy to see the series, promotions and relegations of every league.
- **Alerts:** a reminder the day before, results and schedule changes, also as phone notifications. News that arrives together comes in a single notification.
- **Settings:** team, language (Italian or English), theme (system, light or dark) and club logos.

After the first visit, your team's league also works offline. To install it on Android, open the page in Chrome and choose **Add to Home screen**, then **Install**.

## Privacy

- No account, ads, usage statistics or cookies.
- Your preferences stay on your device. Notifications are created by the phone, with no server involved.
- Club logos are downloaded from `static.wbsc.org`, which sees the visitor's IP address like any website. You can turn them off in the settings.
- Google Maps and Google Calendar open only when you tap their buttons.
- The service hosting the page (such as GitHub Pages) may log visitors' IP addresses.

## Data, licenses and trademarks

Schedule and results come from [fibs.it](https://www.fibs.it). The final table is the official one; earlier ones are rebuilt from the results only for this replay, because FIBS publishes only the current table. Data may contain errors: **the FIBS site is always the reference**.

- **Code:** Copyright (C) 2026 GNeUR, [GNU GPL version 3 or later](LICENSE), with no warranty.
- **Game data:** FIBS, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), non-commercial use. See [data/LICENSE.txt](data/LICENSE.txt).
- **Fonts:** Figtree and Big Shoulders, SIL Open Font License.
- **Names and logos** of FIBS, WBSC and the clubs belong to their owners. They only identify the teams and are not included in the project files.

Clubs or the federation can ask for a correction or removal by opening an issue in the **Issues** section.
