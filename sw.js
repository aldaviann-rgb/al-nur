// Al-Nur service worker: shows and handles the "ALIF" notification.
// It does not cache anything, so updates to the site appear right away.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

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