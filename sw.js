/* Rundown - offline copy and background notifications.
   Copyright (C) 2026 GNeUR. This program is free software: you can redistribute it and/or modify it under the terms of the
   GNU General Public License as published by the Free Software Foundation, either version 3 of the
   License, or (at your option) any later version. It comes with ABSOLUTELY NO WARRANTY.
   See the LICENSE file or <https://www.gnu.org/licenses/>.
   SPDX-License-Identifier: GPL-3.0-or-later */
importScripts('rules.js', 'logic.js');
const VERSION = '0.14.0', SHELL = 'rundown-' + VERSION, STATE = 'rundown-state';
const FILES = ['./', 'index.html', 'style.css', 'rules.js', 'logic.js', 'app.js', 'manifest.webmanifest', 'data/index.json',
  'fonts/figtree-latin-400-normal.woff2', 'fonts/figtree-latin-600-normal.woff2', 'fonts/figtree-latin-700-normal.woff2', 'fonts/big-shoulders-display-latin-900-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/badge.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^(rundown|casabase)-/.test(k) && k !== SHELL && k !== STATE && k !== 'rundown-logos') await caches.delete(k);
  await self.clients.claim();
})()));

// Network first, saved copy when offline.
self.addEventListener('fetch', e => {
  // Club logos: saved after the first view, so they also show offline.
  if (e.request.destination === 'image' && e.request.url.startsWith('https://static.wbsc.org/')) {
    e.respondWith((async () => {
      const cache = await caches.open('rundown-logos'), hit = await cache.match(e.request.url);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') cache.put(e.request.url, res.clone());
      return res;
    })());
    return;
  }
  if (e.request.url.endsWith('/version.json')) return; // always asked to the network, never from the saved copy
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(SHELL);
    try {
      const res = await fetch(e.request, { cache: 'no-cache' });
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? cache.match('./') : Response.error());
    }
  })());
});

const getJSON = async f => {
  try { const r = await fetch(f, { cache: 'no-cache' }); if (r.ok) return r.json(); } catch (e) { /* offline */ }
  const r = await caches.match(f); return r ? r.json() : null;
};
const load = async key => { const r = await (await caches.open(STATE)).match(key); return r ? r.json() : null; };
const save = async (key, v) => (await caches.open(STATE)).put(key, new Response(JSON.stringify(v)));

async function check() {
  const prefs = await load('prefs'), index = await getJSON('data/index.json');
  if (!prefs || !prefs.notify || !index || index.mode !== 'live') return;
  const seen = (await load('seen')) || {}, today = Logic.localToday();
  for (const entry of index.competitions.filter(c => c.id === prefs.league)) {
    const comp = await getJSON(entry.file);
    if (!comp || !comp.teams[prefs.team]) continue;
    const games = Logic.seasonAt(comp, today, false), old = seen[comp.id] || { ids: [], games: {} };
    const list = Logic.notices(comp, games, prefs.team, today, false, old.games).filter(n => prefs.kinds[Logic.wantedKind(n.kind)] && !old.ids.includes(n.id));
    const t = Logic.bundle(list, comp, prefs.team, prefs.lang); // one notification, with one sound, for everything found in this check
    if (t) {
      await self.registration.showNotification(t.title, { body: t.body, tag: t.tag, renotify: true, icon: 'icons/icon-192.png', badge: 'icons/badge.png', lang: prefs.lang });
    }
    seen[comp.id] = { ids: [...old.ids, ...list.map(n => n.id)].slice(-300), games: Logic.stamps(games) };
  }
  await save('seen', seen);
}
// One check at a time: two together would both announce the same news.
let running = Promise.resolve();
const checkOnce = () => running = running.then(check, check);
self.addEventListener('periodicsync', e => { if (e.tag === 'check-games') e.waitUntil(checkOnce()); });
self.addEventListener('message', e => { if (e.data === 'check') e.waitUntil(checkOnce()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window' });
    return open.length ? open[0].focus() : self.clients.openWindow('./');
  })());
});
