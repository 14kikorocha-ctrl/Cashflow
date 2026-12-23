// Guarda a app para abrir sem internet. Com internet, usa sempre a versão mais recente.
const CACHE = "cashflow-v1";
const FICHEIROS = ["./", "manifest.json", "icone-192.png", "icone-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHEIROS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const nossa = url.origin === location.origin;
  const firebase = url.href.startsWith("https://www.gstatic.com/firebasejs/");
  if (e.request.method !== "GET" || !(nossa || firebase)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
        return r;
      })
      .catch(async () => (await caches.match(e.request)) || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))
  );
});
