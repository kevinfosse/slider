/*
 * coi-serviceworker.js
 *
 * Injects Cross-Origin-Opener-Policy and Cross-Origin-Embedder-Policy headers
 * so that SharedArrayBuffer (required for pthreads + AudioWorklet) is available
 * on hosts like GitHub Pages that do not support custom response headers.
 *
 * On first load the SW is installed; the page reloads once so subsequent
 * fetches go through the SW and carry the required COOP/COEP headers.
 */

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) =>
    event.waitUntil(self.clients.claim())
);

self.addEventListener("fetch", (event) => {
    if (event.request.cache === "only-if-cached" &&
        event.request.mode !== "same-origin") {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                const headers = new Headers(response.headers);
                headers.set("Cross-Origin-Opener-Policy", "same-origin");
                headers.set("Cross-Origin-Embedder-Policy", "require-corp");
                return new Response(response.body, {
                    status: response.status,
                    statusText: response.statusText,
                    headers,
                });
            })
            .catch((e) => {
                console.error("[coi-sw] fetch failed:", e);
                return fetch(event.request);
            })
    );
});
