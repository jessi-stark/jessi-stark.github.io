importScripts(
  'https://storage.googleapis.com/workbox-cdn/releases/7.3.0/workbox-sw.js'
);

if (workbox) {
  const { registerRoute } = workbox.routing;
  const { NetworkFirst, NetworkOnly } = workbox.strategies;
  const { BackgroundSyncPlugin } = workbox.backgroundSync;
  const { clientsClaim } = workbox.core;

  self.skipWaiting();
  clientsClaim();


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
}