// Service worker de la app del Taller Trujillo: solo recibe los avisos push y abre la app al tocarlos.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'Garaje Trujillo', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Garaje Trujillo', {
    body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag,
    icon: '../icons/icon-192.png', badge: '../icons/icon-192.png',
    data: { url: d.url || './' }, requireInteraction: false,
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  const tab = url.split('#')[1] || '';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = wins.find((w) => w.url.startsWith(self.registration.scope));
    if (app) { app.postMessage({ tab }); return app.focus(); }
    return self.clients.openWindow(url);
  })());
});
