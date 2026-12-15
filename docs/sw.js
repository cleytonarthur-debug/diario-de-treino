/* Service worker: o app sempre busca a versão mais nova quando tem internet
   (assim as atualizações chegam sozinhas) e usa a cópia guardada quando está offline. */
const CACHE = "diario-de-treino-2.49.11";
const SHELL = [
  "./", "index.html", "css/app.css", "js/icones.js", "js/api.js", "js/body.js", "js/metodos.js", "js/nomes.js", "js/pins.js", "js/conquistas.js","js/atualizacao.js", "js/coach.js", "js/auxiliar.js", "js/app.js",
  "metodos/index.json", "metodos/metodo-par.json", "metodos/biblioteca.json", "metodos/planos.json", "metodos/imagens.json",
  "privacidade.html", "termos.html", "css/legal.css",
  "vendor/chart.umd.js", "fonts/fonts.css", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

// "Buscar atualizações" pede para a versão nova assumir na hora
self.addEventListener("message", e => { if (e.data === "pular-espera") self.skipWaiting(); });

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // planilha (Google) nunca passa por aqui
  e.respondWith(
    fetch(req, { cache: "no-cache" }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
