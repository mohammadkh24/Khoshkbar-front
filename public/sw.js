self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "سفارش جدید", body: event.data?.text() || "یک سفارش جدید ثبت شد." };
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      // The existing live modal handles alerts while the admin page is focused.
      if (clients.some((client) => client.focused)) return;

      return self.registration.showNotification(data.title || "خشکبار ابوتراب", {
        body: data.body || "یک سفارش جدید ثبت شد.",
        icon: "/images/75ed3c03-1db8-4451-a191-de1077a7de32-1000x1000-KO5ltxNw6vpakIEDwALqKJnA0XzkfvzTX3Ek7Yt4.png",
        badge: "/images/75ed3c03-1db8-4451-a191-de1077a7de32-1000x1000-KO5ltxNw6vpakIEDwALqKJnA0XzkfvzTX3Ek7Yt4.png",
        tag: data.orderNumber || "abotorab-new-order",
        data: { url: data.url || "/admin" },
        dir: "rtl",
        lang: "fa",
        renotify: true,
      });
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || "/admin", self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((client) => new URL(client.url).origin === self.location.origin);
      if (existing) {
        existing.navigate(targetUrl);
        return existing.focus();
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
