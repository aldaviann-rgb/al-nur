// Al-Nur service worker: shows push notifications (even when Al-Nur is closed)
// and opens Al-Nur when one is tapped.
// It does not cache anything, so updates to the site appear right away.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// A push from the Al-Nur server (worker.js).
self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    let d = {};
    try { d = event.data ? event.data.json() : {}; } catch (_) {}
    // Al-Nur is open on screen: the chat already shows it, no notification needed.
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const onScreen = windows.some((c) => c.visibilityState === "visible");
    if (onScreen && !d.tes && !d.telepon) return;
    await self.registration.showNotification(d.judul || "Al-Nur", {
      body: d.isi || "Pesan baru",
      icon: "icon-192.png",
      badge: "icon-192.png",
      tag: d.telepon ? "alnur-call" : "alnur-new-message",
      renotify: true,
      requireInteraction: !!d.telepon,
      vibrate: d.telepon ? [500, 250, 500, 250, 500, 250, 500] : [150, 80, 150],
      data: { url: self.registration.scope }
    });
  })());
});

// Tapping the notification opens (or focuses) the Al-Nur web.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.registration.scope) && "focus" in client) {
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  })());
});