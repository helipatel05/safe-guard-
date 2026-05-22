const CACHE = "safeguard-v1";
const OFFLINE_CONTACTS_KEY = "sg_contacts";
const OFFLINE_LOCATION_KEY = "sg_last_location";

// Assets to pre-cache for shell
const SHELL = ["/", "/contacts", "/alerts", "/helplines"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);

  // Cache-first for static assets (JS/CSS/images)
  if (
    url.pathname.startsWith("/assets/") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".ico")
  ) {
    e.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(e.request).then(
          (cached) =>
            cached ||
            fetch(e.request).then((res) => {
              cache.put(e.request, res.clone());
              return res;
            }),
        ),
      ),
    );
    return;
  }

  // Network-first for API, store contacts/location in IndexedDB via postMessage
  if (url.pathname.startsWith("/api/")) {
    e.respondWith(
      fetch(e.request.clone())
        .then((res) => {
          if (res.ok && url.pathname === "/api/contacts") {
            res
              .clone()
              .json()
              .then((data) => {
                self.clients.matchAll().then((clients) => {
                  clients.forEach((c) =>
                    c.postMessage({
                      type: "CACHE_CONTACTS",
                      data,
                    }),
                  );
                });
              })
              .catch(() => {});
          }
          return res;
        })
        .catch(() => {
          // Offline fallback: return cached contacts from SW message store
          return new Response(
            JSON.stringify({ error: "offline" }),
            {
              status: 503,
              headers: { "Content-Type": "application/json" },
            },
          );
        }),
    );
    return;
  }

  // Network-first for HTML navigation, fallback to cached shell
  e.respondWith(
    fetch(e.request).catch(() =>
      caches.open(CACHE).then((c) => c.match("/") || fetch(e.request)),
    ),
  );
});
