const CACHE_NAME = 'gates-of-olympus-v1';
const urlsToCache = [
  './',
  './GatesofOlympus_files/css2',
  './GatesofOlympus_files/style.min.css',
  './GatesofOlympus_files/31.png',
  './GatesofOlympus_files/31.1.jpg',
  './GatesofOlympus_files/31.2.jpg',
  './GatesofOlympus_files/31.3.jpg',
  './GatesofOlympus_files/star_black_24dp.svg',
  './GatesofOlympus_files/download.png',
  './GatesofOlympus_files/script.js',
  './GatesofOlympus_files/jquery-3.5.1.min.js',
  './GatesofOlympus_files/main.min.js',
  './manifest.json',
  './pwa-install.js'
];


self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});


self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});


self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);


  if (url.protocol === 'web+gatesofolympus:') {
    event.respondWith(
      new Response('Запуск игры через протокол', {
        headers: { 'Content-Type': 'text/html' },
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
      
        if (response) {
          return response;
        }

       
        return fetch(event.request).then(
          response => {
          
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

          
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});


self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'Новое уведомление от Gates of Olympus!',
    icon: './GatesofOlympus_files/31.png',
    badge: './GatesofOlympus_files/31.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Играть',
        icon: './GatesofOlympus_files/31.png'
      },
      {
        action: 'close',
        title: 'Закрыть',
        icon: './GatesofOlympus_files/31.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Gates of Olympus™️', options)
  );
});


self.addEventListener('notificationclick', event => {
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('./')
    );
  }
}); 