/* Shows the alerts of OLIVED on this phone or computer, also when the site is closed. It keeps no page and no data. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let news = {};
  try { news = event.data.json(); } catch { /* an empty alert still has to show something */ }
  event.waitUntil(self.registration.showNotification(news.title || "OLIVED", {
    body: news.body || "",
    icon: "/icons/icon-192.png",
    data: { link: news.link },
  }));
});

/* A click opens the news: in the OLIVED window that is open, or in a new one. */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let url = new URL(event.notification.data?.link || "/studio/notifications", self.location.origin);
  if (url.origin !== self.location.origin) url = new URL("/studio/notifications", self.location.origin);
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window" });
    const studio = open.find((client) => new URL(client.url).pathname.startsWith("/studio"));
    if (studio) {
      await studio.focus();
      // A window this script does not look after yet cannot be sent to another page.
      if (await studio.navigate(url.href).catch(() => null)) return;
    }
    await self.clients.openWindow(url.href);
  })());
});
