// 🔔 25/12/2026: mostra os avisos do painel com ele fechado (robo/Avisos.gs manda; lib/avisos.js liga). Fica registrado em ./avisos/, um endereço vazio:
// não controla nenhuma página e não mexe no gv-sw.js (vídeos das gravações). O texto chega cifrado e nunca traz nome nem telefone de cliente.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(String(m.t || 'Promov Comercial').slice(0, 80), { body: String(m.b || 'Tem novidade no painel.').slice(0, 180), tag: 'av-' + (m.g || 'novo'), renotify: true, icon: 'img/app-192.png?v=2', data: { u: /^[a-z-]{0,20}$/.test(m.u || '') ? m.u || '' : '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const u = (e.notification.data || {}).u || '', casa = new URL('./', self.location).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(x => x.url.split(/[?#]/)[0].replace(/index\.html$/, '') === casa);
    if (c) { c.postMessage({ avisoIr: u }); return c.focus(); } return self.clients.openWindow(casa + (u ? '#' + u : '')); }));
});
