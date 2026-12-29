const CACHE_NAME = "hybrid-warrior-h3b3012986fc1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./404.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./css/styles.css",
  "./js/app.js",
  "./js/ui.js",
  "./js/state.js",
  "./js/engine.js",
  "./js/exercises.js",
  "./js/programming.js",
  "./js/ui-components.js",
  "./watch.html",
  "./js/watch.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const acceptHeader = event.request.headers.get("accept") || "";
  const isHtmlRequest =
    event.request.mode === "navigate" || acceptHeader.includes("text/html");
  const reqUrl = new URL(event.request.url);
  const isSameOrigin = reqUrl.origin === self.location.origin;
  const isScriptOrStyle =
    isSameOrigin &&
    (reqUrl.pathname.endsWith(".js") || reqUrl.pathname.endsWith(".css"));
  const isIcon = isSameOrigin && reqUrl.pathname.includes("/icons/");
  const isManifest = isSameOrigin && reqUrl.pathname.endsWith(".webmanifest");

  if (isHtmlRequest) {
    // Network-first for HTML so a fresh deploy is picked up immediately when
    // online; fall back to cache (then index.html) only when offline.
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return resp;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  if (isScriptOrStyle || isIcon || isManifest) {
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return resp;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((resp) => {
          if (resp.ok && isSameOrigin) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return resp;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
