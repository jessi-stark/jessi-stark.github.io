import { BackgroundSyncPlugin } from "workbox-background-sync";
import { clientsClaim, skipWaiting } from 'workbox-core'
import { registerRoute } from 'workbox-routing'
import { NetworkFirst, NetworkOnly } from 'workbox-strategies'


registerRoute(
  ({ url, request }) =>
    request.method === 'GET' && url.href ===  "/\/googleapis\/.*\/*.json/",
  new NetworkFirst({
    cacheName: 'listKeeperCache',
  })
);

const bgSyncPlugin = new BackgroundSyncPlugin('listKeeperQueue', {
  maxRetentionTime: 24 * 60,
});

const mutationStrategy = new NetworkOnly({
  plugins: [bgSyncPlugin],
});

for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
  registerRoute(
    ({ url, request }) =>
      request.method === method && url.href ===  "/\/googleapis\/.*\/*.json/",
    mutationStrategy,
    method
  );
}

skipWaiting()
clientsClaim()