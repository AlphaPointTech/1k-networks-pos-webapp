importScripts('https://storage.googleapis.com/workbox-cdn/releases/5.1.2/workbox-sw.js');
import * as googleAnalytics from 'workbox-google-analytics';

googleAnalytics.initialize({
  parameterOverrides: {
    cd1: 'offline',
  },
});

workbox.precaching.precacheAndRoute(self.__WB_MANIFEST || []);

if (workbox) {
    console.log(`Yay! Workbox is loaded 🎉`);
} else {
    console.log(`Boo! Workbox didn't load 😬`);
}




// workbox.routing.registerRoute(
//     // Cache CSS files.
//     /\.css$/,
//     // Use cache but update in the background.
//     new workbox.strategies.StaleWhileRevalidate({
//         // Use a custom cache name.
//         cacheName: 'css-cache',
//     })
// );

// workbox.routing.registerRoute(
//     // Cache CSS files.
//     /\.js$/,
//     // Use cache but update in the background.
//     new workbox.strategies.StaleWhileRevalidate({
//         // Use a custom cache name.
//         cacheName: 'js-cache',
//     })
// );

// workbox.routing.registerRoute(
//     // Cache image files.
//     /\.(?:png|jpg|jpeg|svg|gif)$/,
//     // Use the cache if it's available.
//     new workbox.strategies.CacheFirst({
//         // Use a custom cache name.
//         cacheName: 'image-cache',
//         plugins: [
//             new workbox.expiration.ExpirationPlugin({
//                 // Cache only 20 images.
//                 maxEntries: 20,
//                 // Cache for a maximum of a week.
//                 maxAgeSeconds: 7 * 24 * 60 * 60,
//             })
//         ],
//     })
// );

// workbox.routing.registerRoute(
//     /login$/,
//     // Use the cache if it's available.
//     new workbox.strategies.CacheFirst({
//         // Use a custom cache name.
//         cacheName: 'html-cache',
//         plugins: [
//             new workbox.expiration.ExpirationPlugin({
//                 maxEntries: 20,
//                 // Cache for a maximum of a week.
//                 maxAgeSeconds: 7 * 24 * 60 * 60,
//             })
//         ],
//     })
// );

// const bgSyncPlugin = new workbox.backgroundSync.Plugin('api-queue', {
//     maxRetentionTime: 24 * 60
// });
//
// workbox.routing.registerRoute(
//     ({ url }) => url.hostname === 'tosapi.niyotail.com',
//     new workbox.strategies.NetworkOnly({
//         plugins: [bgSyncPlugin]
//     })
// );
