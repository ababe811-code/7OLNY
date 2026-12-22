// حوّلني: يفتح حتى بدون نت أو بنت ضعيف، ويحفظ الملفات اللي يحتاجها.
const VERSION = "hawlni-v2";
const SHELL = "./index.html";
const ASSETS = ["./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./sr-x4.onnx"];
const LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
  "https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // Each download is optional: a failed one must not stop the app from installing.
    await Promise.all([SHELL, ...ASSETS].map((u) => cache.add(u).catch(() => {})));
    await Promise.all(LIBS.map((u) => fetch(u).then((r) => (r.ok ? cache.put(u, r) : null)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Network for up to `ms`, then give up so the saved copy can be used.
function netFirst(req, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("slow")), ms);
    fetch(req).then((res) => { clearTimeout(t); resolve(res); }, (err) => { clearTimeout(t); reject(err); });
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // The page itself: fresh from the network when possible, saved copy otherwise.
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await netFirst(req, 3000);
        if (res.ok) cache.put(SHELL, res.clone());
        return res;
      } catch (e) {
        return (await cache.match(SHELL)) || Response.error();
      }
    })());
    return;
  }

  // Everything else (AI model, icons, libraries, AI engine, fonts): saved copy first.
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok || res.type === "opaque") cache.put(req, res.clone());
    return res;
  })());
});
