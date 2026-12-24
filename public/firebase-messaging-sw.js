importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "PASTE_NEXT_PUBLIC_FIREBASE_API_KEY",
  authDomain: "PASTE_NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  projectId: "juone-final",
  storageBucket: "PASTE_NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  messagingSenderId: "PASTE_NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  appId: "PASTE_NEXT_PUBLIC_FIREBASE_APP_ID",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  // A payload with a "notification" block is shown by the browser already.
  if (payload.notification) return;

  const data = payload.data || {};

  self.registration.showNotification(data.title || "JUONE Vendor Portal", {
    body: data.body || "You have a new notification.",
    icon: "/icon-192.png",
    tag: data.orderId || data.type || "juone",
    data: { url: data.actionUrl || "/orders/live" },
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url =
    (event.notification.data && event.notification.data.url) || "/orders/live";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }

      return clients.openWindow(url);
    })
  );
});