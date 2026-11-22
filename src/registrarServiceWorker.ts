const ESPERA_TRAS_CARGA = 3000;

function cuandoEsteLibre(accion: () => void) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(accion, { timeout: 5000 });
  else accion();
}

export function registrarServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    window.setTimeout(() => cuandoEsteLibre(() => void navigator.serviceWorker.register('/sw.js').catch(() => null)), ESPERA_TRAS_CARGA);
  });
}
