const prefix = "zaotoujian:" + self.registration.scope;
const key = prefix + "v4";
const root = new URL("./", self.location.href);
const files = [
  "index.html",
  "app.js",
  "recipes.js",
  "more.js",
  "onion.jpg",
  "spinach.jpg",
  "style.css",
  "manifest.webmanifest",
  "pot.svg",
  "pot192.png",
  "pot512.png",
  ...Array.from({ length: 13 }, (_, i) => "food" + i + ".webp"),
  ...Array.from({ length: 6 }, (_, i) => "ing" + i + ".webp"),
];
const urls = files.map((f) => new URL(f, root).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      await cache.addAll(urls.map((u) => new Request(u, { cache: "reload" })));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== key) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  u.search = "";
  u.hash = "";
  const ref = u.href === root.href ? urls[0] : u.href;
  if (!urls.includes(ref)) return;
  e.respondWith(
    (async () => {
      const cached = await (await caches.open(key)).match(ref);
      return cached || fetch(e.request);
    })(),
  );
});
