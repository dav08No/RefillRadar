// RefillRadar Service Worker: nur Push. Kein Offline-Cache von Gesundheitsdaten.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    // ungültige Nutzlast: Standardtext verwenden
  }
  const title = data.title || "RefillRadar";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "Ein Produkt wird knapp. Öffne die App.",
      icon: "/pwa-icons/192",
      badge: "/pwa-icons/96",
      tag: data.tag || "refillradar",
      renotify: true,
      data: { url: data.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const path = (event.notification.data && event.notification.data.url) || "/";
  const target = new URL(path, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          client.navigate(target);
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
