/* AjedrezBase {{VERSION}} · service worker: permite instalar la aplicación y usarla sin conexión.
   - La página se pide primero a la red (así siempre tienes la última versión) y, si no hay
     conexión, se sirve la copia guardada.
   - Stockfish (19 Lite y, si se usa, 10) se guarda la primera vez y se reutiliza entre versiones.
   - Las consultas a Lichess nunca pasan por aquí: van siempre a la red. */
const VERSION = "{{VERSION}}";
const CACHE = "ajedrezbase-app-" + VERSION;
const ENGINE_CACHE = "ajedrezbase-motor";
const ENGINES = ["{{SF19_JS}}", "{{SF19_WASM}}", "{{SF19B_JS}}", "{{SF19B_WASM}}", "{{SF10_JS}}", "{{THREE_JS}}", "{{THREE_JS_B}}"];   // también Three.js (tablero 3D)
const SF19_WASMS = ["{{SF19_WASM}}", "{{SF19B_WASM}}"];   // el mismo fichero en jsDelivr y en unpkg
const PRECACHE_ENGINES = ["{{SF19_JS}}", "{{SF19_WASM}}"];   // el 10 sólo se guarda si llega a usarse
const SHELL = [
  "./", "index.html", "manifest.webmanifest", "sf-worker.js",
  "assets/icon.svg", "assets/icon-32.png", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    // Intenta dejar ya guardado el motor; si falla (sin conexión), se guardará al usarlo.
    const engine = await caches.open(ENGINE_CACHE);
    for (const url of PRECACHE_ENGINES) {
      try {
        if (!(await engine.match(url))) { const res = await fetch(url, { mode: "cors" }); if (res.ok) await engine.put(url, res); }
      } catch (e) { /* se reintentará más adelante (o desde unpkg) */ }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("ajedrezbase-app-") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Stockfish 19 busca su .wasm en la dirección que va tras «#» en la del Worker. Cuando este service
  // worker entrega sf-worker.js, el navegador pierde ese «#…» y Stockfish pide «sf-worker.wasm» a
  // este mismo sitio: se le da el .wasm de Stockfish 19.
  const wasmHere = url.origin === self.location.origin && url.pathname.endsWith("/sf-worker.wasm");
  const engineUrl = ENGINES.includes(url.href) ? url.href : wasmHere ? "{{SF19_WASM}}" : null;
  if (engineUrl) {
    event.respondWith((async () => {
      const cache = await caches.open(ENGINE_CACHE);
      // El .wasm de Stockfish 19 es el mismo en jsDelivr y en unpkg: vale la copia de cualquiera
      const urls = SF19_WASMS.includes(engineUrl) ? [engineUrl, ...SF19_WASMS.filter(u => u !== engineUrl)] : [engineUrl];
      for (const u of urls) { const hit = await cache.match(u); if (hit) return hit; }
      let last;
      for (const u of urls) {
        try {
          // Se pide siempre en modo CORS para que la copia sirva tanto a importScripts como a fetch (wasm)
          const res = await fetch(u, { mode: "cors", credentials: "omit" });
          if (res.ok) { cache.put(u, res.clone()); return res; }
          last = res;
        } catch (e) { last = null; }
      }
      return last || Response.error();
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  // La red Maia-2 (28 MB) la guarda la propia aplicación en IndexedDB: aquí no se copia, para no ocupar el doble
  if (url.pathname.includes("/assets/maia/")) return;

  // Las piezas del tablero 3D no cambian con cada versión: se guardan aparte para que sigan disponibles sin conexión tras actualizar
  if (url.pathname.includes("/assets/3d/")) {
    event.respondWith((async () => {
      const cache = await caches.open(ENGINE_CACHE);
      try {
        const res = await fetch(req);
        if (res.ok) { cache.put(req, res.clone()); return res; }
      } catch (e) { /* sin conexión: la copia guardada */ }
      return (await cache.match(req)) || (await caches.match(req)) || Response.error();
    })());
    return;
  }

  if (req.mode === "navigate") {
    // 1.70.1: si el servidor falla un momento (5xx), se abre la copia guardada en vez de su página de error; y la copia
    // nueva se termina de guardar antes de dar el evento por acabado (waitUntil)
    const saved = async () => (await caches.match("index.html")) || (await caches.match("./"));
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put("index.html", copy))); return res; }
        if (res.status >= 500) return (await saved()) || res;
        return res;
      } catch (e) {
        return (await saved()) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: url.pathname.endsWith("sf-worker.js") });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
    return res;
  })());
});
