const prefix = "zaotoujian:" + self.registration.scope;
const key = prefix + "v7";
const root = new URL("./", self.location.href);
const files = [
  "index.html",
  "app.js",
  "recipes.js",
  "more.js",
  "sources.js",
  "real-0.jpg",
  "real-4.jpg",
  "real-8.jpg",
  "real-12.jpg",

  "dish-1.jpeg",
  "dish-25.jpeg",
  "dish-27.jpg",
  "dish-30.jpeg",
  "dish-31.jpg",
  "dish-34.jpeg",
  "dish-47.jpeg",
  "dish-48.jpg",
  "dish-53.jpg",
  "dish-57.jpg",
  "dish-97.png",
  "dish-99.JPG",
  "dish-100.jpeg",
  "dish-206.jpeg",
  "dish-230.jpg",
  "onion.jpg",
  "spinach.jpg",
  "style.css",
  "manifest.webmanifest",
  "pot.svg",
  "pot192.png",
  "pot512.png",
  ...Array.from({ length: 13 }, (_, i) => "food" + i + ".webp"),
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
  const photo = ref.startsWith(new URL("photos/",root).href) && ref.endsWith(".webp");
  if (!urls.includes(ref) && !photo) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(key);
      const cached = await cache.match(ref);
      if (cached) return cached;
      const response = await fetch(e.request);
      if (photo && response.ok) await cache.put(ref, response.clone()).catch(() => {});
      return response;
    })(),
  );
});
