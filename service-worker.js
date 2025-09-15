const CACHE_NAME = 'dr-charan-cache-v1';
const urlsToCache = [
    '/',
    'login.html',
    'dashboard.html',
    'bookings.html',
    'patients.html',
    'pharmacy.html',
    'lab.html',
    'staff.html',
    'supervisor.html',
    'frontoffice.html',
    'settings.html',
    'styles/styles.css',
    'scripts/db.js',
    'scripts/auth.js',
    'scripts/sync.js',
    'scripts/utils.js',
    'assets/banner.png',
    'public/icons/icon-192.png',
    'public/icons/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(urlsToCache);
            })
    );
    self.skipWaiting();
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request);
            })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.filter(cacheName => {
                    return cacheName.startsWith('dr-charan-') && cacheName !== CACHE_NAME;
                }).map(cacheName => {
                    return caches.delete(cacheName);
                })
            );
        })
    );
    self.clients.claim();
});