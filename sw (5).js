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

/* ---- Offline shell ----
   The page itself is cached so an installed app never opens to a black splash when the
   network is slow or gone. Content still comes from Firestore; this only covers the shell. */
var SHELL_CACHE = 'studyhub-shell-v1';
var SHELL_URL = '/0001/';
/* The offline football game is its own page: cache it on first visit and serve it from
   cache so it opens with no network at all. */
var GAME_CACHE = 'studyhub-game-v1';
var GAME_URL = '/0001/football.html';
var OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>لا يوجد اتصال — Study Hub</title>' +
  '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
  'background:#141210;color:#EDE7DB;font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px}' +
  'h1{font-size:1.15rem;margin:0 0 10px}p{color:rgba(237,231,219,.7);font-size:.9rem;line-height:1.8;margin:0 0 18px}' +
  'button{background:#D4A72C;color:#17140F;border:0;border-radius:12px;padding:12px 22px;font-weight:700;font-size:.95rem}</style>' +
  '</head><body><div><h1>مفيش اتصال بالإنترنت</h1>' +
  '<p>الصفحة محتاجة نت عشان تحمّل المحاضرات والملخصات.<br>اتأكد من الاتصال وجرب تاني.</p>' +
  '<button onclick="location.reload()">جرب تاني</button></div></body></html>';

self.addEventListener('install', function () {
  self.skipWaiting();
  e_install_cache();
});
function e_install_cache() {
  try { caches.open(SHELL_CACHE).then(function (c) { return c.add(new Request(SHELL_URL, { cache: 'reload' })); }).catch(function () {}); } catch (e) {}
  try { caches.open(GAME_CACHE).then(function (c) { return c.add(new Request(GAME_URL, { cache: 'reload' })); }).catch(function () {}); } catch (e) {}
}
self.addEventListener('activate', function (e) {
  e.waitUntil(
    self.clients.claim().then(function () {
      return caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== SHELL_CACHE && k !== GAME_CACHE; }).map(function (k) { return caches.delete(k); }));
      });
    })
  );
});

/* Network first for the app shell, cache (then a plain offline page) as fallback. */
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;   // never touch Firebase, Supabase, CDNs
  if (url.pathname === GAME_URL) {
    /* Cache first so it opens instantly with no network; refresh the copy in the
       background whenever there is a connection. */
    event.respondWith(
      caches.open(GAME_CACHE).then(function (c) {
        return c.match(GAME_URL).then(function (hit) {
          var net = fetch(req).then(function (res) {
            if (res && res.ok) { c.put(GAME_URL, res.clone()).catch(function () {}); }
            return res;
          }).catch(function () { return null; });
          if (hit) return hit;
          return net.then(function (res) { return res || new Response('', { status: 503 }); });
        });
      }).catch(function () { return fetch(req); })
    );
    return;
  }
  var isShell = url.pathname === SHELL_URL || url.pathname === SHELL_URL + 'index.html';
  if (!isShell) return;
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(SHELL_CACHE).then(function (c) { c.put(SHELL_URL, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(SHELL_URL).then(function (hit) {
        if (hit) return hit;
        return new Response(OFFLINE_HTML, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      });
    })
  );
});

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