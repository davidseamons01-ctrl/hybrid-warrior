const CACHE_NAME = "hybrid-warrior-h7a0cc5c676be";
const APP_SHELL = [
  "./",
  "./index.html",
  "./404.html",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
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

const VERSION = CACHE_NAME.split("-").pop();
// Fonts and the sign-in library: other sites' files that never change at their address.
const LIBS = "hw-libs-1";
const isLib = (u) => u.hostname === "fonts.gstatic.com" || (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/"));
const save = (name, request, resp) => { if (resp.ok) { const c = resp.clone(); caches.open(name).then((k) => k.put(request, c)).catch(() => {}); } return resp; };

self.addEventListener("install", (event) => {
  // "reload" skips the browser's own cache, which can still hold the last release.
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL.map((u) => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== LIBS).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

/** The page: the newest one, unless the signal is too weak to get it in time. */
async function page(request) {
  const cache = await caches.open(CACHE_NAME);
  const stored = async () => (await cache.match(request, { ignoreSearch: true })) || cache.match("./index.html");
  const net = fetch(request).then((r) => save(CACHE_NAME, request, r));
  const slow = new Promise((done) => setTimeout(() => stored().then((r) => r && done(r)), 2500));
  return Promise.race([net.catch(async (e) => { const r = await stored(); if (r) return r; throw e; }), slow]);
}

async function asset(request, url) {
  const cache = await caches.open(CACHE_NAME);
  // Files are saved without "?v=", so match on the path.
  const stored = await cache.match(request, { ignoreSearch: true });
  // Same release as this worker: the saved copy is the right one, no need to wait.
  if (stored && url.searchParams.get("v") === VERSION) return stored;
  const net = fetch(request).then((r) => save(CACHE_NAME, request, r));
  // No version on it (icons, the manifest): use the saved copy, refresh it for next time.
  if (stored && !url.searchParams.has("v")) { net.catch(() => {}); return stored; }
  try { return await net; }
  catch (e) { if (stored) return stored; throw e; }
}

async function lib(request) {
  const cache = await caches.open(LIBS), stored = await cache.match(request);
  return stored || save(LIBS, request, await fetch(request));
}

async function fontList(request) {
  const cache = await caches.open(LIBS), stored = await cache.match(request);
  const net = fetch(request).then((r) => save(LIBS, request, r));
  if (!stored) return net;
  net.catch(() => {});
  return stored;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.hostname === "fonts.googleapis.com") return event.respondWith(fontList(request));
  if (isLib(url)) return event.respondWith(lib(request));
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) return event.respondWith(page(request));
  event.respondWith(asset(request, url));
});
