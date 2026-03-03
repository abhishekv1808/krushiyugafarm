// Service Worker for Web Push Notifications - Krushiyuga Farm

self.addEventListener('push', (event) => {
  let data = { title: 'Krushiyuga Farm', body: 'You have a new notification!', url: '/' };

  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (e) {
    console.error('Error parsing push data:', e);
  }

  const options = {
    body: data.body,
    icon: data.icon || '/logo.png',
    badge: data.badge || '/logo.png',
    image: data.image || undefined,
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/',
    },
    actions: [],
  };

  // Add action buttons if provided
  if (data.actions && Array.isArray(data.actions)) {
    options.actions = data.actions.map((action) => ({
      action: action.action,
      title: action.title,
    }));
    // Store action URLs for click handler
    options.data.actionUrls = {};
    data.actions.forEach((action) => {
      if (action.url) {
        options.data.actionUrls[action.action] = action.url;
      }
    });
  }

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  let targetUrl = event.notification.data?.url || '/';

  // Check if an action button was clicked
  if (event.action && event.notification.data?.actionUrls?.[event.action]) {
    targetUrl = event.notification.data.actionUrls[event.action];
  }

  // Make sure URL is absolute
  if (targetUrl.startsWith('/')) {
    targetUrl = self.location.origin + targetUrl;
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Focus existing window if possible
      for (const client of windowClients) {
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }
      // Otherwise open new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

self.addEventListener('notificationclose', (_event) => {
  // Notification was dismissed — no-op for now
});
