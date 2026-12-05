const CACHE_APP = `escaque-app-${VERSION}`;
const CACHE_DATOS = 'escaque-datos';
const CACHE_MOTORES = 'escaque-motores';
const CACHES_PROPIAS = [CACHE_APP, CACHE_DATOS, CACHE_MOTORES];
const SIN_VARY = { ignoreVary: true };
const ESPERA_RED_MS = 3000;

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE_APP).then((cache) => cache.addAll(PRECARGA)));
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((clave) => !CACHES_PROPIAS.includes(clave)).map((clave) => caches.delete(clave))))
      .then(() => self.clients.claim()),
  );
});

function guardarEn(nombreCache, peticion, respuesta) {
  if (respuesta.ok) {
    const copia = respuesta.clone();
    caches.open(nombreCache).then((cache) => cache.put(peticion, copia));
  }
  return respuesta;
}

function primeroLaCache(peticion, nombreCache) {
  return caches.match(peticion, SIN_VARY).then((guardada) => guardada ?? fetch(peticion).then((respuesta) => guardarEn(nombreCache, peticion, respuesta)));
}

function esperar(ms) {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

function redOCopia(red, copia) {
  const sinRespuesta = esperar(ESPERA_RED_MS)
    .then(copia)
    .then((guardada) => guardada ?? red);
  return Promise.race([red, sinRespuesta]).catch(() => copia().then((guardada) => guardada ?? Response.error()));
}

function primeroLaRed(peticion) {
  const red = fetch(peticion).then((respuesta) => guardarEn(CACHE_DATOS, peticion, respuesta));
  return redOCopia(red, () => caches.match(peticion, SIN_VARY));
}

function abrirPagina(peticion) {
  const appGuardada = () => caches.match('/index.html').then((guardada) => guardada ?? caches.match('/sin-conexion.html'));
  const red = fetch(peticion).then((respuesta) => (respuesta.ok ? respuesta : appGuardada().then((guardada) => guardada ?? respuesta)));
  return redOCopia(red, appGuardada);
}

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.pathname.startsWith('/api/usuarios') || url.pathname.startsWith('/api/auth')) return;
  if (url.pathname.startsWith('/api/')) {
    evento.respondWith(primeroLaRed(request));
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/manual/')) {
    evento.respondWith(primeroLaRed(request));
    return;
  }
  if (request.mode === 'navigate') {
    evento.respondWith(abrirPagina(request));
    return;
  }
  if (url.pathname.startsWith('/motores/') || url.pathname.endsWith('.wasm')) {
    evento.respondWith(primeroLaCache(request, CACHE_MOTORES));
    return;
  }
  evento.respondWith(primeroLaCache(request, CACHE_APP));
});
