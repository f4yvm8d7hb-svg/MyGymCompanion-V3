export type ServiceWorkerUpdateDetail = {
  registration: ServiceWorkerRegistration;
};

declare global {
  interface WindowEventMap {
    'gym-companion:update-available': CustomEvent<ServiceWorkerUpdateDetail>;
  }
}

let refreshing = false;

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (isLocalDevelopment()) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if (registration.waiting) {
          notifyUpdateAvailable(registration);
        }

        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;

          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              notifyUpdateAvailable(registration);
            }
          });
        });
      })
      .catch(() => {
        // Service worker registration is intentionally non-blocking.
      });
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}

export function activateWaitingServiceWorker(registration: ServiceWorkerRegistration) {
  registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
}

function notifyUpdateAvailable(registration: ServiceWorkerRegistration) {
  window.dispatchEvent(
    new CustomEvent<ServiceWorkerUpdateDetail>('gym-companion:update-available', {
      detail: { registration }
    })
  );
}

function isLocalDevelopment() {
  return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
}
