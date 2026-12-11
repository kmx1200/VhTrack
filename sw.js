/* VhTrack — service worker : fonctionnement hors ligne */
const VERSION = "vhtrack-v1.0";
const SHELL = VERSION + "-shell";
const TILES = VERSION + "-tiles";          // tuiles vues en navigation (limité)
const DATA = VERSION + "-data";            // liste et fichiers GPX du serveur
const OFFLINE = "vhtrack-offline-tiles";   // cartes téléchargées volontairement : conservées entre les versions
const DONNEES = "vhtrack-donnees";         // RD et PR : conservés entre les versions
const MAX_TILES = 600;
const LEAFLET = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
const PRECACHE = ["./", "index.html", "manifest.json", "icons/icon-192.png", "icons/icon-512.png",
  "donnees/lineaire.json", "donnees/pr.json", LEAFLET + "leaflet.min.js", LEAFLET + "leaflet.min.css"];

self.addEventListener("install", (e) => {
  e.waitUntil(Promise.allSettled(PRECACHE.map(async (u) => {
    const c = await caches.open(u.includes("/donnees/") || u.startsWith("donnees/") ? DONNEES : SHELL);
    await c.add(new Request(u, { cache: "reload" }));
  })).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => !k.startsWith(VERSION) && k !== OFFLINE && k !== DONNEES).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
async function networkFirst(req, name) {
  const c = await caches.open(name);
  try {
    const r = await fetch(req, { cache: "no-cache" });
    if (r && r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    throw err;
  }
}
async function cacheFirst(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone());
  return r;
}
async function swr(req, name) {
  const c = await caches.open(name), hit = await c.match(req, { ignoreSearch: true });
  const net = fetch(new Request(req, { cache: "no-cache" })).then((r) => { if (r && r.ok) c.put(req, r.clone()); return r; });
  if (hit) { net.catch(() => {}); return hit; }
  return net;
}
async function tile(req) {
  for (const n of [OFFLINE, TILES]) {
    const hit = await (await caches.open(n)).match(req, { ignoreVary: true });
    if (hit) return hit;
  }
  let r;
  try { r = await fetch(new Request(req.url, { mode: "cors", credentials: "omit" })); }
  catch (e) { try { return await fetch(req); } catch (e2) { return Response.error(); } }
  if (r && r.ok) (await caches.open(TILES)).put(req, r.clone()).then(() => trim(TILES, MAX_TILES)).catch(() => {});
  return r;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.hostname === "tile.openstreetmap.org" || (u.hostname === "data.geopf.fr" && u.pathname.startsWith("/wmts"))) { e.respondWith(tile(req)); return; }
  if (u.hostname === "api.github.com") { e.respondWith(networkFirst(req, DATA).catch(() => Response.error())); return; }
  if (u.hostname === "cdnjs.cloudflare.com") { e.respondWith(cacheFirst(req, SHELL)); return; }
  if (u.origin !== location.origin) return;
  if (u.pathname.includes("/donnees/")) { e.respondWith(swr(req, DONNEES).catch(() => Response.error())); return; }
  const isDoc = req.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname.endsWith("/");
  const cache = !isDoc && (u.pathname.includes("/itineraires") ) ? DATA : SHELL;
  e.respondWith(networkFirst(req, cache).catch(async () => isDoc ? ((await caches.match("index.html")) || (await caches.match("./")) || Response.error()) : Response.error()));
});
