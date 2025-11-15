const CACHE_NAME = 'vitamin-reminder-v2';
const urlsToCache = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './manifest.json'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    return self.clients.claim();
});

self.addEventListener('fetch', event => {
    event.respondWith(caches.match(event.request).then(response => response || fetch(event.request)));
});

// Bildirim gösterme
self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(
        clients.openWindow('/')
    );
});

// Periyodik kontrol için alarm (Her 6 saatte bir)
self.addEventListener('periodicsync', event => {
    if (event.tag === 'vitamin-check') {
        event.waitUntil(checkVitaminsAndNotify());
    }
});

// Alternatif: Push event
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'CHECK_VITAMINS') {
        checkVitaminsAndNotify();
    }
});

async function checkVitaminsAndNotify() {
    const now = new Date().getTime();
    const oneDay = 24 * 60 * 60 * 1000;
    
    // LocalStorage yerine IndexedDB kullanılması gerekir, ancak basitlik için
    // client'a mesaj gönderip localStorage'ı okuyoruz
    const clients = await self.clients.matchAll();
    
    if (clients.length === 0) {
        // Uygulama kapalı, bildirim gönder
        const notifications = [];
        
        // Her 6 saatte bir rastgele hatırlatma (uygulama kapalıyken)
        const hour = new Date().getHours();
        if (hour === 9 || hour === 15 || hour === 21) {
            notifications.push(
                self.registration.showNotification('Vitamin Hatırlatıcı 💊', {
                    body: 'B12 ve D vitaminlerini almayı unutma!',
                    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'><rect fill='%238a593a' width='192' height='192'/><text x='96' y='130' font-size='100' text-anchor='middle' fill='white'>💊</text></svg>",
                    badge: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><rect fill='%238a593a' width='96' height='96'/><text x='48' y='65' font-size='50' text-anchor='middle' fill='white'>💊</text></svg>",
                    vibrate: [200, 100, 200],
                    requireInteraction: true,
                    tag: 'vitamin-reminder'
                })
            );
        }
        
        await Promise.all(notifications);
    }
}

// Bildirim gösterme
self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(
        clients.openWindow('/')
    );
});

// Push bildirimi (opsiyonel - gelecekte kullanmak için)
self.addEventListener('push', event => {
    const data = event.data ? event.data.json() : {};
    const title = data.title || 'Vitamin Hatırlatıcı';
    const options = {
        body: data.body || 'Vitaminlerini almayı unutma!',
        icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'><rect fill='%238a593a' width='192' height='192'/><text x='96' y='130' font-size='100' text-anchor='middle' fill='white'>💊</text></svg>",
        badge: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><rect fill='%238a593a' width='96' height='96'/><text x='48' y='65' font-size='50' text-anchor='middle' fill='white'>💊</text></svg>",
        vibrate: [200, 100, 200],
        data: data
    };
    
    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});