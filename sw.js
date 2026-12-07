/* Study Hub service worker. Push only. Deliberately caches nothing: this app is one
   large index.html and a caching worker is how you hand people a stale page. */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyDov439xu-xFvGgySNjUjrjGnXpwkZ1EI8",
  authDomain: "emadmahmoud-s.firebaseapp.com",
  projectId: "emadmahmoud-s",
  storageBucket: "emadmahmoud-s.firebasestorage.app",
  messagingSenderId: "94916768758",
  appId: "1:94916768758:web:6764a25569f1ba83288dd7"
});

try { firebase.messaging(); } catch (e) {}

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || '/0001/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url.indexOf('/0001/') !== -1 && 'focus' in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});